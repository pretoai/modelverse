from django.core.management.base import BaseCommand
from django.core.management import call_command
from django.utils import timezone
from django.contrib.auth.hashers import make_password
from users.models import CustomUser, UserActivity, UserAchievement, InviteCode
from aimodels.models import AIModel, ModelVersion, ModelPerformanceMetric, ModelUploadValidation
from community.models import Discussion, DiscussionComment, ModelRating, CommunityActivity, UserContributionProfile
from deployment.models import DeploymentConfiguration, DeploymentLog, ModelInferenceRequest
from monitoring.models import SystemLog, AuditTrail, PerformanceMetric
from playground.models import TestHistory
from api.models.leaderboard import Leaderboard
import random
from datetime import datetime, timedelta
import uuid

class Command(BaseCommand):
    help = 'Populate the database with all sample data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Starting complete database population...')
        
        # Run all population scripts
        self.stdout.write('Running model data population...')
        self._populate_models()
        
        self.stdout.write('Running profile data population...')
        call_command('populate_profile_data')
        
        self.stdout.write('Running general data population...')
        call_command('populate_data')
        
        self.stdout.write(self.style.SUCCESS('Successfully populated all data'))

    def _populate_models(self):
        # Create users
        users = self._create_users()
        
        # Create AI models
        models = self._create_ai_models(users)
        
        # Create community content
        self._create_community_content(users, models)
        
        # Create deployment data
        self._create_deployment_data(users, models)
        
        # Create monitoring data
        self._create_monitoring_data(users, models)
        
        # Create playground data
        self._create_playground_data(users, models)

    def _create_users(self):
        users = []
        usernames = ['john_doe', 'jane_smith', 'bob_wilson', 'alice_brown', 'sam_taylor']
        for i, username in enumerate(usernames):
            user, created = CustomUser.objects.get_or_create(
                username=username,
                defaults={
                    'email': f'{username}@example.com',
                    'password': make_password('password123'),
                    'first_name': f'First{i}',
                    'last_name': f'Last{i}',
                    'is_active': True
                }
            )
            users.append(user)
            if created:
                self.stdout.write(f'Created user: {username}')
            else:
                self.stdout.write(f'User {username} already exists')
        return users

    def _create_ai_models(self, users):
        models = []
        model_types = ['text-generation', 'image-generation', 'code-generation']
        frameworks = ['pytorch', 'tensorflow', 'jax']
        licenses = ['MIT', 'APACHE', 'GPL']
        
        for i in range(10):
            model = AIModel.objects.create(
                name=f'model-{i}',
                description=f'Description for model {i}',
                model_type=random.choice(model_types),
                framework=random.choice(frameworks),
                creator=random.choice(users),
                version='1.0.0',
                rating=random.uniform(3.0, 5.0),
                downloads=random.randint(0, 1000),
                license_type=random.choice(licenses),
                is_public=True,
                integration_type='DIRECT_UPLOAD',
                input_format={'type': 'text'},
                output_format={'type': 'text'},
                model_size=random.randint(1000000, 10000000),
                training_time=random.randint(60, 3600),
                accuracy=random.uniform(0.7, 0.99),
                tags=['sample', 'test']
            )
            models.append(model)

            # Create model versions
            ModelVersion.objects.create(
                model=model,
                version_number='1.0.0',
                changelog='Initial release',
                release_notes='First stable release',
                is_active=True,
                download_count=random.randint(0, 100),
                file_size=random.randint(1000000, 10000000),
                checksum='sample_checksum'
            )

            # Create performance metrics
            ModelPerformanceMetric.objects.create(
                model=model,
                metric_name='accuracy',
                metric_value=random.uniform(0.7, 0.99),
                dataset_name='test_dataset',
                details={'evaluation_method': 'cross_validation'}
            )

            # Create validation records
            ModelUploadValidation.objects.create(
                model=model,
                is_validated=True,
                validation_date=timezone.now(),
                validated_by=random.choice(users),
                validation_notes='Validated for testing',
                security_scan_status='passed',
                content_review_status='approved'
            )

        return models

    def _create_community_content(self, users, models):
        # Create discussions and comments
        for user in users:
            for _ in range(random.randint(1, 3)):
                discussion = Discussion.objects.create(
                    title=f'Discussion by {user.username}',
                    content=f'Content of discussion by {user.username}',
                    author=user,
                    model=random.choice(models),
                    status='open',
                    category='GENERAL'
                )

                # Add comments to discussion
                for commenter in random.sample(list(users), k=random.randint(1, 3)):
                    DiscussionComment.objects.create(
                        discussion=discussion,
                        content=f'Comment by {commenter.username}',
                        creator=commenter,
                        likes_count=random.randint(0, 5)
                    )

        # Create model ratings (ensuring uniqueness)
        for user in users:
            # Get models this user hasn't rated yet
            rated_models = set(ModelRating.objects.filter(user=user).values_list('model_id', flat=True))
            unrated_models = [m for m in models if m.id not in rated_models]
            
            # Rate some unrated models
            for model in random.sample(unrated_models, min(len(unrated_models), random.randint(1, 3))):
                ModelRating.objects.create(
                    user=user,
                    model=model,
                    rating=random.randint(1, 5),
                    review=f'Review by {user.username} for {model.name}'
                )

        # Create or update user contribution profiles
        for user in users:
            profile, created = UserContributionProfile.objects.get_or_create(
                user=user,
                defaults={
                    'total_discussions': Discussion.objects.filter(author=user).count(),
                    'total_comments': DiscussionComment.objects.filter(creator=user).count(),
                    'total_model_uploads': AIModel.objects.filter(creator=user).count(),
                    'total_model_ratings': ModelRating.objects.filter(user=user).count(),
                    'contribution_score': random.randint(50, 100),
                    'community_impact_score': random.randint(20, 80)
                }
            )
            if not created:
                profile.total_discussions = Discussion.objects.filter(author=user).count()
                profile.total_comments = DiscussionComment.objects.filter(creator=user).count()
                profile.total_model_uploads = AIModel.objects.filter(creator=user).count()
                profile.total_model_ratings = ModelRating.objects.filter(user=user).count()
                profile.contribution_score = random.randint(50, 100)
                profile.community_impact_score = random.randint(20, 80)
                profile.save()
                self.stdout.write(f'Updated contribution profile for {user.username}')
            else:
                self.stdout.write(f'Created contribution profile for {user.username}')

        # Create community activities
        activity_types = ['MODEL_UPLOAD', 'DISCUSSION_CREATE', 'COMMENT_CREATE', 'MODEL_RATE']
        for user in users:
            # Create model upload activities
            user_models = AIModel.objects.filter(creator=user)
            if user_models.exists():
                model = random.choice(list(user_models))
                CommunityActivity.objects.create(
                    user=user,
                    activity_type='MODEL_UPLOAD',
                    entity_id=model.id,
                    entity_type='MODEL',
                    metadata={'model_name': model.name}
                )

            # Create discussion activities
            discussions = Discussion.objects.filter(author=user)
            if discussions.exists():
                discussion = random.choice(discussions)
                CommunityActivity.objects.create(
                    user=user,
                    activity_type='DISCUSSION_CREATE',
                    entity_id=discussion.id,
                    entity_type='DISCUSSION',
                    metadata={'discussion_title': discussion.title}
                )

    def _create_deployment_data(self, users, models):
        deployment_types = ['LOCAL', 'CLOUD_AWS', 'CLOUD_GCP']
        instance_types = ['CPU', 'GPU']
        cloud_providers = ['AWS', 'GCP', 'AZURE']
        
        # Create deployment configurations
        for i, model in enumerate(models):
            config_name = f'deployment-model-{i}-{uuid.uuid4().hex[:8]}'
            config = DeploymentConfiguration.objects.create(
                name=config_name,
                model=model,
                user=random.choice(users),
                deployment_type=random.choice(deployment_types),
                cloud_provider=random.choice(cloud_providers),
                instance_type=random.choice(instance_types),
                description=f'Deployment configuration for {model.name}',
                config_params={
                    'batch_size': 32,
                    'timeout': 30,
                    'scaling_policy': 'auto'
                },
                status='PENDING',
                cpu_allocation=random.uniform(10, 80),
                memory_allocation_mb=random.randint(1024, 8192),
                gpu_count=random.randint(0, 2)
            )

            # Create deployment logs
            for _ in range(random.randint(2, 5)):
                DeploymentLog.objects.create(
                    deployment=config,
                    level='INFO',
                    message=f'Deployment log for {config.name}',
                    context={'step': 'initialization'}
                )

            # Create inference requests
            for _ in range(random.randint(3, 8)):
                request = ModelInferenceRequest.objects.create(
                    deployment=config,
                    user=random.choice(users),
                    input_data={'text': 'sample input'},
                    output_data={'text': 'sample output'},
                    status='COMPLETED',
                    processing_time_ms=random.randint(100, 2000),
                    tokens_consumed=random.randint(10, 100)
                )
                # Set completed_at for completed requests
                request.completed_at = timezone.now() - timedelta(minutes=random.randint(1, 60))
                request.save()

    def _create_monitoring_data(self, users, models):
        # Create system logs
        for _ in range(50):
            SystemLog.objects.create(
                level=random.choice(['INFO', 'WARNING', 'ERROR']),
                message=f'System log message',
                source=random.choice(['AUTHENTICATION', 'DEPLOYMENT', 'COMMUNITY', 'MODEL_UPLOAD', 'SYSTEM']),
                user=random.choice(users),
                details={'event': 'sample_event'}
            )

        # Create audit trails
        for _ in range(50):
            model = random.choice(models)
            AuditTrail.objects.create(
                user=random.choice(users),
                action_type=random.choice(['CREATE', 'UPDATE', 'DELETE', 'ACCESS']),
                resource_type='MODEL',
                resource_id=model.id,
                changes={'field': 'description', 'old_value': 'old', 'new_value': 'new'},
                ip_address='127.0.0.1'
            )

        # Create performance metrics
        for _ in range(50):
            model = random.choice(models)
            PerformanceMetric.objects.create(
                metric_type=random.choice(['CPU_USAGE', 'MEMORY_USAGE', 'MODEL_INFERENCE_TIME', 'API_RESPONSE_TIME']),
                value=random.uniform(0.1, 1.0),
                resource_type='MODEL',
                resource_id=model.id,
                additional_context={'endpoint': '/api/v1/models'}
            )

    def _create_playground_data(self, users, models):
        # Create test history
        for model in models:
            for user in random.sample(users, random.randint(1, len(users))):
                TestHistory.objects.create(
                    model=model,
                    user=user,
                    input_data={'prompt': 'Test input'},
                    output_data={'response': 'Test output'},
                    metrics={'latency': random.uniform(0.1, 2.0)},
                    status=random.choice(['SUCCESS', 'ERROR']),
                    error_message='' if random.random() > 0.2 else 'Sample error'
                )
