from .models import Notification, User


def create_notification(user_id, notification_type, title, content, target_type='', target_id=None):
    Notification.objects.create(
        user_id=user_id,
        type=notification_type,
        title=title,
        content=content,
        target_type=target_type,
        target_id=target_id
    )


def notify_like(user_id, liker_name, target_type, target_id, target_title):
    content = f'{liker_name} 赞了你的{target_type}《{target_title}》'
    create_notification(
        user_id=user_id,
        notification_type='like',
        title='收到新的点赞',
        content=content,
        target_type=target_type,
        target_id=target_id
    )


def notify_comment(user_id, commenter_name, target_type, target_id, comment_content):
    content = f'{commenter_name} 评论了你的{target_type}: {comment_content[:50]}'
    create_notification(
        user_id=user_id,
        notification_type='comment',
        title='收到新的评论',
        content=content,
        target_type=target_type,
        target_id=target_id
    )


def notify_follow(user_id, follower_name):
    content = f'{follower_name} 关注了你'
    create_notification(
        user_id=user_id,
        notification_type='follow',
        title='有新的关注者',
        content=content,
        target_type='user'
    )


def notify_report_status(user_id, report_type, status, remark=''):
    status_text = {
        'pending': '处理中',
        'processed': '已处理',
        'ignored': '已忽略'
    }.get(status, status)
    
    content = f'您举报的{report_type}已{status_text}'
    if remark:
        content += f'，处理意见: {remark}'
    
    create_notification(
        user_id=user_id,
        notification_type='report',
        title='举报处理通知',
        content=content,
        target_type='report'
    )


def notify_content_audit(user_id, content_type, status, reason=''):
    status_text = '已通过' if status == 'approved' else '未通过'
    content = f'您发布的{content_type}{status_text}'
    if reason:
        content += f'，原因: {reason}'
    
    create_notification(
        user_id=user_id,
        notification_type='content_audit',
        title='内容审核通知',
        content=content,
        target_type=content_type
    )


def notify_system(user_id, title, content):
    create_notification(
        user_id=user_id,
        notification_type='system',
        title=title,
        content=content
    )


def notify_activity(user_id, title, content, activity_id=None):
    create_notification(
        user_id=user_id,
        notification_type='activity',
        title=title,
        content=content,
        target_type='activity',
        target_id=activity_id
    )
