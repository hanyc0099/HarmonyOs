from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.utils import timezone
from .models import Activity, ActivityRecord
from .serializers import ActivitySerializer, ActivityRecordSerializer
from users.models import User
from users.notifications import notify_activity


class ActivityListView(APIView):
    """活动列表"""
    permission_classes = [AllowAny]

    def get(self, request):
        activity_type = request.query_params.get('type')

        activities = Activity.objects.filter(status='active')

        if activity_type:
            activities = activities.filter(type=activity_type)

        activities = activities.order_by('-created_at')

        serializer = ActivitySerializer(activities, many=True, context={'request': request})
        return Response({
            'code': 200,
            'data': serializer.data
        })

    def post(self, request):
        """创建活动（管理员）"""
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        title = request.data.get('title')
        description = request.data.get('description', '')
        activity_type = request.data.get('type', 'checkin')
        start_time = request.data.get('start_time')
        end_time = request.data.get('end_time')

        if not title or not start_time or not end_time:
            return Response({
                'code': 400,
                'message': '参数不完整'
            }, status=status.HTTP_400_BAD_REQUEST)

        activity = Activity.objects.create(
            title=title,
            description=description,
            type=activity_type,
            creator=request.user,
            start_time=start_time,
            end_time=end_time
        )

        # 给所有用户和作者发送通知
        users = User.objects.filter(status='normal')
        for user in users:
            notify_activity(
                user_id=user.id,
                title='新活动通知',
                content=f'新活动「{title}」已发布，快来参加吧！',
                activity_id=activity.id
            )

        return Response({
            'code': 200,
            'message': '活动创建成功',
            'data': ActivitySerializer(activity, context={'request': request}).data
        })


class ActivityDetailView(APIView):
    """活动详情"""
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            activity = Activity.objects.get(pk=pk)
            serializer = ActivitySerializer(activity, context={'request': request})
            return Response({
                'code': 200,
                'data': serializer.data
            })
        except Activity.DoesNotExist:
            return Response({
                'code': 404,
                'message': '活动不存在'
            }, status=status.HTTP_404_NOT_FOUND)

    def put(self, request, pk):
        """更新活动（管理员）"""
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            activity = Activity.objects.get(pk=pk)
        except Activity.DoesNotExist:
            return Response({
                'code': 404,
                'message': '活动不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        title = request.data.get('title', activity.title)
        description = request.data.get('description', activity.description)
        start_time = request.data.get('start_time', activity.start_time)
        end_time = request.data.get('end_time', activity.end_time)

        activity.title = title
        activity.description = description
        activity.start_time = start_time
        activity.end_time = end_time
        activity.save()

        return Response({
            'code': 200,
            'message': '活动更新成功',
            'data': ActivitySerializer(activity, context={'request': request}).data
        })

    def delete(self, request, pk):
        """删除活动（管理员）"""
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            activity = Activity.objects.get(pk=pk)
            activity.status = 'cancelled'
            activity.save()
            return Response({
                'code': 200,
                'message': '活动已取消'
            })
        except Activity.DoesNotExist:
            return Response({
                'code': 404,
                'message': '活动不存在'
            }, status=status.HTTP_404_NOT_FOUND)


class ActivityJoinView(APIView):
    """参加活动"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            activity = Activity.objects.get(pk=pk)
        except Activity.DoesNotExist:
            return Response({
                'code': 404,
                'message': '活动不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        if activity.status != 'active':
            return Response({
                'code': 400,
                'message': '活动已结束或已取消'
            }, status=status.HTTP_400_BAD_REQUEST)

        record, created = ActivityRecord.objects.get_or_create(
            activity=activity,
            user=request.user
        )

        if not created:
            return Response({
                'code': 200,
                'message': '您已参加该活动'
            })

        return Response({
            'code': 200,
            'message': '参加成功',
            'data': ActivityRecordSerializer(record).data
        })


class ActivityCheckinView(APIView):
    """活动打卡"""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        try:
            activity = Activity.objects.get(pk=pk)
        except Activity.DoesNotExist:
            return Response({
                'code': 404,
                'message': '活动不存在'
            }, status=status.HTTP_404_NOT_FOUND)

        try:
            record = ActivityRecord.objects.get(activity=activity, user=request.user)
        except ActivityRecord.DoesNotExist:
            return Response({
                'code': 400,
                'message': '请先参加活动'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 增加打卡天数
        record.checkin_days += 1

        # 检查是否完成活动（简化处理：打卡3天即完成）
        if record.checkin_days >= 3 and not record.is_finished:
            record.is_finished = True
            record.finished_at = timezone.now()

        record.save()

        return Response({
            'code': 200,
            'message': '打卡成功',
            'data': {
                'checkin_days': record.checkin_days,
                'is_finished': record.is_finished
            }
        })


class MyActivityView(APIView):
    """我的活动"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        records = ActivityRecord.objects.filter(user=request.user).select_related('activity')
        serializer = ActivityRecordSerializer(records, many=True)
        return Response({
            'code': 200,
            'data': serializer.data
        })
