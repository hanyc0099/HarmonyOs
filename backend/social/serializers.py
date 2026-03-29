from rest_framework import serializers
from .models import Note, Comment, LikeRecord, BookGroup, GroupMember, Report
from users.serializers import UserBriefSerializer


class NoteSerializer(serializers.ModelSerializer):
    user = UserBriefSerializer(read_only=True)
    book_title = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()

    class Meta:
        model = Note
        fields = ['id', 'user', 'book_id', 'book_title', 'content', 'type',
                  'like_count', 'comment_count', 'is_liked', 'created_at']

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
    user = UserBriefSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ['id', 'user', 'content', 'like_count', 'created_at']


class CommentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = ['target_type', 'target_id', 'parent_id', 'content']


class BookGroupSerializer(serializers.ModelSerializer):
    creator = UserBriefSerializer(read_only=True)
    book_title = serializers.SerializerMethodField()
    is_member = serializers.SerializerMethodField()

    class Meta:
        model = BookGroup
        fields = ['id', 'name', 'description', 'creator', 'book_id', 'book_title',
                  'member_count', 'is_member', 'created_at']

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
    user = UserBriefSerializer(read_only=True)

    class Meta:
        model = GroupMember
        fields = ['id', 'user', 'role', 'joined_at']


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ['id', 'target_type', 'target_id', 'reason', 'description',
                  'status', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']
