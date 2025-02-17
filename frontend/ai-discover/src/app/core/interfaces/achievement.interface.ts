export type AchievementCategory = 'models' | 'verification' | 'community' | 'contribution';

export type AchievementRuleType = 'count' | 'streak' | 'quality' | 'time';

export interface AchievementTier {
  id: string;
  level: number;
  name: string;
  threshold: number;
  points_bonus: number;
  icon_modifier?: string;
}

export interface AchievementRule {
  id: string;
  rule_type: AchievementRuleType;
  metric: string;
  threshold: number;
  timeframe_days?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  points: number;
  required_count: number;
  is_active: boolean;
  tiers: AchievementTier[];
  rules: AchievementRule[];
  created_at: string;
  updated_at: string;
}

export interface UserAchievement {
  id: string;
  achievement: Achievement;
  progress: number;
  completed: boolean;
  completed_at?: string;
  current_tier?: AchievementTier;
  next_tier?: AchievementTier;
  created_at: string;
  updated_at: string;
}

export interface CategoryProgress {
  total: number;
  completed: number;
  points: number;
}

export interface AchievementProgress {
  category_progress: {
    [key in AchievementCategory]: CategoryProgress;
  };
  total_points: number;
  completed_achievements: number;
  current_streak: number;
  longest_streak: number;
}

export interface UserAchievementProgress {
  progress: number;
  completed?: boolean;
}

export interface AchievementCategoryInfo {
  category: AchievementCategory;
  total: number;
  points: number;
}
