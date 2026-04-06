"""
管理员端API
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.db.models import Q, Count, Sum
from django.utils import timezone
from datetime import timedelta
from .models import Book, Chapter, Journal
from users.models import User, AuthorApply
from social.models import Note, Comment, Report
from activities.models import Activity


class IsAdminPermission:
    """检查是否为管理员权限"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


class AdminDashboardStatsView(APIView):
    """管理员仪表盘统计数据"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        # 总体统计
        total_users = User.objects.filter(role='user').count()
        total_authors = User.objects.filter(role='author').count()
        total_books = Book.objects.count()
        published_books = Book.objects.filter(status='published').count()
        pending_books = Book.objects.filter(status='pending').count()

        # 今日数据
        today = timezone.now().date()
        today_users = User.objects.filter(created_at__date=today).count()

        # 待处理事项
        pending_applies = AuthorApply.objects.filter(status='pending').count()
        pending_reports = Report.objects.filter(status='pending').count()
        pending_activities = Activity.objects.filter(status='active').count()

        return Response({
            'code': 200,
            'data': {
                'total_users': total_users,
                'total_authors': total_authors,
                'total_books': total_books,
                'published_books': published_books,
                'pending_books': pending_books,
                'today_users': today_users,
                'pending_applies': pending_applies,
                'pending_reports': pending_reports,
                'pending_activities': pending_activities,
            }
        })


class AdminBookListView(APIView):
    """管理员书籍列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        status_filter = request.query_params.get('status')
        keyword = request.query_params.get('keyword', '')

        books = Book.objects.all().select_related('author')

        if status_filter:
            books = books.filter(status=status_filter)

        if keyword:
            books = books.filter(
                Q(title__icontains=keyword) |
                Q(author__nickname__icontains=keyword)
            )

        books = books.order_by('-created_at')

        result = []
        for book in books:
            chapter_count = Chapter.objects.filter(book=book).count()
            result.append({
                'id': book.id,
                'title': book.title,
                'author': (book.author.nickname or book.author.phone) if book.author else '未知作者',
                'author_id': book.author_id,
                'category': book.category or '其他',
                'status': book.status,
                'word_count': book.word_count,
                'read_count': book.read_count,
                'collect_count': book.collect_count,
                'chapter_count': chapter_count,
                'cover': book.cover or '',
                'description': book.description or '',
                'created_at': book.created_at.strftime('%Y-%m-%d'),
            })

        return Response({
            'code': 200,
            'data': result
        })


class AdminBookAuditView(APIView):
    """管理员审核书籍"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            book = Book.objects.get(pk=pk)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get('action')  # 'approve' 或 'reject'
        remark = request.data.get('remark', '')

        if action == 'approve':
            book.status = 'published'
            book.save()
            # 发送通知给作者
            from users.models import Notification
            Notification.objects.create(
                user=book.author,
                type='system',
                title='书籍审核通过',
                content=f'您的书籍《{book.title}》已通过审核并上架。'
            )
            return Response({
                'code': 200,
                'message': '审核通过'
            })
        elif action == 'reject':
            book.status = 'rejected'
            book.save()
            # 发送通知给作者
            from users.models import Notification
            Notification.objects.create(
                user=book.author,
                type='system',
                title='书籍审核未通过',
                content=f'您的书籍《{book.title}》未通过审核。原因：{remark or "不符合平台规范"}'
            )
            return Response({
                'code': 200,
                'message': '已拒绝'
            })
        else:
            return Response({
                'code': 400,
                'message': '无效的操作'
            }, status=status.HTTP_400_BAD_REQUEST)


class AdminBookOfflineView(APIView):
    """管理员下架书籍"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            book = Book.objects.get(pk=pk)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        reason = request.data.get('reason', '')

        book.status = 'offline'
        book.save()

        return Response({
            'code': 200,
            'message': '书籍已下架'
        })


class AdminUserListView(APIView):
    """管理员用户列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        role_filter = request.query_params.get('role')
        status_filter = request.query_params.get('status')
        keyword = request.query_params.get('keyword', '')

        users = User.objects.all()

        if role_filter:
            users = users.filter(role=role_filter)

        if status_filter:
            users = users.filter(status=status_filter)

        if keyword:
            users = users.filter(
                Q(nickname__icontains=keyword) |
                Q(phone__icontains=keyword)
            )

        users = users.order_by('-created_at')

        result = []
        for user in users:
            result.append({
                'id': user.id,
                'nickname': user.nickname or '',
                'phone': user.phone,
                'role': user.role,
                'status': user.status,
                'created_at': user.created_at.strftime('%Y-%m-%d'),
            })

        return Response({
            'code': 200,
            'data': result
        })


class AdminUserActionView(APIView):
    """管理员操作用户（警告、禁言、封禁）"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({
                'code': 404,
                'message': '用户不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get('action')  # 'warn', 'mute', 'ban', 'unban'
        reason = request.data.get('reason', '')

        if action == 'warn':
            user.status = 'warned'
        elif action == 'mute':
            user.status = 'muted'
        elif action == 'ban':
            user.status = 'banned'
        elif action == 'unban':
            user.status = 'normal'
        else:
            return Response({
                'code': 400,
                'message': '无效的操作'
            }, status=status.HTTP_400_BAD_REQUEST)

        user.save()

        return Response({
            'code': 200,
            'message': '操作成功'
        })


class AdminAuthorApplyListView(APIView):
    """管理员查看作家申请列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        status_filter = request.query_params.get('status')

        applies = AuthorApply.objects.all().select_related('user')

        if status_filter:
            applies = applies.filter(status=status_filter)

        applies = applies.order_by('-created_at')

        result = []
        for apply in applies:
            result.append({
                'id': apply.id,
                'user': {
                    'id': apply.user.id,
                    'nickname': apply.user.nickname or '',
                    'phone': apply.user.phone,
                    'avatar': apply.user.avatar or '',
                },
                'intro': apply.intro,
                'status': apply.status,
                'remark': apply.remark,
                'created_at': apply.created_at.strftime('%Y-%m-%d %H:%M:%S'),
                'reviewed_at': apply.reviewed_at.strftime('%Y-%m-%d %H:%M:%S') if apply.reviewed_at else None,
                'reviewed_by': apply.reviewed_by,
            })

        return Response({
            'code': 200,
            'data': result
        })


class AdminAuthorApplyAuditView(APIView):
    """管理员审核作家申请"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            apply = AuthorApply.objects.get(pk=pk)
        except AuthorApply.DoesNotExist:
            return Response({
                'code': 404,
                'message': '申请不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get('action')  # 'approve' 或 'reject'
        remark = request.data.get('remark', '')

        if action == 'approve':
            apply.status = 'approved'
            apply.remark = remark
            apply.reviewed_by = request.user.id
            apply.reviewed_at = timezone.now()
            apply.save()

            # 更新用户角色为作者
            user = apply.user
            user.role = 'author'
            user.save()

            # 发送通知给用户
            from users.models import Notification
            Notification.objects.create(
                user=user,
                type='system',
                title='作家认证通过',
                content='恭喜您！您的作家认证申请已通过审核，现在可以开始创作作品了。'
            )

            return Response({
                'code': 200,
                'message': '审核通过'
            })
        elif action == 'reject':
            apply.status = 'rejected'
            apply.remark = remark
            apply.reviewed_by = request.user.id
            apply.reviewed_at = timezone.now()
            apply.save()

            # 发送通知给用户
            from users.models import Notification
            Notification.objects.create(
                user=apply.user,
                type='system',
                title='作家认证未通过',
                content=f'您的作家认证申请未通过审核。原因：{remark or "不符合平台要求"}'
            )

            return Response({
                'code': 200,
                'message': '已拒绝'
            })
        else:
            return Response({
                'code': 400,
                'message': '无效的操作'
            }, status=status.HTTP_400_BAD_REQUEST)


class AdminContentReviewListView(APIView):
    """管理员内容审核列表（书评、笔记、评论）"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        content_type = request.query_params.get('type', 'note')  # note, comment

        if content_type == 'note':
            items = Note.objects.filter(status='normal').select_related('user').order_by('-created_at')[:50]
            result = [{
                'id': item.id,
                'type': 'note',
                'content': item.content[:100] + '...' if len(item.content) > 100 else item.content,
                'author': item.user.nickname or item.user.phone,
                'created_at': item.created_at.strftime('%Y-%m-%d'),
            } for item in items]
        elif content_type == 'comment':
            items = Comment.objects.filter(status='normal').select_related('user').order_by('-created_at')[:50]
            result = [{
                'id': item.id,
                'type': 'comment',
                'content': item.content[:100] + '...' if len(item.content) > 100 else item.content,
                'author': item.user.nickname or item.user.phone,
                'created_at': item.created_at.strftime('%Y-%m-%d'),
            } for item in items]
        else:
            result = []

        return Response({
            'code': 200,
            'data': result
        })


class AdminContentHideView(APIView):
    """管理员隐藏违规内容"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        content_type = request.data.get('content_type')  # 'note', 'comment'
        content_id = request.data.get('content_id')
        reason = request.data.get('reason', '')

        if content_type == 'note':
            try:
                note = Note.objects.get(pk=content_id)
                note.status = 'hidden'
                note.save()
            except Note.DoesNotExist:
                return Response({
                    'code': 404,
                    'message': '内容不存在'
                }, status=status.HTTP_404_NOT_FOUND)
        elif content_type == 'comment':
            try:
                comment = Comment.objects.get(pk=content_id)
                comment.status = 'hidden'
                comment.save()
            except Comment.DoesNotExist:
                return Response({
                    'code': 404,
                    'message': '内容不存在'
                }, status=status.HTTP_404_NOT_FOUND)
        else:
            return Response({
                'code': 400,
                'message': '无效的内容类型'
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            'code': 200,
            'message': '内容已隐藏'
        })


class AdminReportListView(APIView):
    """管理员举报列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        status_filter = request.query_params.get('status', 'pending')

        reports = Report.objects.all().select_related('reporter')

        if status_filter:
            reports = reports.filter(status=status_filter)

        reports = reports.order_by('-created_at')

        result = []
        for report in reports:
            result.append({
                'id': report.id,
                'target_type': report.target_type,
                'target_id': report.target_id,
                'reason': report.reason,
                'description': report.description,
                'reporter': report.reporter.nickname or report.reporter.phone,
                'status': report.status,
                'created_at': report.created_at.strftime('%Y-%m-%d'),
            })

        return Response({
            'code': 200,
            'data': result
        })


class AdminReportHandleView(APIView):
    """管理员处理举报"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            report = Report.objects.get(pk=pk)
        except Report.DoesNotExist:
            return Response({
                'code': 404,
                'message': '举报不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        action = request.data.get('action')  # 'process', 'ignore'

        if action == 'process':
            report.status = 'processed'
        elif action == 'ignore':
            report.status = 'ignored'
        else:
            return Response({
                'code': 400,
                'message': '无效的操作'
            }, status=status.HTTP_400_BAD_REQUEST)

        report.handler_id = request.user.id
        report.handled_at = timezone.now()
        report.save()

        return Response({
            'code': 200,
            'message': '处理成功'
        })
