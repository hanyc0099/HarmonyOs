from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q, Count
from .models import User, Follow, Message, Notification
from .serializers import (
    UserRegisterSerializer, UserLoginSerializer, UserSerializer,
    UserBriefSerializer, FollowSerializer, MessageSerializer, NotificationSerializer
)


class RegisterView(APIView):
    """用户注册"""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserRegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'code': 200,
                'message': '注册成功',
                'data': {
                    'user': UserSerializer(user).data,
                    'token': str(refresh.access_token),
                    'refresh': str(refresh)
                }
            })
        return Response({
            'code': 400,
            'message': '注册失败',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """用户登录"""
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            return Response({
                'code': 200,
                'message': '登录成功',
                'data': {
                    'user': UserSerializer(user).data,
                    'token': str(refresh.access_token),
                    'refresh': str(refresh)
                }
            })
        return Response({
            'code': 400,
            'message': '登录失败',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(APIView):
    """用户资料"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'code': 200,
                'message': '更新成功',
                'data': serializer.data
            })
        return Response({
            'code': 400,
            'message': '更新失败',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class UserStatsView(APIView):
    """用户统计数据"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from books.models import ReadProgress
        from social.models import Note

        # 获取阅读统计
        reading_count = ReadProgress.objects.filter(
            user=request.user, shelf_status='reading'
        ).count()
        finished_count = ReadProgress.objects.filter(
            user=request.user, shelf_status='finished'
        ).count()

        # 获取书友数
        friend_count = Follow.objects.filter(follower=request.user).count()

        # 获取笔记数
        note_count = Note.objects.filter(user=request.user).count()

        return Response({
            'code': 200,
            'data': {
                'reading': reading_count,
                'finished': finished_count,
                'friends': friend_count,
                'notes': note_count
            }
        })


class ConversationListView(APIView):
    """会话列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # 获取最近有消息往来的用户
        user = request.user

        # 获取所有与当前用户有过消息的用户
        sent_to = Message.objects.filter(sender=user).values_list('receiver', flat=True)
        received_from = Message.objects.filter(receiver=user).values_list('sender', flat=True)
        user_ids = set(list(sent_to) + list(received_from))

        conversations = []
        for uid in user_ids:
            if uid == user.id:
                continue
            try:
                other_user = User.objects.get(id=uid)
                # 获取最新消息
                last_msg = Message.objects.filter(
                    (Q(sender=user, receiver=other_user) |
                     Q(sender=other_user, receiver=user))
                ).order_by('-created_at').first()

                # 获取未读数
                unread_count = Message.objects.filter(
                    sender=other_user, receiver=user, is_read=False
                ).count()

                if last_msg:
                    conversations.append({
                        'id': other_user.id,
                        'avatar': other_user.avatar if other_user.avatar else None,
                        'nickname': other_user.nickname or other_user.phone,
                        'lastMsg': last_msg.content[:50],
                        'time': last_msg.created_at.strftime('%m-%d %H:%M'),
                        'unread': unread_count,
                        'isCheckin': False  # 后续可以关联活动
                    })
            except User.DoesNotExist:
                continue

        # 按时间排序
        conversations.sort(key=lambda x: x['time'], reverse=True)

        return Response({
            'code': 200,
            'data': conversations
        })


class MessageListView(APIView):
    """消息列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request, user_id):
        user = request.user
        messages = Message.objects.filter(
            (Q(sender=user, receiver_id=user_id) |
             Q(sender_id=user_id, receiver=user))
        ).order_by('created_at')

        # 标记为已读
        Message.objects.filter(
            sender_id=user_id, receiver=user, is_read=False
        ).update(is_read=True)

        serializer = MessageSerializer(messages, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })


class SendMessageView(APIView):
    """发送消息"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        receiver_id = request.data.get('receiver_id')
        content = request.data.get('content')
        msg_type = request.data.get('msg_type', 'text')

        if not receiver_id or not content:
            return Response({
                'code': 400,
                'message': '参数不完整'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            receiver = User.objects.get(id=receiver_id)
        except User.DoesNotExist:
            return Response({
                'code': 404,
                'message': '接收者不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        message = Message.objects.create(
            sender=request.user,
            receiver=receiver,
            content=content,
            msg_type=msg_type
        )

        serializer = MessageSerializer(message)
        return Response({
            'code': 200,
            'message': '发送成功',
            'data': serializer.data
        })


class NotificationListView(APIView):
    """通知列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(
            user=request.user
        ).order_by('-created_at')[:50]

        serializer = NotificationSerializer(notifications, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })


class NotificationReadView(APIView):
    """标记通知已读"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            notification = Notification.objects.get(pk=pk, user=request.user)
            notification.is_read = True
            notification.save()
            return Response({
                'code': 200,
                'message': '已标记为已读'
            })
        except Notification.DoesNotExist:
            return Response({
                'code': 404,
                'message': '通知不存在'
            }, status=status.HTTP_404_NOT_FOUND)


class NotificationReadAllView(APIView):
    """标记全部通知已读"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({
            'code': 200,
            'message': '全部已标记为已读'
        })


import os
import uuid
from django.conf import settings

class UploadView(APIView):
    """通用文件上传"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        upload_file = request.FILES.get('file')
        if not upload_file:
            return Response({
                'code': 400,
                'message': '请选择文件'
            }, status=status.HTTP_400_BAD_REQUEST)

        upload_type = request.data.get('type', 'general')

        # 检查文件类型
        allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
        if upload_file.content_type not in allowed_types:
            return Response({
                'code': 400,
                'message': '只支持jpg、png、gif、webp格式的图片'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 检查文件大小
        if upload_file.size > 2 * 1024 * 1024:
            return Response({
                'code': 400,
                'message': '图片大小不能超过2MB'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 生成唯一文件名
        ext = os.path.splitext(upload_file.name)[1].lower()
        filename = f"{upload_type}_{request.user.id}_{uuid.uuid4().hex[:8]}{ext}"

        # 确定保存目录
        save_dir = os.path.join(settings.MEDIA_ROOT, upload_type + 's')
        os.makedirs(save_dir, exist_ok=True)

        # 保存文件
        filepath = os.path.join(save_dir, filename)
        with open(filepath, 'wb+') as destination:
            for chunk in upload_file.chunks():
                destination.write(chunk)

        # 返回URL
        file_url = f"/media/{upload_type}s/{filename}"
        return Response({
            'code': 200,
            'message': '上传成功',
            'url': file_url,
            'path': file_url
        })


class UploadAvatarView(APIView):
    """上传用户头像"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        avatar_file = request.FILES.get('avatar')
        if not avatar_file:
            return Response({
                'code': 400,
                'message': '请选择图片'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 检查文件类型
        allowed_types = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
        if avatar_file.content_type not in allowed_types:
            return Response({
                'code': 400,
                'message': '只支持jpg、png、gif、webp格式的图片'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 检查文件大小（最大2MB）
        if avatar_file.size > 2 * 1024 * 1024:
            return Response({
                'code': 400,
                'message': '图片大小不能超过2MB'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 生成唯一文件名
        ext = os.path.splitext(avatar_file.name)[1].lower()
        filename = f"avatar_{request.user.id}_{uuid.uuid4().hex[:8]}{ext}"

        # 确保媒体目录存在
        avatar_dir = os.path.join(settings.MEDIA_ROOT, 'avatars')
        os.makedirs(avatar_dir, exist_ok=True)

        # 保存文件
        filepath = os.path.join(avatar_dir, filename)
        with open(filepath, 'wb+') as destination:
            for chunk in avatar_file.chunks():
                destination.write(chunk)

        # 更新用户头像URL
        avatar_url = f"/media/avatars/{filename}"
        request.user.avatar = avatar_url
        request.user.save()

        return Response({
            'code': 200,
            'message': '上传成功',
            'data': {
                'avatar': avatar_url
            }
        })


class FollowListView(APIView):
    """关注列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        follows = Follow.objects.filter(follower=request.user).select_related('followee')
        result = []
        for follow in follows:
            followee = follow.followee
            result.append({
                'id': followee.id,
                'nickname': followee.nickname or followee.phone,
                'avatar': followee.avatar if followee.avatar else None,
                'is_following': True
            })
        return Response({
            'code': 200,
            'data': result
        })

    def post(self, request):
        followee_id = request.data.get('followee_id')
        if not followee_id:
            return Response({
                'code': 400,
                'message': '参数不完整'
            }, status=status.HTTP_400_BAD_REQUEST)

        if int(followee_id) == request.user.id:
            return Response({
                'code': 400,
                'message': '不能关注自己'
            }, status=status.HTTP_400_BAD_REQUEST)

        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            followee_id=followee_id
        )

        if not created:
            follow.delete()
            return Response({
                'code': 200,
                'message': '取消关注成功'
            })

        return Response({
            'code': 200,
            'message': '关注成功',
            'data': FollowSerializer(follow).data
        })


class UserSearchView(APIView):
    """搜索用户"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        keyword = request.query_params.get('keyword', '')
        if not keyword:
            return Response({
                'code': 200,
                'data': []
            })

        # 搜索昵称或手机号
        users = User.objects.filter(
            Q(nickname__icontains=keyword) | Q(phone__icontains=keyword)
        ).exclude(id=request.user.id)[:20]

        # 获取当前用户关注的用户ID列表
        following_ids = Follow.objects.filter(follower=request.user).values_list('followee_id', flat=True)

        result = []
        for user in users:
            result.append({
                'id': user.id,
                'nickname': user.nickname or user.phone[:3] + '****' + user.phone[7:],
                'avatar': user.avatar or '',
                'is_following': user.id in following_ids
            })

        return Response({
            'code': 200,
            'data': result
        })


class AuthorApplyView(APIView):
    """作家认证申请"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from .serializers import AuthorApplySerializer

        # 检查是否已申请
        if hasattr(request.user, 'author_applies') and request.user.author_applies.filter(
            status='pending'
        ).exists():
            return Response({
                'code': 400,
                'message': '已有待审核的申请'
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = AuthorApplySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response({
                'code': 200,
                'message': '申请已提交'
            })
        return Response({
            'code': 400,
            'message': '申请失败',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


# 验证码存储（生产环境应使用Redis）
verification_codes = {}


class SendCodeView(APIView):
    """发送验证码"""
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get('phone')
        code_type = request.data.get('type', 'register')  # register, reset_password

        if not phone:
            return Response({
                'code': 400,
                'message': '手机号不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 生成6位验证码
        import random
        code = ''.join([str(random.randint(0, 9)) for _ in range(6)])

        # 存储验证码（5分钟有效）
        verification_codes[phone] = {
            'code': code,
            'type': code_type,
            'expires': time.time() + 300
        }

        # 模拟发送验证码（实际应调用短信服务）
        print(f'验证码已发送至 {phone}: {code}')

        return Response({
            'code': 200,
            'message': '验证码已发送'
        })


class VerifyCodeView(APIView):
    """验证验证码"""
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get('phone')
        code = request.data.get('code')

        if not phone or not code:
            return Response({
                'code': 400,
                'message': '参数不完整'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 检查验证码
        record = verification_codes.get(phone)
        if not record or record['expires'] < time.time():
            return Response({
                'code': 400,
                'message': '验证码已过期'
            }, status=status.HTTP_400_BAD_REQUEST)

        if record['code'] != code:
            return Response({
                'code': 400,
                'message': '验证码错误'
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'code': 200,
            'message': '验证成功'
        })


class ResetPasswordView(APIView):
    """重置密码"""
    permission_classes = [AllowAny]

    def post(self, request):
        phone = request.data.get('phone')
        code = request.data.get('code')
        new_password = request.data.get('new_password')

        if not phone or not code or not new_password:
            return Response({
                'code': 400,
                'message': '参数不完整'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 验证验证码
        record = verification_codes.get(phone)
        if not record or record['code'] != code:
            return Response({
                'code': 400,
                'message': '验证码错误'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 查找用户
        try:
            user = User.objects.get(phone=phone)
        except User.DoesNotExist:
            return Response({
                'code': 404,
                'message': '用户不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        # 重置密码
        user.set_password(new_password)
        user.save()

        # 清除验证码
        if phone in verification_codes:
            del verification_codes[phone]

        return Response({
            'code': 200,
            'message': '密码重置成功'
        })


class ChangePasswordView(APIView):
    """修改密码"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not old_password or not new_password:
            return Response({
                'code': 400,
                'message': '参数不完整'
            }, status=status.HTTP_400_BAD_REQUEST)

        user = request.user

        # 验证原密码
        if not user.check_password(old_password):
            return Response({
                'code': 400,
                'message': '原密码错误'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 修改密码
        user.set_password(new_password)
        user.save()

        return Response({
            'code': 200,
            'message': '密码修改成功'
        })


class WeeklyReportView(APIView):
    """阅读周报"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from books.models import ReadProgress
        from django.utils import timezone
        from datetime import timedelta

        user = request.user

        # 获取本周数据
        today = timezone.now().date()
        week_start = today - timedelta(days=today.weekday())

        # 生成7天的阅读数据
        week_data = []
        total_minutes = 0

        for i in range(7):
            day = week_start + timedelta(days=i)
            # 模拟阅读时长（实际应从阅读记录表获取）
            minutes = ReadProgress.objects.filter(
                user=user,
                updated_at__date=day
            ).count() * 15  # 每本书15分钟

            if minutes == 0:
                # 随机生成一些数据用于演示
                import random
                minutes = random.randint(0, 120)

            week_data.append({
                'day': day.strftime('%m-%d'),
                'minutes': minutes
            })
            total_minutes += minutes

        # 计算阅读天数
        reading_days = sum(1 for d in week_data if d['minutes'] > 0)

        # 获取阅读偏好
        category_stats = ReadProgress.objects.filter(
            user=user
        ).select_related('book').values('book__category').annotate(
            count=Count('id')
        ).order_by('-count')[:3]

        preferences = [c['book__category'] or '其他' for c in category_stats]

        return Response({
            'code': 200,
            'data': {
                'week_data': week_data,
                'total_minutes': total_minutes,
                'reading_days': reading_days,
                'preferences': preferences
            }
        })


class ReadingFriendsView(APIView):
    """书友在读"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user

        # 获取关注的书友
        followee_ids = Follow.objects.filter(follower=user).values_list('followee_id', flat=True)

        friends_reading = []
        from books.models import ReadProgress

        for friend_id in followee_ids[:5]:
            try:
                friend = User.objects.get(id=friend_id)
                # 获取好友最近在读的书籍
                progress = ReadProgress.objects.filter(
                    user=friend,
                    shelf_status='reading'
                ).select_related('book').order_by('-updated_at').first()

                if progress:
                    friends_reading.append({
                        'id': friend.id,
                        'name': friend.nickname or friend.phone[:3] + '****' + friend.phone[7:],
                        'book': progress.book.title,
                        'avatar': friend.avatar if friend.avatar else None
                    })
            except User.DoesNotExist:
                continue

        # 如果没有数据，返回空数组
        return Response({
            'code': 200,
            'data': friends_reading
        })
