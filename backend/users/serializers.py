from rest_framework import serializers
from .models import CustomUser, UserAchievement, InviteCode, UserActivity
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'password', 'bio', 'profile_picture', 
            'total_contributions', 'trust_score', 'experience_points', 
            'current_level', 'is_enterprise_verified', 'enterprise_company'
        ]
        read_only_fields = ['id', 'total_contributions', 'trust_score', 'experience_points', 'current_level']
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def validate_password(self, value):
        try:
            validate_password(value)
        except ValidationError as e:
            raise serializers.ValidationError(str(e))
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = CustomUser(**validated_data)
        user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        if 'password' in validated_data:
            password = validated_data.pop('password')
            instance.set_password(password)
        return super().update(instance, validated_data)

class UserAchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserAchievement
        fields = '__all__'

class InviteCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = InviteCode
        fields = '__all__'

class UserProfileSerializer(serializers.ModelSerializer):
    achievements = UserAchievementSerializer(many=True, read_only=True)
    
    class Meta:
        model = CustomUser
        fields = [
            'id', 'username', 'email', 'bio', 'profile_picture', 
            'total_contributions', 'trust_score', 'experience_points', 
            'current_level', 'is_enterprise_verified', 'enterprise_company',
            'achievements'
        ]

class UserActivitySerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = UserActivity
        fields = ['id', 'user', 'activity_type', 'description', 'metadata', 'created_at']
        read_only_fields = ['id', 'created_at']
