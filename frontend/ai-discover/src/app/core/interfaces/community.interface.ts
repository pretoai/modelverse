import { UserProfile } from './api.interface';

export interface EngagementMetrics {
  likes: number;
  views: number;
  comments_count: number;
  shares: number;
  bookmarks: number;
}

export interface Discussion {
  id: string;
  title: string;
  content: string;
  
  tags: string[];
  category: 'AI_MODELS' | 'RESEARCH' | 'TECHNOLOGY' | 'GENERAL';
  
  creator: UserProfile;
  engagement_metrics: EngagementMetrics;
  
  is_pinned: boolean;
  is_featured: boolean;
  
  created_at: Date;
  updated_at: Date;
  last_activity_at: Date;
}

export interface DiscussionComment {
  id: string;
  discussion_id: string;
  
  content: string;
  parent_comment_id?: string;  // For nested comments/replies
  
  user: UserProfile;
  engagement_metrics: {
    likes: number;
    replies_count: number;
  };
  
  created_at: Date;
  updated_at: Date;
  
  attachments?: {
    type: 'image' | 'file' | 'link';
    url: string;
  }[];
}

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  
  media_urls: string[];
  media_types: ('image' | 'video' | 'audio')[];
  
  tags: string[];
  category: 'MODEL_SHOWCASE' | 'TUTORIAL' | 'DISCUSSION' | 'NEWS';
  
  creator: UserProfile;
  engagement_metrics: EngagementMetrics;
  
  is_featured: boolean;
  requires_moderation: boolean;
  
  created_at: Date;
  updated_at: Date;
}

export interface UserActivity {
  id: string;
  
  type: 
    | 'discussion_create' 
    | 'discussion_comment' 
    | 'discussion_like'
    | 'post_create' 
    | 'post_comment' 
    | 'post_like'
    | 'model_upload' 
    | 'model_interaction'
    | 'profile_update';
  
  details: {
    title?: string;
    content?: string;
    reference_id?: string;
    additional_context?: Record<string, any>;
  };
  
  timestamp: Date;
  user: UserProfile;
}

export interface UserContributionProfile {
  user: UserProfile;
  
  total_contributions: number;
  contribution_score: number;
  
  activity_breakdown: {
    discussions_created: number;
    comments_made: number;
    posts_created: number;
    models_uploaded: number;
  };
  
  badges: {
    name: string;
    level: 'bronze' | 'silver' | 'gold' | 'platinum';
    description: string;
  }[];
  
  top_tags: string[];
  
  ranking: {
    global_rank: number;
    category_ranks: Record<string, number>;
  };
  
  last_active_at: Date;
}
