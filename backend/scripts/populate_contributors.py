import os
import sys
import django
from datetime import timedelta
from django.utils import timezone
import random
from django.db import transaction
import uuid

# Set up Django environment
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from users.models import CustomUser
from aimodels.models import AIModel, ModelPerformanceMetric
from api.models import ModelVerificationRequest, VerificationStatus
from community.models import ModelRating, Discussion

def create_test_users():
    # Create admin users
    admin_users = []
    for i in range(2):
        username = f"admin{i+1}"
        user, created = CustomUser.objects.get_or_create(
            username=username,
            defaults={
                'email': f"{username}@example.com",
                'is_staff': True,
                'is_superuser': True
            }
        )
        if created:
            user.set_password('admin123')
            user.save()
        admin_users.append(user)

    # Create regular users
    regular_users = []
    for i in range(20):
        username = f"contributor{i+1}"
        user, created = CustomUser.objects.get_or_create(
            username=username,
            defaults={
                'email': f"{username}@example.com",
                'first_name': f"Contributor {i+1}",
                'last_name': f"User"
            }
        )
        if created:
            user.set_password('user123')
            user.save()
        regular_users.append(user)

    return admin_users, regular_users

def create_models(users):
    model_types = [choice[0] for choice in AIModel.MODEL_TYPE_CHOICES]
    frameworks = [choice[0] for choice in AIModel.FRAMEWORK_CHOICES]
    
    models = []
    for user in users:
        # Each user creates 2-5 models
        num_models = random.randint(2, 5)
        for i in range(num_models):
            model_type = random.choice(model_types)
            model = AIModel.objects.create(
                id=uuid.uuid4(),
                name=f"{user.username}'s {model_type} Model {i+1}",
                description=f"An innovative model for {model_type} tasks",
                creator=user,
                model_type=model_type,
                framework=random.choice(frameworks),
                tags=['demo', model_type.lower(), 'sample'],
                created_at=timezone.now() - timedelta(days=random.randint(1, 365)),
                updated_at=timezone.now() - timedelta(days=random.randint(1, 30))
            )
            
            # Create performance metrics
            metrics = {
                'accuracy': round(random.uniform(0.85, 0.99), 3),
                'f1_score': round(random.uniform(0.80, 0.95), 3),
                'latency': round(random.uniform(10, 100), 2)
            }
            
            for metric_name, value in metrics.items():
                ModelPerformanceMetric.objects.create(
                    model=model,
                    metric_name=metric_name,
                    metric_value=value,
                    dataset_name='test_dataset',
                    details={'environment': 'test'}
                )
            
            models.append(model)
    
    return models

def create_model_ratings(users, models):
    for model in models:
        # Each model gets 3-10 ratings
        num_ratings = random.randint(3, 10)
        potential_raters = [u for u in users if u != model.creator]
        selected_raters = random.sample(potential_raters, min(num_ratings, len(potential_raters)))
        
        for rater in selected_raters:
            ModelRating.objects.create(
                model=model,
                user=rater,
                rating=random.randint(3, 5),  # Slightly biased towards positive ratings
                review=random.choice([
                    "Great model, works as expected!",
                    "Impressive performance on my test cases.",
                    "Well documented and easy to use.",
                    "Good implementation, but could use more examples.",
                    "Solid model with consistent results."
                ])
            )

def create_model_verifications(admin_users, models):
    for model in models:
        # 70% chance of having a verification request
        if random.random() < 0.7:
            status = random.choices(
                [VerificationStatus.PENDING, VerificationStatus.APPROVED, VerificationStatus.REJECTED],
                weights=[0.2, 0.6, 0.2]
            )[0]
            
            verification = ModelVerificationRequest.objects.create(
                model=model,
                user=model.creator,
                status=status,
                submission_date=model.created_at + timedelta(days=random.randint(1, 30))
            )
            
            if status != VerificationStatus.PENDING:
                verification.verifier = random.choice(admin_users)
                verification.verification_date = verification.submission_date + timedelta(days=random.randint(1, 14))
                
                if status == VerificationStatus.REJECTED:
                    verification.rejection_reason = random.choice([
                        "Documentation needs improvement",
                        "Performance metrics not reproducible",
                        "Security vulnerabilities found",
                        "Code quality issues need to be addressed"
                    ])
                else:
                    verification.verification_notes = random.choice([
                        "Excellent implementation and documentation",
                        "All tests passed successfully",
                        "Meets all verification criteria",
                        "High-quality code and reproducible results"
                    ])
                    
                verification.save()

def create_discussions(users, models):
    for model in models:
        # 50% chance of having discussions
        if random.random() < 0.5:
            num_discussions = random.randint(1, 3)
            for _ in range(num_discussions):
                author = random.choice([u for u in users if u != model.creator])
                Discussion.objects.create(
                    id=uuid.uuid4(),
                    title=f"Discussion about {model.name}",
                    content=random.choice([
                        "How does this model handle edge cases?",
                        "Great results on my use case!",
                        "Can we improve the inference speed?",
                        "Suggestions for handling missing data"
                    ]),
                    author=author,
                    model=model,
                    status='open',
                    category=random.choice([choice[0] for choice in Discussion.CATEGORY_CHOICES])
                )

@transaction.atomic
def main():
    print("Creating users...")
    admin_users, regular_users = create_test_users()
    all_users = admin_users + regular_users
    
    print("Creating models...")
    models = create_models(regular_users)
    
    print("Creating model ratings...")
    create_model_ratings(all_users, models)
    
    print("Creating model verifications...")
    create_model_verifications(admin_users, models)
    
    print("Creating discussions...")
    create_discussions(all_users, models)
    
    print("\nPopulation Summary:")
    print(f"- Created {len(admin_users)} admin users")
    print(f"- Created {len(regular_users)} regular users")
    print(f"- Created {len(models)} models")
    print(f"- Created {ModelRating.objects.count()} model ratings")
    print(f"- Created {ModelVerificationRequest.objects.count()} verification requests")
    print(f"- Created {Discussion.objects.count()} discussions")

if __name__ == '__main__':
    print("Starting data population...")
    main()
    print("Done!")
