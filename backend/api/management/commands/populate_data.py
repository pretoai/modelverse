from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models.leaderboard import ContributorStats, ModelEngagement
from django.utils import timezone
import random

User = get_user_model()

class Command(BaseCommand):
    help = 'Populates the database with sample data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Creating sample data...')
        
        # Create sample users if they don't exist
        users_data = [
            {
                'email': 'john.doe@example.com',
                'username': 'johndoe',
                'first_name': 'John',
                'last_name': 'Doe',
                'password': 'testpass123'
            },
            {
                'email': 'jane.smith@example.com',
                'username': 'janesmith',
                'first_name': 'Jane',
                'last_name': 'Smith',
                'password': 'testpass123'
            },
            {
                'email': 'mike.wilson@example.com',
                'username': 'mikewilson',
                'first_name': 'Mike',
                'last_name': 'Wilson',
                'password': 'testpass123'
            }
        ]

        created_users = []
        for user_data in users_data:
            user, created = User.objects.get_or_create(
                email=user_data['email'],
                defaults={
                    'username': user_data['username'],
                    'first_name': user_data['first_name'],
                    'last_name': user_data['last_name']
                }
            )
            if created:
                user.set_password(user_data['password'])
                user.save()
            created_users.append(user)
            self.stdout.write(f'{"Created" if created else "Found"} user: {user.email}')

        # Create contributor stats
        for user in created_users:
            stats, created = ContributorStats.objects.get_or_create(
                user=user,
                defaults={
                    'total_contributions': random.randint(5, 50),
                    'total_upvotes': random.randint(10, 100),
                    'reputation_score': round(random.uniform(1.0, 5.0), 2)
                }
            )
            self.stdout.write(f'{"Created" if created else "Updated"} contributor stats for: {user.email}')

        # Sample model names
        model_names = [
            'GPT-4 Turbo',
            'BERT Base',
            'RoBERTa Large',
            'T5 Small',
            'DALL-E 3',
            'Stable Diffusion XL',
            'Llama 2',
            'Claude 2',
            'Mistral 7B',
            'Falcon 40B'
        ]

        # Create model engagements
        for user in created_users:
            for model_name in random.sample(model_names, random.randint(3, 6)):
                engagement, created = ModelEngagement.objects.get_or_create(
                    user=user,
                    model_name=model_name,
                    defaults={
                        'upvotes': random.randint(0, 50),
                        'comment_count': random.randint(0, 20),
                        'engagement_score': round(random.uniform(0.0, 10.0), 2)
                    }
                )
                self.stdout.write(f'{"Created" if created else "Updated"} model engagement: {user.email} - {model_name}')

        self.stdout.write(self.style.SUCCESS('Successfully populated the database with sample data'))
