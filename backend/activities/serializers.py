from rest_framework import serializers
from .models import Activity, ActivityRecord
from users.serializers import UserBriefSerializer


class ActivitySerializer(serializers.ModelSerializer):
    creator = UserBriefSerializer(read_only=True)
    is_joined = serializers.SerializerMethodField()
    is_finished = serializers.SerializerMethodField()

    class Meta:
        model = Activity
        fields = ['id', 'title', 'description', 'type', 'creator',
                  'start_time', 'end_time', 'status', 'is_joined', 'is_finished', 'created_at']

    def get_is_joined(self, obj):
        user = self.context.get('request').user if self.context.get('request') else None
        if user and user.is_authenticated:
            return ActivityRecord.objects.filter(activity=obj, user=user).exists()
        return False

    def get_is_finished(self, obj):
        user = self.context.get('request').user if self.context.get('request') else None
        if user and user.is_authenticated:
            record = ActivityRecord.objects.filter(activity=obj, user=user).first()
            return record.is_finished if record else False
        return False


class ActivityRecordSerializer(serializers.ModelSerializer):
    user = UserBriefSerializer(read_only=True)
    activity = ActivitySerializer(read_only=True)

    class Meta:
        model = ActivityRecord
        fields = ['id', 'activity', 'user', 'is_finished', 'checkin_days', 'joined_at', 'finished_at']
