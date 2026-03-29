from django.db import models
from users.models import User


class Note(models.Model):
    TYPE_CHOICES = [('note', '读书笔记'), ('review', '书评'), ('post', '求书帖')]
    STATUS_CHOICES = [('normal', '正常'), ('hidden', '隐藏'), ('deleted', '已删除')]

    user          = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='notes')
    book_id       = models.IntegerField('书籍ID', null=True, blank=True)
    content       = models.TextField('内容')
    type          = models.CharField('类型', max_length=10, choices=TYPE_CHOICES, default='note')
    like_count    = models.IntegerField('点赞数', default=0)
    comment_count = models.IntegerField('评论数', default=0)
    status        = models.CharField('状态', max_length=10, choices=STATUS_CHOICES, default='normal')
    created_at    = models.DateTimeField('发布时间', auto_now_add=True)

    class Meta:
        db_table = 'note'
        ordering = ['-created_at']
        verbose_name = '读书笔记'


class Comment(models.Model):
    TARGET_CHOICES = [('note', '笔记'), ('book', '书籍'), ('chapter', '章节')]
    STATUS_CHOICES = [('normal', '正常'), ('hidden', '隐藏'), ('deleted', '已删除')]

    user        = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='comments')
    target_type = models.CharField('目标类型', max_length=10, choices=TARGET_CHOICES)
    target_id   = models.IntegerField('目标ID')
    parent_id   = models.IntegerField('父评论ID', null=True, blank=True)
    content     = models.TextField('内容')
    like_count  = models.IntegerField('点赞数', default=0)
    status      = models.CharField('状态', max_length=10, choices=STATUS_CHOICES, default='normal')
    created_at  = models.DateTimeField('评论时间', auto_now_add=True)

    class Meta:
        db_table = 'comment'
        ordering = ['-created_at']
        verbose_name = '评论'


class LikeRecord(models.Model):
    TARGET_CHOICES = [('note', '笔记'), ('comment', '评论')]

    user        = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='likes')
    target_type = models.CharField('目标类型', max_length=10, choices=TARGET_CHOICES)
    target_id   = models.IntegerField('目标ID')
    created_at  = models.DateTimeField('点赞时间', auto_now_add=True)

    class Meta:
        db_table = 'like_record'
        unique_together = ('user', 'target_type', 'target_id')
        verbose_name = '点赞记录'


class BookGroup(models.Model):
    name         = models.CharField('小组名称', max_length=50)
    description  = models.TextField('简介', blank=True, default='')
    creator      = models.ForeignKey(User, on_delete=models.CASCADE, db_column='creator_id', related_name='created_groups')
    book_id      = models.IntegerField('共读书籍ID', null=True, blank=True)
    member_count = models.IntegerField('成员数量', default=1)
    created_at   = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at   = models.DateTimeField('更新时间', auto_now=True)

    class Meta:
        db_table = 'book_group'
        verbose_name = '读书小组'


class GroupMember(models.Model):
    ROLE_CHOICES = [('owner', '组长'), ('member', '成员')]

    group     = models.ForeignKey(BookGroup, on_delete=models.CASCADE, db_column='group_id', related_name='members')
    user      = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='group_memberships')
    role      = models.CharField('角色', max_length=10, choices=ROLE_CHOICES, default='member')
    joined_at = models.DateTimeField('加入时间', auto_now_add=True)

    class Meta:
        db_table = 'group_member'
        unique_together = ('group', 'user')
        verbose_name = '小组成员'


class Report(models.Model):
    TARGET_CHOICES = [('user', '用户'), ('book', '书籍'), ('note', '笔记'), ('comment', '评论')]
    STATUS_CHOICES = [('pending', '待处理'), ('processed', '已处理'), ('ignored', '已忽略')]

    reporter   = models.ForeignKey(User, on_delete=models.CASCADE, db_column='reporter_id', related_name='reports')
    target_type = models.CharField('目标类型', max_length=10, choices=TARGET_CHOICES)
    target_id   = models.IntegerField('目标ID')
    reason      = models.CharField('举报原因', max_length=100)
    description = models.TextField('详细描述', blank=True, default='')
    status      = models.CharField('处理状态', max_length=10, choices=STATUS_CHOICES, default='pending')
    handler_id  = models.IntegerField('处理管理员ID', null=True, blank=True)
    created_at  = models.DateTimeField('举报时间', auto_now_add=True)
    handled_at  = models.DateTimeField('处理时间', null=True, blank=True)

    class Meta:
        db_table = 'report'
        verbose_name = '举报'


class SensitiveWord(models.Model):
    word       = models.CharField('敏感词', max_length=50, unique=True)
    created_at = models.DateTimeField('添加时间', auto_now_add=True)

    class Meta:
        db_table = 'sensitive_word'
        verbose_name = '敏感词'
