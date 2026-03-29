from django.db import models
from users.models import User


class Book(models.Model):
    STATUS_CHOICES = [('pending', '待审核'), ('published', '已上架'), ('offline', '已下架'), ('rejected', '已拒绝')]

    title         = models.CharField('书名', max_length=100)
    author        = models.ForeignKey(User, on_delete=models.CASCADE, db_column='author_id', related_name='books')
    cover         = models.CharField('封面URL', max_length=255, blank=True, default='')
    description   = models.TextField('简介', blank=True, default='')
    category      = models.CharField('分类', max_length=20, blank=True, default='')
    status        = models.CharField('状态', max_length=10, choices=STATUS_CHOICES, default='pending')
    is_serial     = models.BooleanField('是否连载', default=True)
    word_count    = models.IntegerField('总字数', default=0)
    read_count    = models.IntegerField('阅读量', default=0)
    collect_count = models.IntegerField('收藏数', default=0)
    created_at    = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at    = models.DateTimeField('更新时间', auto_now=True)

    class Meta:
        db_table = 'book'
        verbose_name = '书籍'

    def __str__(self):
        return self.title


class Chapter(models.Model):
    STATUS_CHOICES = [('pending', '待审核'), ('published', '已发布'), ('offline', '已下架')]

    book       = models.ForeignKey(Book, on_delete=models.CASCADE, db_column='book_id', related_name='chapters')
    title      = models.CharField('章节标题', max_length=100)
    content    = models.TextField('正文')
    order_num  = models.IntegerField('章节序号', default=0)
    status     = models.CharField('状态', max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)

    class Meta:
        db_table = 'chapter'
        ordering = ['order_num']
        verbose_name = '章节'


class ReadProgress(models.Model):
    STATUS_CHOICES = [('want', '想读'), ('reading', '在读'), ('finished', '已读')]

    user         = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='read_progresses')
    book         = models.ForeignKey(Book, on_delete=models.CASCADE, db_column='book_id', related_name='read_progresses')
    chapter      = models.ForeignKey(Chapter, on_delete=models.SET_NULL, db_column='chapter_id', null=True, blank=True)
    progress     = models.FloatField('章节内进度', default=0.0)
    shelf_status = models.CharField('书架状态', max_length=10, choices=STATUS_CHOICES, default='reading')
    updated_at   = models.DateTimeField('更新时间', auto_now=True)

    class Meta:
        db_table = 'read_progress'
        unique_together = ('user', 'book')
        verbose_name = '阅读进度'


class Journal(models.Model):
    title           = models.CharField('期刊标题', max_length=100)
    cover           = models.CharField('封面URL', max_length=255, blank=True, default='')
    description     = models.TextField('简介', blank=True, default='')
    creator         = models.ForeignKey(User, on_delete=models.CASCADE, db_column='creator_id', related_name='journals')
    subscribe_count = models.IntegerField('订阅数', default=0)
    status          = models.CharField('状态', max_length=10, default='active')
    created_at      = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at      = models.DateTimeField('更新时间', auto_now=True)

    class Meta:
        db_table = 'journal'
        verbose_name = '期刊'


class JournalSubscribe(models.Model):
    user       = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='journal_subscribes')
    journal    = models.ForeignKey(Journal, on_delete=models.CASCADE, db_column='journal_id', related_name='subscribers')
    created_at = models.DateTimeField('订阅时间', auto_now_add=True)

    class Meta:
        db_table = 'journal_subscribe'
        unique_together = ('user', 'journal')
        verbose_name = '期刊订阅'
