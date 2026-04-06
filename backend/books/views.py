from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.db.models import Q, Count
from .models import Book, Chapter, ReadProgress, Journal, JournalSubscribe
from .serializers import (
    BookSerializer, BookBriefSerializer, ChapterSerializer, ChapterDetailSerializer,
    ReadProgressSerializer, ShelfBookSerializer, JournalSerializer
)


class HotBooksView(APIView):
    """热门书籍"""
    permission_classes = [AllowAny]

    def get(self, request):
        # 获取阅读量最高的书籍
        books = Book.objects.filter(status='published').order_by('-read_count')[:10]

        # 获取当前用户的好友阅读情况
        user = request.user if request.user.is_authenticated else None

        result = []
        for book in books:
            # 计算好友在读人数（简化处理，实际应该查询关注者）
            friend_count = 0
            if user:
                from users.models import Follow
                followee_ids = Follow.objects.filter(follower=user).values_list('followee_id', flat=True)
                friend_count = ReadProgress.objects.filter(
                    book=book, user_id__in=followee_ids, shelf_status='reading'
                ).count()

            # 计算评分（简化处理）
            rating = 8.0 + (book.read_count % 20) / 10

            result.append({
                'id': book.id,
                'title': book.title,
                'author': book.author.nickname if book.author else '未知作者',
                'cover': book.cover or '',
                'category': book.category or '其他',
                'rating': round(rating, 1),
                'readCount': self.format_count(book.read_count),
                'friendCount': friend_count
            })

        return Response({
            'code': 200,
            'data': result
        })

    def format_count(self, count):
        if count >= 10000:
            return f'{count / 10000:.1f}万'
        return str(count)


class BookListView(APIView):
    """书籍列表"""
    permission_classes = [AllowAny]

    def get(self, request):
        category = request.query_params.get('category')
        keyword = request.query_params.get('keyword')

        books = Book.objects.filter(status='published')

        if category:
            books = books.filter(category=category)

        if keyword:
            books = books.filter(Q(title__icontains=keyword) | Q(author__nickname__icontains=keyword))

        books = books.order_by('-created_at')

        serializer = BookBriefSerializer(books, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })


class BookDetailView(APIView):
    """书籍详情"""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            book = Book.objects.get(pk=pk, status='published')
            serializer = BookSerializer(book)
            return Response({
                'code': 200,
                'data': serializer.data
            })
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)


class ChapterListView(APIView):
    """章节列表"""
    permission_classes = [AllowAny]

    def get(self, request, book_id):
        # 先检查书籍是否存在且已上架
        try:
            book = Book.objects.get(pk=book_id)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # 章节状态依赖书籍状态：书籍上架则所有章节可见
        if book.status != 'published':
            return Response({
                'code': 200,
                'data': [],
                'message': '书籍暂未上架'
            })
        
        chapters = Chapter.objects.filter(book_id=book_id).order_by('order_num')
        serializer = ChapterSerializer(chapters, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })


class ChapterDetailView(APIView):
    """章节详情"""
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            chapter = Chapter.objects.select_related('book').get(pk=pk)
            # 章节状态依赖书籍状态
            if chapter.book.status != 'published':
                return Response({
                    'code': 403,
                    'message': '书籍暂未上架'
                }, status=status.HTTP_403_FORBIDDEN)
            serializer = ChapterDetailSerializer(chapter)
            return Response({
                'code': 200,
                'data': serializer.data
            })
        except Chapter.DoesNotExist:
            return Response({
                'code': 404,
                'message': '章节不存在'
            }, status=status.HTTP_404_NOT_FOUND)


class ShelfView(APIView):
    """书架"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        status_filter = request.query_params.get('status', 'reading')

        progresses = ReadProgress.objects.filter(
            user=request.user,
            shelf_status=status_filter
        ).select_related('book', 'book__author')

        serializer = ShelfBookSerializer(progresses, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def post(self, request):
        """添加书籍到书架"""
        book_id = request.data.get('book_id')
        shelf_status = request.data.get('shelf_status', 'want')

        if not book_id:
            return Response({
                'code': 400,
                'message': '书籍ID不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        try:
            book = Book.objects.get(pk=book_id)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        progress, created = ReadProgress.objects.get_or_create(
            user=request.user,
            book=book,
            defaults={'shelf_status': shelf_status}
        )

        if not created:
            progress.shelf_status = shelf_status
            progress.save()
        else:
            book.read_count = book.read_count + 1
            book.save(update_fields=['read_count'])

        return Response({
            'code': 200,
            'message': '添加成功',
            'data': ShelfBookSerializer(progress).data
        })


class ShelfItemView(APIView):
    """书架单项操作"""
    permission_classes = [IsAuthenticated]

    def put(self, request, book_id):
        """更新书架状态"""
        shelf_status = request.data.get('shelf_status')
        progress = request.data.get('progress')
        chapter_id = request.data.get('chapter_id')

        try:
            progress_obj = ReadProgress.objects.get(
                user=request.user,
                book_id=book_id
            )

            old_status = progress_obj.shelf_status

            if shelf_status:
                progress_obj.shelf_status = shelf_status
            if progress is not None:
                progress_obj.progress = progress
            if chapter_id:
                progress_obj.chapter_id = chapter_id

            progress_obj.save()

            if shelf_status == 'finished' and old_status != 'finished':
                try:
                    book = Book.objects.get(pk=book_id)
                    book.read_count = book.read_count + 1
                    book.save(update_fields=['read_count'])
                except Book.DoesNotExist:
                    pass

            return Response({
                'code': 200,
                'message': '更新成功',
                'data': ShelfBookSerializer(progress_obj).data
            })
        except ReadProgress.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书架记录不存在'
            }, status=status.HTTP_404_NOT_FOUND)

    def delete(self, request, book_id):
        """从书架移除"""
        ReadProgress.objects.filter(
            user=request.user,
            book_id=book_id
        ).delete()

        return Response({
            'code': 200,
            'message': '移除成功'
        })


class ReadProgressView(APIView):
    """阅读进度"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        book_id = request.data.get('book_id')
        chapter_id = request.data.get('chapter_id')
        progress = request.data.get('progress', 0)

        if not book_id:
            return Response({
                'code': 400,
                'message': '书籍ID不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 判断书架状态：进度100%自动标记为已读
        shelf_status = 'finished' if progress >= 100 else 'reading'

        progress_obj, created = ReadProgress.objects.update_or_create(
            user=request.user,
            book_id=book_id,
            defaults={
                'chapter_id': chapter_id,
                'progress': progress,
                'shelf_status': shelf_status
            }
        )

        message = '已读完，标记为已读' if progress >= 100 else '进度保存成功'
        return Response({
            'code': 200,
            'message': message,
            'data': ReadProgressSerializer(progress_obj).data
        })


class JournalListView(APIView):
    """期刊列表"""
    permission_classes = [AllowAny]

    def get(self, request):
        journals = Journal.objects.filter(status='active').order_by('-created_at')
        serializer = JournalSerializer(journals, many=True, context={'request': request})
        return Response({
            'code': 200,
            'data': serializer.data
        })


class JournalSubscribeView(APIView):
    """期刊订阅"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            journal = Journal.objects.get(pk=pk, status='active')
        except Journal.DoesNotExist:
            return Response({
                'code': 404,
                'message': '期刊不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        subscribe, created = JournalSubscribe.objects.get_or_create(
            user=request.user,
            journal=journal
        )

        if not created:
            subscribe.delete()
            journal.subscribe_count = max(0, journal.subscribe_count - 1)
            journal.save()
            return Response({
                'code': 200,
                'message': '取消订阅成功'
            })

        journal.subscribe_count += 1
        journal.save()
        return Response({
            'code': 200,
            'message': '订阅成功'
        })
