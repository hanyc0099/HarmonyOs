from django.contrib.auth.models import AbstractBaseUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    def create_user(self, phone, password=None, **extra_fields):
        if not phone:
            raise ValueError('手机号不能为空')
        user = self.model(phone=phone, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone, password=None, **extra_fields):
        extra_fields.setdefault('role', 'admin')
        extra_fields.setdefault('is_staff', True)
        return self.create_user(phone, password, **extra_fields)


class User(AbstractBaseUser):
    ROLE_CHOICES = [('user', '用户'), ('admin', '管理员'), ('author', '作家')]
    STATUS_CHOICES = [('normal', '正常'), ('warned', '已警告'), ('muted', '已禁言'), ('banned', '已封禁')]

    phone      = models.CharField('手机号', max_length=20, unique=True)
    nickname   = models.CharField('昵称', max_length=50, blank=True, default='')
    avatar     = models.CharField('头像URL', max_length=255, blank=True, default='')
    role       = models.CharField('角色', max_length=10, choices=ROLE_CHOICES, default='user')
    status     = models.CharField('账号状态', max_length=10, choices=STATUS_CHOICES, default='normal')
    is_private = models.BooleanField('隐私模式', default=False)
    is_staff   = models.BooleanField('是否员工', default=False)
    is_active  = models.BooleanField('是否激活', default=True)
    created_at = models.DateTimeField('注册时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'phone'
    REQUIRED_FIELDS = []

    class Meta:
        db_table = 'user'
        verbose_name = '用户'

    def __str__(self):
        return f'{self.nickname or self.phone} ({self.role})'

    @property
    def is_superuser(self):
        return self.role == 'admin'

    def has_perm(self, perm, obj=None):
        return self.role == 'admin'

    def has_module_perms(self, app_label):
        return self.role == 'admin'


class AuthorApply(models.Model):
    STATUS_CHOICES = [('pending', '待审核'), ('approved', '已通过'), ('rejected', '已拒绝')]

    user        = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='author_applies')
    intro       = models.TextField('创作简介', blank=True, default='')
    status      = models.CharField('审核状态', max_length=10, choices=STATUS_CHOICES, default='pending')
    remark      = models.TextField('审核备注', blank=True, default='')
    reviewed_by = models.IntegerField('审核管理员ID', null=True, blank=True)
    created_at  = models.DateTimeField('申请时间', auto_now_add=True)
    reviewed_at = models.DateTimeField('审核时间', null=True, blank=True)

    class Meta:
        db_table = 'author_apply'
        verbose_name = '作家认证申请'


class Follow(models.Model):
    follower   = models.ForeignKey(User, on_delete=models.CASCADE, db_column='follower_id', related_name='following')
    followee   = models.ForeignKey(User, on_delete=models.CASCADE, db_column='followee_id', related_name='followers')
    created_at = models.DateTimeField('关注时间', auto_now_add=True)

    class Meta:
        db_table = 'follow'
        unique_together = ('follower', 'followee')
        verbose_name = '关注关系'


class Message(models.Model):
    TYPE_CHOICES = [('text', '文字'), ('image', '图片')]

    sender     = models.ForeignKey(User, on_delete=models.CASCADE, db_column='sender_id', related_name='sent_messages')
    receiver   = models.ForeignKey(User, on_delete=models.CASCADE, db_column='receiver_id', related_name='received_messages')
    content    = models.TextField('消息内容')
    msg_type   = models.CharField('消息类型', max_length=10, choices=TYPE_CHOICES, default='text')
    is_read    = models.BooleanField('是否已读', default=False)
    created_at = models.DateTimeField('发送时间', auto_now_add=True)

    class Meta:
        db_table = 'message'
        verbose_name = '私信'


class Notification(models.Model):
    TYPE_CHOICES = [
        ('system', '系统'), 
        ('activity', '活动'), 
        ('like', '点赞'), 
        ('comment', '评论'), 
        ('follow', '关注'),
        ('report', '举报处理'),
        ('content_audit', '内容审核')
    ]

    user        = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='notifications')
    type        = models.CharField('通知类型', max_length=15, choices=TYPE_CHOICES)
    title       = models.CharField('标题', max_length=100)
    content     = models.TextField('内容')
    target_type = models.CharField('目标类型', max_length=20, blank=True, default='')
    target_id   = models.IntegerField('目标ID', null=True, blank=True)
    is_read     = models.BooleanField('是否已读', default=False)
    created_at  = models.DateTimeField('发送时间', auto_now_add=True)

    class Meta:
        db_table = 'notification'
        verbose_name = '通知'
        ordering = ['-created_at']
