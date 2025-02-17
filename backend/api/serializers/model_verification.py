from rest_framework import serializers
from django.core.validators import URLValidator
from ..models import ModelVerificationRequest

class VerificationRequestCreateSerializer(serializers.ModelSerializer):
    website = serializers.URLField()
    model_link = serializers.URLField()
    justification = serializers.CharField(min_length=100)

    class Meta:
        model = ModelVerificationRequest
        fields = ['company_name', 'website', 'model_link', 'justification']

    def validate_company_name(self, value):
        if len(value) < 1 or len(value) > 255:
            raise serializers.ValidationError("Company name must be between 1 and 255 characters")
        return value

class VerificationRequestResponseSerializer(serializers.ModelSerializer):
    class Meta:
        model = ModelVerificationRequest
        fields = [
            'id', 'model', 'user',
            'status', 'submission_date', 'verification_date',
            'verification_notes', 'rejection_reason', 'verifier'
        ]
        read_only_fields = fields

class VerifiedModelResponseSerializer(serializers.ModelSerializer):
    companyName = serializers.SerializerMethodField()
    modelName = serializers.SerializerMethodField()
    modelLink = serializers.SerializerMethodField()
    website = serializers.SerializerMethodField()
    verificationDate = serializers.DateTimeField(source='verification_date')
    capabilities = serializers.SerializerMethodField()

    class Meta:
        model = ModelVerificationRequest
        fields = ['id', 'companyName', 'modelName', 'modelLink', 'website', 'verificationDate', 'capabilities']
        read_only_fields = fields

    def get_companyName(self, obj):
        return obj.model.creator.enterprise_company or "Unknown Company"

    def get_modelName(self, obj):
        return obj.model.name

    def get_modelLink(self, obj):
        return obj.model.repository_url

    def get_website(self, obj):
        if obj.model.creator.is_enterprise_verified:
            return obj.model.paper_url or obj.model.repository_url
        return None

    def get_capabilities(self, obj):
        capabilities = []
        if obj.model.model_type:
            capabilities.append(obj.model.model_type)
        if obj.model.framework:
            capabilities.append(obj.model.framework)
        if obj.model.license_type:
            capabilities.append(obj.model.license_type)
        return capabilities
