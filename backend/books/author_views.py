"""
作者端书籍管理API
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.db.models import Q, Sum, Count
from .models import Book, Chapter
from .serializers import BookSerializer, ChapterSerializer, ChapterDetailSerializer


class IsAuthorPermission:
    """检查是否为作者权限"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role in ['author', 'admin']


class AuthorBookListView(APIView):
    """作者书籍列表"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """获取当前作者的所有书籍"""
        if request.user.role not in ['author', 'admin']:
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        books = Book.objects.filter(author=request.user).order_by('-created_at')

        result = []
        for book in books:
            # 获取章节统计 - 章节状态依赖书籍状态
            chapter_count = Chapter.objects.filter(book=book).count()
            # 如果书籍已上架，所有章节都是已发布状态
            published_count = chapter_count if book.status == 'published' else 0

            result.append({
                'id': book.id,
                'title': book.title,
                'cover': book.cover or '',
                'category': book.category or '其他',
                'status': book.status,
                'is_serial': book.is_serial,
                'word_count': book.word_count,
                'read_count': book.read_count,
                'collect_count': book.collect_count,
                'chapter_count': chapter_count,
                'published_count': published_count,
                'created_at': book.created_at.strftime('%Y-%m-%d'),
                'updated_at': book.updated_at.strftime('%Y-%m-%d'),
            })

        return Response({
            'code': 200,
            'data': result
        })

    def post(self, request):
        """创建新书籍"""
        if request.user.role not in ['author', 'admin']:
            return Response({
                'code': 403,
                'message': '无权限创建书籍'
            }, status=status.HTTP_403_FORBIDDEN)

        title = request.data.get('title')
        category = request.data.get('category')
        description = request.data.get('description', '')
        cover = request.data.get('cover', '')
        is_serial = request.data.get('is_serial', True)

        if not title:
            return Response({
                'code': 400,
                'message': '书名不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        book = Book.objects.create(
            title=title,
            author=request.user,
            category=category,
            description=description,
            cover=cover,
            is_serial=is_serial,
            status='pending'  # 新创建的书籍需要审核
        )

        return Response({
            'code': 200,
            'message': '书籍创建成功，等待审核',
            'data': {
                'id': book.id,
                'title': book.title,
                'status': book.status,
            }
        })


class AuthorBookDetailView(APIView):
    """作者书籍详情管理"""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        """获取书籍详情"""
        try:
            book = Book.objects.get(pk=pk, author=request.user)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = BookSerializer(book)
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def put(self, request, pk):
        """更新书籍信息"""
        try:
            book = Book.objects.get(pk=pk, author=request.user)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        # 已上架的书籍不能修改基本信息
        if book.status == 'published':
            return Response({
                'code': 400,
                'message': '已上架书籍不能修改基本信息'
            }, status=status.HTTP_400_BAD_REQUEST)

        book.title = request.data.get('title', book.title)
        book.category = request.data.get('category', book.category)
        book.description = request.data.get('description', book.description)
        book.cover = request.data.get('cover', book.cover)
        book.is_serial = request.data.get('is_serial', book.is_serial)
        book.save()

        return Response({
            'code': 200,
            'message': '更新成功',
            'data': BookSerializer(book).data
        })

    def delete(self, request, pk):
        """删除书籍"""
        try:
            book = Book.objects.get(pk=pk, author=request.user)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        # 已上架且有阅读量的书籍不能删除
        if book.status == 'published' and book.read_count > 0:
            return Response({
                'code': 400,
                'message': '该书籍已有读者，不能删除'
            }, status=status.HTTP_400_BAD_REQUEST)

        book.delete()
        return Response({
            'code': 200,
            'message': '删除成功'
        })


class AuthorChapterListView(APIView):
    """作者章节管理"""
    permission_classes = [IsAuthenticated]

    def get(self, request, book_id):
        """获取书籍的所有章节"""
        try:
            book = Book.objects.get(pk=book_id, author=request.user)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        chapters = Chapter.objects.filter(book=book).order_by('order_num')

        result = []
        for chapter in chapters:
            # 章节状态依赖书籍状态
            chapter_status = 'published' if book.status == 'published' else 'pending'
            result.append({
                'id': chapter.id,
                'title': chapter.title,
                'order_num': chapter.order_num,
                'status': chapter_status,  # 从书籍状态派生
                'word_count': len(chapter.content),
                'created_at': chapter.created_at.strftime('%Y-%m-%d'),
                'updated_at': chapter.updated_at.strftime('%Y-%m-%d'),
            })

        return Response({
            'code': 200,
            'data': result
        })

    def post(self, request, book_id):
        """创建新章节"""
        try:
            book = Book.objects.get(pk=book_id, author=request.user)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        title = request.data.get('title')
        content = request.data.get('content', '')
        order_num = request.data.get('order_num')

        if not title:
            return Response({
                'code': 400,
                'message': '章节标题不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 如果没有指定序号，自动获取下一个序号
        if order_num is None:
            last_chapter = Chapter.objects.filter(book=book).order_by('-order_num').first()
            order_num = (last_chapter.order_num + 1) if last_chapter else 1

        chapter = Chapter.objects.create(
            book=book,
            title=title,
            content=content,
            order_num=order_num
            # 不再存储状态，由书籍状态决定
        )

        # 更新书籍字数
        book.word_count += len(content)
        book.save()

        # 章节状态由书籍状态决定
        chapter_status = 'published' if book.status == 'published' else 'pending'

        return Response({
            'code': 200,
            'message': '章节创建成功' if book.status == 'published' else '章节创建成功，等待书籍审核通过后自动发布',
            'data': {
                'id': chapter.id,
                'title': chapter.title,
                'order_num': chapter.order_num,
                'status': chapter_status,
            }
        })


class AuthorChapterDetailView(APIView):
    """作者章节详情管理"""
    permission_classes = [IsAuthenticated]

    def get(self, request, book_id, pk):
        """获取章节详情"""
        try:
            book = Book.objects.get(pk=book_id, author=request.user)
            chapter = Chapter.objects.get(pk=pk, book=book)
        except (Book.DoesNotExist, Chapter.DoesNotExist):
            return Response({
                'code': 404,
                'message': '章节不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = ChapterDetailSerializer(chapter)
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def put(self, request, book_id, pk):
        """更新章节"""
        try:
            book = Book.objects.get(pk=book_id, author=request.user)
            chapter = Chapter.objects.get(pk=pk, book=book)
        except (Book.DoesNotExist, Chapter.DoesNotExist):
            return Response({
                'code': 404,
                'message': '章节不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        old_content_length = len(chapter.content)

        chapter.title = request.data.get('title', chapter.title)
        chapter.content = request.data.get('content', chapter.content)
        chapter.order_num = request.data.get('order_num', chapter.order_num)
        # 不再处理章节状态，由书籍状态决定
        chapter.save()

        # 更新书籍字数
        new_content_length = len(chapter.content)
        book.word_count += (new_content_length - old_content_length)
        book.save()

        # 返回时根据书籍状态设置章节状态
        result_data = ChapterDetailSerializer(chapter).data
        result_data['status'] = 'published' if book.status == 'published' else 'pending'

        return Response({
            'code': 200,
            'message': '更新成功',
            'data': result_data
        })

    def delete(self, request, book_id, pk):
        """删除章节"""
        try:
            book = Book.objects.get(pk=book_id, author=request.user)
            chapter = Chapter.objects.get(pk=pk, book=book)
        except (Book.DoesNotExist, Chapter.DoesNotExist):
            return Response({
                'code': 404,
                'message': '章节不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        # 减少书籍字数
        book.word_count -= len(chapter.content)
        if book.word_count < 0:
            book.word_count = 0
        book.save()

        chapter.delete()

        return Response({
            'code': 200,
            'message': '删除成功'
        })


class AuthorBookStatsView(APIView):
    """作者作品统计数据"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """获取作者的所有作品统计数据"""
        if request.user.role not in ['author', 'admin']:
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        books = Book.objects.filter(author=request.user)

        # 总体统计
        total_books = books.count()
        total_word_count = sum(book.word_count for book in books)
        total_read_count = sum(book.read_count for book in books)
        total_collect_count = sum(book.collect_count for book in books)

        # 每本书的详细统计
        book_stats = []
        for book in books:
            chapter_count = Chapter.objects.filter(book=book).count()
            book_stats.append({
                'id': book.id,
                'title': book.title,
                'word_count': book.word_count,
                'read_count': book.read_count,
                'collect_count': book.collect_count,
                'chapter_count': chapter_count,
                'status': book.status,
            })

        return Response({
            'code': 200,
            'data': {
                'summary': {
                    'total_books': total_books,
                    'total_word_count': total_word_count,
                    'total_read_count': total_read_count,
                    'total_collect_count': total_collect_count,
                },
                'books': book_stats
            }
        })


class AuthorBookPublishView(APIView):
    """作者发布/完结书籍"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        """申请发布书籍（作者提交审核）"""
        try:
            book = Book.objects.get(pk=pk, author=request.user)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        if book.status != 'pending':
            return Response({
                'code': 400,
                'message': '当前状态不能提交审核'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 检查是否有章节
        chapter_count = Chapter.objects.filter(book=book).count()
        if chapter_count == 0:
            return Response({
                'code': 400,
                'message': '请至少添加一个章节后再提交审核'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 提交审核
        book.status = 'pending'
        book.save()

        return Response({
            'code': 200,
            'message': '已提交审核，请耐心等待'
        })

    def put(self, request, pk):
        """设置书籍完结"""
        try:
            book = Book.objects.get(pk=pk, author=request.user)
        except Book.DoesNotExist:
            return Response({
                'code': 404,
                'message': '书籍不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        if book.status != 'published':
            return Response({
                'code': 400,
                'message': '只有已上架的书籍可以设置完结'
            }, status=status.HTTP_400_BAD_REQUEST)

        book.is_serial = False
        book.save()

        return Response({
            'code': 200,
            'message': '书籍已设置为完结状态'
        })
