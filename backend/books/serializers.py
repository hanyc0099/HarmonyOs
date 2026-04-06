from rest_framework import serializers
from .models import Book, Chapter, ReadProgress, Journal, JournalSubscribe
from users.serializers import UserBriefSerializer


class BookSerializer(serializers.ModelSerializer):
    author = UserBriefSerializer(read_only=True)
    author_name = serializers.CharField(source='author.nickname', read_only=True)

    class Meta:
        model = Book
        fields = ['id', 'title', 'author', 'author_name', 'cover', 'description', 'category',
                  'status', 'is_serial', 'word_count', 'read_count', 'collect_count', 'created_at']


class BookBriefSerializer(serializers.ModelSerializer):
    """简要书籍信息"""
    author_name = serializers.CharField(source='author.nickname', read_only=True)
    rating = serializers.SerializerMethodField()

    class Meta:
        model = Book
        fields = ['id', 'title', 'author_name', 'cover', 'category', 'read_count', 'word_count', 'description', 'rating']

    def get_rating(self, obj):
        return 8.0 + (obj.read_count % 20) / 10


class ChapterSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chapter
        fields = ['id', 'title', 'order_num', 'status', 'created_at']


class ChapterDetailSerializer(serializers.ModelSerializer):
    """章节详情"""
    class Meta:
        model = Chapter
        fields = ['id', 'book', 'title', 'content', 'order_num', 'created_at']


class ReadProgressSerializer(serializers.ModelSerializer):
    book = BookBriefSerializer(read_only=True)

    class Meta:
        model = ReadProgress
        fields = ['id', 'book', 'chapter', 'progress', 'shelf_status', 'updated_at']


class ShelfBookSerializer(serializers.ModelSerializer):
    """书架书籍"""
    book_id = serializers.IntegerField(source='book.id', read_only=True)
    title = serializers.CharField(source='book.title', read_only=True)
    author_name = serializers.SerializerMethodField()
    category = serializers.CharField(source='book.category', read_only=True)
    cover = serializers.CharField(source='book.cover', read_only=True)
    last_read = serializers.SerializerMethodField()
    chapter_id = serializers.IntegerField(source='chapter.id', read_only=True, allow_null=True)

    class Meta:
        model = ReadProgress
        fields = ['book_id', 'title', 'author_name', 'category', 'cover',
                  'progress', 'shelf_status', 'last_read', 'chapter_id']

    def get_author_name(self, obj):
        if obj.book and obj.book.author:
            return obj.book.author.nickname or obj.book.author.phone or '未知作者'
        return '未知作者'

    def get_last_read(self, obj):
        from datetime import datetime
        now = datetime.now()
        diff = now - obj.updated_at.replace(tzinfo=None)

        if diff.days == 0:
            if diff.seconds < 3600:
                return '刚刚'
            return f'{diff.seconds // 3600}小时前'
        elif diff.days == 1:
            return '昨天'
        elif diff.days < 7:
            return f'{diff.days}天前'
        elif diff.days < 30:
            return f'{diff.days // 7}周前'
        else:
            return obj.updated_at.strftime('%m-%d')


class JournalSerializer(serializers.ModelSerializer):
    creator = UserBriefSerializer(read_only=True)
    is_subscribed = serializers.SerializerMethodField()

    class Meta:
        model = Journal
        fields = ['id', 'title', 'cover', 'description', 'creator',
                  'subscribe_count', 'is_subscribed', 'created_at']

    def get_is_subscribed(self, obj):
        user = self.context.get('request').user if self.context.get('request') else None
        if user and user.is_authenticated:
            return JournalSubscribe.objects.filter(user=user, journal=obj).exists()
        return False


class JournalSubscribeSerializer(serializers.ModelSerializer):
    journal = JournalSerializer(read_only=True)

    class Meta:
        model = JournalSubscribe
        fields = ['id', 'journal', 'created_at']
