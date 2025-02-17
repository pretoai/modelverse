import os
import sys
import django
from datetime import timedelta
from django.utils import timezone
import random

# Set up Django environment
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from api.models import ModelVerificationRequest, VerificationStatus
from users.models import CustomUser
from aimodels.models import AIModel

def create_verification_requests():
    # Get some users and models to work with
    users = list(CustomUser.objects.all()[:5])
    models = list(AIModel.objects.all()[:10])
    admin_users = list(CustomUser.objects.filter(is_staff=True)[:2])
    
    if not users or not models or not admin_users:
        print("Error: Need users, models, and admin users in the database first")
        return
        
    statuses = [status[0] for status in VerificationStatus.choices]
    
    # Create verification requests with different statuses
    for model in models:
        user = random.choice(users)
        status = random.choice(statuses)
        
        verification_request = ModelVerificationRequest.objects.create(
            model=model,
            user=user,
            status=status,
            submission_date=timezone.now() - timedelta(days=random.randint(1, 30))
        )
        
        # For approved/rejected statuses, add verifier and dates
        if status in [VerificationStatus.APPROVED, VerificationStatus.REJECTED]:
            verification_request.verifier = random.choice(admin_users)
            verification_request.verification_date = timezone.now() - timedelta(days=random.randint(0, 5))
            
            if status == VerificationStatus.REJECTED:
                verification_request.rejection_reason = random.choice([
                    "Model documentation is incomplete",
                    "Performance metrics not properly validated",
                    "Security concerns need to be addressed",
                    "Code quality does not meet standards"
                ])
            else:
                verification_request.verification_notes = random.choice([
                    "Excellent documentation and code quality",
                    "All tests passed successfully",
                    "Meets all verification criteria",
                    "Performance metrics validated"
                ])
                
            verification_request.save()
            
    print(f"Created {len(models)} verification requests")

if __name__ == '__main__':
    print("Creating model verification requests...")
    create_verification_requests()
    print("Done!")
