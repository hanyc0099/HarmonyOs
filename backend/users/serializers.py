from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User, AuthorApply, Follow, Message, Notification


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ['phone', 'password', 'nickname']

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserLoginSerializer(serializers.Serializer):
    phone    = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        # 直接使用 User 模型查询，因为自定义 User 使用 phone 作为 USERNAME_FIELD
        try:
            user = User.objects.get(phone=data['phone'])
            if not user.check_password(data['password']):
                raise serializers.ValidationError('手机号或密码错误')
        except User.DoesNotExist:
            raise serializers.ValidationError('手机号或密码错误')
        
        if user.status == 'banned':
            raise serializers.ValidationError('账号已被封禁')
        data['user'] = user
        return data


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'phone', 'nickname', 'avatar', 'role', 'status', 'is_private', 'created_at']
        read_only_fields = ['id', 'phone', 'role', 'status', 'created_at']


class UserBriefSerializer(serializers.ModelSerializer):
    """用于列表展示的简要信息"""
    avatar = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'nickname', 'avatar', 'role']

    def get_avatar(self, obj):
        if obj.avatar:
            return obj.avatar
        return None


class AuthorApplySerializer(serializers.ModelSerializer):
    class Meta:
        model = AuthorApply
        fields = ['id', 'intro', 'status', 'remark', 'created_at', 'reviewed_at']
        read_only_fields = ['id', 'status', 'remark', 'created_at', 'reviewed_at']


class FollowSerializer(serializers.ModelSerializer):
    followee = UserBriefSerializer(read_only=True)

    class Meta:
        model = Follow
        fields = ['id', 'followee', 'created_at']


class MessageSerializer(serializers.ModelSerializer):
    sender   = UserBriefSerializer(read_only=True)
    receiver = UserBriefSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ['id', 'sender', 'receiver', 'content', 'msg_type', 'is_read', 'created_at']
        read_only_fields = ['id', 'sender', 'is_read', 'created_at']


class NotificationSerializer(serializers.ModelSerializer):
    type_display = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = ['id', 'type', 'type_display', 'title', 'content', 'is_read', 'target_type', 'target_id', 'created_at']

    def get_type_display(self, obj):
        type_map = {
            'system': '系统通知',
            'activity': '活动通知',
            'like': '点赞通知',
            'comment': '评论通知',
            'follow': '关注通知',
            'report': '举报处理',
            'content_audit': '内容审核'
        }
        return type_map.get(obj.type, obj.type)
