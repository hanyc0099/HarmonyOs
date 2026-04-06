from rest_framework import serializers
from .models import Note, Comment, LikeRecord, BookGroup, GroupMember, Report


class NoteSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    book_title = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = Note
        fields = ['id', 'user', 'book_id', 'book_title', 'content', 'type',
                  'like_count', 'comment_count', 'is_liked', 'created_at']

    def get_user(self, obj):
        try:
            if obj.user_id:
                user = obj.user
                return {
                    'id': user.id,
                    'nickname': user.nickname or '用户',
                    'avatar': user.avatar or '',
                    'role': user.role
                }
        except Exception:
            pass
        return None

    def get_book_title(self, obj):
        if obj.book_id:
            from books.models import Book
            try:
                book = Book.objects.get(id=obj.book_id)
                return book.title
            except Book.DoesNotExist:
                return None
        return None

    def get_is_liked(self, obj):
        user = self.context.get('request').user if self.context.get('request') else None
        if user and user.is_authenticated:
            return LikeRecord.objects.filter(
                user=user, target_type='note', target_id=obj.id
            ).exists()
        return False


class NoteCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = ['book_id', 'content', 'type']


class CommentSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'user', 'content', 'like_count', 'created_at']

    def get_user(self, obj):
        try:
            if obj.user_id:
                user = obj.user
                return {
                    'id': user.id,
                    'nickname': user.nickname or '用户',
                    'avatar': user.avatar or '',
                    'role': user.role
                }
        except Exception:
            pass
        return None


class CommentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ['target_type', 'target_id', 'parent_id', 'content']


class BookGroupSerializer(serializers.ModelSerializer):
    creator = serializers.SerializerMethodField()
    book_title = serializers.SerializerMethodField()
    is_member = serializers.SerializerMethodField()

    class Meta:
        model = BookGroup
        fields = ['id', 'name', 'description', 'creator', 'book_id', 'book_title',
                  'member_count', 'is_member', 'created_at']

    def get_creator(self, obj):
        try:
            if obj.creator_id:
                creator = obj.creator
                return {
                    'id': creator.id,
                    'nickname': creator.nickname or '用户',
                    'avatar': creator.avatar or '',
                    'role': creator.role
                }
        except Exception:
            pass
        return None

    def get_book_title(self, obj):
        if obj.book_id:
            from books.models import Book
            try:
                book = Book.objects.get(id=obj.book_id)
                return book.title
            except Book.DoesNotExist:
                return None
        return None

    def get_is_member(self, obj):
        user = self.context.get('request').user if self.context.get('request') else None
        if user and user.is_authenticated:
            return GroupMember.objects.filter(group=obj, user=user).exists()
        return False


class GroupMemberSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()

    class Meta:
        model = GroupMember
        fields = ['id', 'user', 'role', 'joined_at']

    def get_user(self, obj):
        try:
            if obj.user_id:
                user = obj.user
                return {
                    'id': user.id,
                    'nickname': user.nickname or '用户',
                    'avatar': user.avatar or '',
                    'role': user.role
                }
        except Exception:
            pass
        return None


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ['id', 'target_type', 'target_id', 'reason', 'description',
                  'status', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']


class ReportListSerializer(serializers.ModelSerializer):
    target_type_display = serializers.SerializerMethodField()
    status_display = serializers.SerializerMethodField()
    reporter = serializers.SerializerMethodField()

    class Meta:
        model = Report
        fields = ['id', 'reporter', 'target_type', 'target_type_display', 'target_id', 'reason', 
                  'description', 'status', 'status_display', 'created_at', 'handled_at']

    def get_target_type_display(self, obj):
        type_map = {
            'user': '用户',
            'book': '书籍',
            'note': '笔记',
            'comment': '评论'
        }
        return type_map.get(obj.target_type, obj.target_type)

    def get_status_display(self, obj):
        status_map = {
            'pending': '处理中',
            'processed': '已处理',
            'ignored': '已忽略'
        }
        return status_map.get(obj.status, obj.status)

    def get_reporter(self, obj):
        if obj.reporter:
            return {
                'nickname': obj.reporter.nickname,
                'phone': obj.reporter.phone
            }
        return None
