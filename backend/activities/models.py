from django.db import models
from users.models import User


class Activity(models.Model):
    TYPE_CHOICES = [('checkin', '打卡'), ('coread', '共读'), ('signin', '签到')]
    STATUS_CHOICES = [('active', '进行中'), ('ended', '已结束'), ('cancelled', '已取消')]

    title       = models.CharField('活动标题', max_length=100)
    description = models.TextField('活动描述', blank=True, default='')
    type        = models.CharField('活动类型', max_length=10, choices=TYPE_CHOICES)
    creator     = models.ForeignKey(User, on_delete=models.CASCADE, db_column='creator_id', related_name='activities')
    start_time  = models.DateTimeField('开始时间')
    end_time    = models.DateTimeField('结束时间')
    status      = models.CharField('状态', max_length=10, choices=STATUS_CHOICES, default='active')
    created_at  = models.DateTimeField('创建时间', auto_now_add=True)

    class Meta:
        db_table = 'activity'
        ordering = ['-created_at']
        verbose_name = '活动'

    def __str__(self):
        return self.title


class ActivityRecord(models.Model):
    activity    = models.ForeignKey(Activity, on_delete=models.CASCADE, db_column='activity_id', related_name='records')
    user        = models.ForeignKey(User, on_delete=models.CASCADE, db_column='user_id', related_name='activity_records')
    is_finished = models.BooleanField('是否完成', default=False)
    checkin_days = models.IntegerField('打卡天数', default=0)
    joined_at   = models.DateTimeField('参与时间', auto_now_add=True)
    finished_at = models.DateTimeField('完成时间', null=True, blank=True)

    class Meta:
        db_table = 'activity_record'
        unique_together = ('activity', 'user')
        verbose_name = '活动参与记录'
