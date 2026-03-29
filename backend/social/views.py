from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.db.models import Q
from .models import Note, Comment, LikeRecord, BookGroup, GroupMember, Report
from .serializers import (
    NoteSerializer, NoteCreateSerializer, CommentSerializer, CommentCreateSerializer,
    BookGroupSerializer, GroupMemberSerializer, ReportSerializer
)


class NoteListView(APIView):
    """笔记列表"""
    permission_classes = [AllowAny]

    def get(self, request):
        note_type = request.query_params.get('type', 'note')
        book_id = request.query_params.get('book_id')
        # note: 读书笔记, review: 书评, post: 求书帖

        notes = Note.objects.filter(
            type=note_type,
            status='normal'
        )
        
        # 如果指定了书籍ID，筛选该书的书评
        if book_id:
            notes = notes.filter(book_id=book_id)
        
        notes = notes.order_by('-created_at')

        serializer = NoteSerializer(notes, many=True, context={'request': request})
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def post(self, request):
        """发布笔记"""
        if not request.user.is_authenticated:
            return Response({
                'code': 401,
                'message': '请先登录'
            }, status=status.HTTP_401_UNAUTHORIZED)

        serializer = NoteCreateSerializer(data=request.data)
        if serializer.is_valid():
            note = serializer.save(user=request.user)
            return Response({
                'code': 200,
                'message': '发布成功',
                'data': NoteSerializer(note, context={'request': request}).data
            })
        return Response({
            'code': 400,
            'message': '发布失败',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class NoteDetailView(APIView):
    """笔记详情"""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            note = Note.objects.get(pk=pk, status='normal')
            serializer = NoteSerializer(note, context={'request': request})
            return Response({
                'code': 200,
                'data': serializer.data
            })
        except Note.DoesNotExist:
            return Response({
                'code': 404,
                'message': '笔记不存在'
            }, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, pk):
        """删除笔记"""
        if not request.user.is_authenticated:
            return Response({
                'code': 401,
                'message': '请先登录'
            }, status=status.HTTP_401_UNAUTHORIZED)

        try:
            note = Note.objects.get(pk=pk, user=request.user)
            note.status = 'deleted'
            note.save()
            return Response({
                'code': 200,
                'message': '删除成功'
            })
        except Note.DoesNotExist:
            return Response({
                'code': 404,
                'message': '笔记不存在'
            }, status=status.HTTP_404_NOT_FOUND)


class NoteLikeView(APIView):
    """笔记点赞"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            note = Note.objects.get(pk=pk, status='normal')
        except Note.DoesNotExist:
            return Response({
                'code': 404,
                'message': '笔记不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        like, created = LikeRecord.objects.get_or_create(
            user=request.user,
            target_type='note',
            target_id=pk
        )

        if not created:
            # 取消点赞
            like.delete()
            note.like_count = max(0, note.like_count - 1)
            note.save()
            return Response({
                'code': 200,
                'message': '取消点赞成功',
                'data': {'is_liked': False, 'like_count': note.like_count}
            })

        note.like_count += 1
        note.save()
        return Response({
            'code': 200,
            'message': '点赞成功',
            'data': {'is_liked': True, 'like_count': note.like_count}
        })


class CommentListView(APIView):
    """评论列表"""
    permission_classes = [AllowAny]

    def get(self, request):
        target_type = request.query_params.get('target_type')
        target_id = request.query_params.get('target_id')

        if not target_type or not target_id:
            return Response({
                'code': 400,
                'message': '参数不完整'
            }, status=status.HTTP_400_BAD_REQUEST)

        comments = Comment.objects.filter(
            target_type=target_type,
            target_id=target_id,
            status='normal'
        ).order_by('-created_at')

        serializer = CommentSerializer(comments, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def post(self, request):
        """发表评论"""
        if not request.user.is_authenticated:
            return Response({
                'code': 401,
                'message': '请先登录'
            }, status=status.HTTP_401_UNAUTHORIZED)

        serializer = CommentCreateSerializer(data=request.data)
        if serializer.is_valid():
            comment = serializer.save(user=request.user)

            # 更新目标评论数
            target_type = serializer.validated_data['target_type']
            target_id = serializer.validated_data['target_id']
            if target_type == 'note':
                Note.objects.filter(id=target_id).update(
                    comment_count=Comment.objects.filter(
                        target_type='note', target_id=target_id, status='normal'
                    ).count()
                )

            return Response({
                'code': 200,
                'message': '评论成功',
                'data': CommentSerializer(comment).data
            })
        return Response({
            'code': 400,
            'message': '评论失败',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class BookGroupListView(APIView):
    """读书小组列表"""
    permission_classes = [AllowAny]

    def get(self, request):
        groups = BookGroup.objects.all().order_by('-member_count')
        serializer = BookGroupSerializer(groups, many=True, context={'request': request})
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def post(self, request):
        """创建小组"""
        if not request.user.is_authenticated:
            return Response({
                'code': 401,
                'message': '请先登录'
            }, status=status.HTTP_401_UNAUTHORIZED)

        name = request.data.get('name')
        description = request.data.get('description', '')
        book_id = request.data.get('book_id')

        if not name:
            return Response({
                'code': 400,
                'message': '小组名称不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        group = BookGroup.objects.create(
            name=name,
            description=description,
            creator=request.user,
            book_id=book_id
        )

        # 创建者自动成为成员
        GroupMember.objects.create(
            group=group,
            user=request.user,
            role='owner'
        )

        return Response({
            'code': 200,
            'message': '创建成功',
            'data': BookGroupSerializer(group, context={'request': request}).data
        })


class BookGroupDetailView(APIView):
    """小组详情"""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            group = BookGroup.objects.get(pk=pk)
            serializer = BookGroupSerializer(group, context={'request': request})
            return Response({
                'code': 200,
                'data': serializer.data
            })
        except BookGroup.DoesNotExist:
            return Response({
                'code': 404,
                'message': '小组不存在'
            }, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, pk):
        """删除小组（仅管理员或创建者）"""
        try:
            group = BookGroup.objects.get(pk=pk)
        except BookGroup.DoesNotExist:
            return Response({
                'code': 404,
                'message': '小组不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        # 检查权限：管理员或创建者可以删除
        if request.user.role != 'admin' and group.creator != request.user:
            return Response({
                'code': 403,
                'message': '无权限删除'
            }, status=status.HTTP_403_FORBIDDEN)

        group.delete()
        return Response({
            'code': 200,
            'message': '删除成功'
        })


class GroupJoinView(APIView):
    """加入/退出小组"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            group = BookGroup.objects.get(pk=pk)
        except BookGroup.DoesNotExist:
            return Response({
                'code': 404,
                'message': '小组不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        member, created = GroupMember.objects.get_or_create(
            group=group,
            user=request.user,
            defaults={'role': 'member'}
        )

        if not created:
            # 退出小组
            if member.role == 'owner':
                return Response({
                    'code': 400,
                    'message': '组长不能退出小组'
                }, status=status.HTTP_400_BAD_REQUEST)
            member.delete()
            group.member_count = max(1, group.member_count - 1)
            group.save()
            return Response({
                'code': 200,
                'message': '退出成功'
            })

        group.member_count += 1
        group.save()
        return Response({
            'code': 200,
            'message': '加入成功'
        })


class GroupMemberListView(APIView):
    """小组成员列表"""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        members = GroupMember.objects.filter(group_id=pk).select_related('user')
        serializer = GroupMemberSerializer(members, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })


class ReportView(APIView):
    """举报"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ReportSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(reporter=request.user)
            return Response({
                'code': 200,
                'message': '举报已提交'
            })
        return Response({
            'code': 400,
            'message': '举报失败',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
