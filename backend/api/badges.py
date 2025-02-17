"""
Badge definitions and award criteria for the AI Discovery Platform.
Each badge has specific criteria that must be met to be awarded.
"""

from enum import Enum
from typing import Dict, Any

class BadgeLevel(Enum):
    BRONZE = 'bronze'
    SILVER = 'silver'
    GOLD = 'gold'
    PLATINUM = 'platinum'  # New elite level

class BadgeCategory(Enum):
    CONTRIBUTION = 'contribution'
    ENGAGEMENT = 'engagement'
    MODEL = 'model'
    STREAK = 'streak'
    SPECIAL = 'special'
    EXPERTISE = 'expertise'
    QUALITY = 'quality'
    IMPACT = 'impact'

# Badge definitions with their criteria and progress tracking
BADGES = {
    # Contribution Badges
    'first_discussion': {
        'name': 'First Discussion',
        'description': 'Started your first discussion',
        'icon': 'message',
        'level': BadgeLevel.BRONZE,
        'category': BadgeCategory.CONTRIBUTION,
        'criteria': {
            'discussions_count': 1
        }
    },
    'active_contributor': {
        'name': 'Active Contributor',
        'description': 'Created 50+ contributions',
        'icon': 'fire',
        'level': BadgeLevel.SILVER,
        'category': BadgeCategory.CONTRIBUTION,
        'criteria': {
            'total_contributions': 50
        },
        'progress_calc': lambda stats: min(100, (stats.get('total_contributions', 0) / 50) * 100)
    },
    'discussion_master': {
        'name': 'Discussion Master',
        'description': 'Created 100+ discussions',
        'icon': 'crown',
        'level': BadgeLevel.GOLD,
        'category': BadgeCategory.CONTRIBUTION,
        'criteria': {
            'discussions_count': 100
        },
        'progress_calc': lambda stats: min(100, (stats.get('discussions_count', 0) / 100) * 100)
    },

    # New Quality Badges
    'insightful_contributor': {
        'name': 'Insightful Contributor',
        'description': 'Received 10+ upvotes on a single reply',
        'icon': 'bulb',
        'level': BadgeLevel.BRONZE,
        'category': BadgeCategory.QUALITY,
        'criteria': {
            'max_reply_upvotes': 10
        },
        'progress_calc': lambda stats: min(100, (stats.get('max_reply_upvotes', 0) / 10) * 100)
    },
    'thought_leader': {
        'name': 'Thought Leader',
        'description': 'Received 50+ upvotes on 5 different replies',
        'icon': 'solution',
        'level': BadgeLevel.GOLD,
        'category': BadgeCategory.QUALITY,
        'criteria': {
            'high_quality_replies': 5
        },
        'progress_calc': lambda stats: min(100, (stats.get('high_quality_replies', 0) / 5) * 100)
    },

    # New Expertise Badges
    'ai_enthusiast': {
        'name': 'AI Enthusiast',
        'description': 'Contributed to 5 different AI model categories',
        'icon': 'experiment',
        'level': BadgeLevel.BRONZE,
        'category': BadgeCategory.EXPERTISE,
        'criteria': {
            'model_categories': 5
        },
        'progress_calc': lambda stats: min(100, (stats.get('model_categories', 0) / 5) * 100)
    },
    'domain_expert': {
        'name': 'Domain Expert',
        'description': 'Verified models in 3+ domains with 90%+ accuracy',
        'icon': 'safety-certificate',
        'level': BadgeLevel.GOLD,
        'category': BadgeCategory.EXPERTISE,
        'criteria': {
            'expert_domains': 3
        },
        'progress_calc': lambda stats: min(100, (stats.get('expert_domains', 0) / 3) * 100)
    },

    # New Impact Badges
    'community_catalyst': {
        'name': 'Community Catalyst',
        'description': 'Started 3 discussions with 20+ replies each',
        'icon': 'interaction',
        'level': BadgeLevel.SILVER,
        'category': BadgeCategory.IMPACT,
        'criteria': {
            'engaging_discussions': 3
        },
        'progress_calc': lambda stats: min(100, (stats.get('engaging_discussions', 0) / 3) * 100)
    },
    'trendsetter': {
        'name': 'Trendsetter',
        'description': 'First to submit a model in a new category',
        'icon': 'thunderbolt',
        'level': BadgeLevel.GOLD,
        'category': BadgeCategory.IMPACT,
        'criteria': {
            'first_in_category': True
        }
    },

    # Enhanced Streak Badges
    'consistent_contributor': {
        'name': 'Consistent Contributor',
        'description': 'Active for 7 consecutive days',
        'icon': 'calendar',
        'level': BadgeLevel.BRONZE,
        'category': BadgeCategory.STREAK,
        'criteria': {
            'daily_streak': 7
        },
        'progress_calc': lambda stats: min(100, (stats.get('daily_streak', 0) / 7) * 100)
    },
    'dedication': {
        'name': 'Dedication',
        'description': 'Active for 30 consecutive days',
        'icon': 'trophy',
        'level': BadgeLevel.SILVER,
        'category': BadgeCategory.STREAK,
        'criteria': {
            'daily_streak': 30
        },
        'progress_calc': lambda stats: min(100, (stats.get('daily_streak', 0) / 30) * 100)
    },
    'platform_veteran': {
        'name': 'Platform Veteran',
        'description': 'Active for 100 consecutive days',
        'icon': 'safety-certificate',
        'level': BadgeLevel.GOLD,
        'category': BadgeCategory.STREAK,
        'criteria': {
            'daily_streak': 100
        },
        'progress_calc': lambda stats: min(100, (stats.get('daily_streak', 0) / 100) * 100)
    },
    'platform_legend': {
        'name': 'Platform Legend',
        'description': 'Active for 365 consecutive days',
        'icon': 'star',
        'level': BadgeLevel.PLATINUM,
        'category': BadgeCategory.STREAK,
        'criteria': {
            'daily_streak': 365
        },
        'progress_calc': lambda stats: min(100, (stats.get('daily_streak', 0) / 365) * 100)
    }
}

def check_badge_criteria(user_stats: Dict[str, Any], badge_criteria: Dict[str, Any]) -> bool:
    """Check if a user meets the criteria for a badge"""
    for key, required_value in badge_criteria.items():
        if isinstance(required_value, bool):
            if not user_stats.get(key, False):
                return False
        elif user_stats.get(key, 0) < required_value:
            return False
    return True

def calculate_badge_progress(user_stats: Dict[str, Any], badge_info: Dict[str, Any]) -> float:
    """Calculate progress percentage towards earning a badge"""
    if 'progress_calc' in badge_info:
        return badge_info['progress_calc'](user_stats)
    
    # Default progress calculation for simple numeric criteria
    progress = 0
    for key, required_value in badge_info['criteria'].items():
        if isinstance(required_value, (int, float)):
            current_value = user_stats.get(key, 0)
            criteria_progress = min(100, (current_value / required_value) * 100)
            progress = max(progress, criteria_progress)
    return progress

def get_badge_status(user_stats: Dict[str, Any]) -> list:
    """
    Get list of badges with their status and progress
    
    Args:
        user_stats: Dictionary containing user statistics
    
    Returns:
        list: List of dictionaries containing badge status information
    """
    badge_status = []
    
    for badge_id, badge_info in BADGES.items():
        is_earned = check_badge_criteria(user_stats, badge_info['criteria'])
        progress = calculate_badge_progress(user_stats, badge_info)
        
        badge_status.append({
            'id': badge_id,
            'name': badge_info['name'],
            'description': badge_info['description'],
            'icon': badge_info['icon'],
            'level': badge_info['level'].value,
            'category': badge_info['category'].value,
            'is_earned': is_earned,
            'progress': progress
        })
    
    return badge_status
