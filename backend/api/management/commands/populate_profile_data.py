from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta
import random
from api.models.profile import Badge, UserBadge, Engagement, ContributorProfile

User = get_user_model()

class Command(BaseCommand):
    help = 'Populate badge and engagement data for testing'

    def create_badges(self):
        badges = [
            {
                'name': 'First Contribution',
                'description': 'Made your first contribution to the platform',
                'category': 'contribution',
                'criteria': {
                    'contributions_required': 1
                }
            },
            {
                'name': 'Model Master',
                'description': 'Successfully uploaded 5 AI models',
                'category': 'achievement',
                'criteria': {
                    'models_uploaded': 5
                }
            },
            {
                'name': 'Community Champion',
                'description': 'Received 100 upvotes on your contributions',
                'category': 'engagement',
                'criteria': {
                    'upvotes_received': 100
                }
            },
            {
                'name': 'Discussion Pro',
                'description': 'Started 10 meaningful discussions',
                'category': 'engagement',
                'criteria': {
                    'discussions_started': 10
                }
            },
            {
                'name': 'Helpful Reviewer',
                'description': 'Posted 20 helpful replies',
                'category': 'contribution',
                'criteria': {
                    'replies_posted': 20
                }
            }
        ]

        created_badges = []
        for badge_data in badges:
            badge, created = Badge.objects.get_or_create(
                name=badge_data['name'],
                defaults={
                    'description': badge_data['description'],
                    'category': badge_data['category'],
                    'criteria': badge_data['criteria']
                }
            )
            created_badges.append(badge)
            if created:
                self.stdout.write(f'Created badge: {badge.name}')

        return created_badges

    def create_user_badges(self, users, badges):
        for user in users:
            # Randomly assign 2-4 badges to each user
            num_badges = random.randint(2, 4)
            selected_badges = random.sample(badges, num_badges)
            
            for badge in selected_badges:
                user_badge, created = UserBadge.objects.get_or_create(
                    user=user,
                    badge=badge,
                    defaults={
                        'earned_at': timezone.now() - timedelta(days=random.randint(1, 30))
                    }
                )
                if created:
                    self.stdout.write(f'Assigned badge {badge.name} to {user.username}')

    def create_contributor_profiles(self, users):
        """Create contributor profiles for users"""
        self.stdout.write('Creating contributor profiles...')
        for user in users:
            profile, created = ContributorProfile.objects.get_or_create(
                user=user,
                defaults={
                    'display_name': user.username,
                    'bio': f'Bio for {user.username}',
                    'location': 'San Francisco, CA',
                    'enterprise_company': 'Tech Corp',
                    'github_url': f'https://github.com/{user.username}',
                    'linkedin_url': f'https://linkedin.com/in/{user.username}',
                    'twitter_url': f'https://twitter.com/{user.username}',
                    'website_url': f'https://{user.username}.dev'
                }
            )
            if created:
                self.stdout.write(f'Created profile for {user.username}')
            else:
                self.stdout.write(f'Profile already exists for {user.username}')

    def create_engagement_data(self, users):
        # Create 30 days of engagement data for each user
        end_date = timezone.now().date()
        start_date = end_date - timedelta(days=30)

        for user in users:
            current_date = start_date
            streak = random.randint(3, 7)  # Random streak between 3-7 days
            streak_start = random.randint(0, 23)  # Random start day for the streak

            while current_date <= end_date:
                # Higher activity during streak days
                is_streak_day = streak_start <= (end_date - current_date).days <= (streak_start + streak)
                
                if is_streak_day:
                    discussions = random.randint(1, 3)
                    replies = random.randint(2, 5)
                    upvotes_given = random.randint(5, 10)
                    upvotes_received = random.randint(3, 8)
                else:
                    # Lower or no activity on non-streak days
                    discussions = random.randint(0, 1)
                    replies = random.randint(0, 2)
                    upvotes_given = random.randint(0, 3)
                    upvotes_received = random.randint(0, 2)

                if discussions > 0 or replies > 0 or upvotes_given > 0:
                    engagement, created = Engagement.objects.get_or_create(
                        profile=user.profile,
                        date=current_date,
                        defaults={
                            'discussions_created': discussions,
                            'replies_posted': replies,
                            'upvotes_given': upvotes_given,
                            'upvotes_received': upvotes_received
                        }
                    )
                    if created:
                        self.stdout.write(f'Created engagement data for {user.username} on {current_date}')

                current_date += timedelta(days=1)

    def handle(self, *args, **options):
        self.stdout.write('Running profile data population...')

        # Create badges
        self.stdout.write('Creating badges...')
        badges = self.create_badges()

        # Get users
        self.stdout.write('Getting users...')
        users = User.objects.all()

        # Create contributor profiles
        self.create_contributor_profiles(users)

        # Assign badges to users
        self.stdout.write('Assigning badges to users...')
        self.create_user_badges(users, badges)

        # Create engagement data
        self.stdout.write('Creating engagement data...')
        self.create_engagement_data(users)

        self.stdout.write(self.style.SUCCESS('Successfully populated profile data'))
