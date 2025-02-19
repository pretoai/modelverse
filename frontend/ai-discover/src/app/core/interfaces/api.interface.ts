import { AIModel } from "@/app/shared/models/ai-model.model";

// Authentication Interfaces
export interface LoginRequest {
  email: string;
  password: string;
  remember_me?: boolean;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  first_name?: string;
  last_name?: string;
}

export interface AuthResponse {
  access: string;
  refresh: string;
  user: UserProfile;
}

export interface SocialAuthResponse {
  type: 'social_auth_success' | 'social_auth_error';
  payload?: {
    access_token: string;
    refresh_token: string;
    user: UserProfile;
  };
  error?: string;
}

// User Interfaces
export interface UserProfile {
  profile_picture: string | undefined;
  updated_at: Date;
  id: number;
  email: string;
  username: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  google_id?: string | null;
  github_id?: string | null;
  is_email_verified: boolean;
  created_at: Date;
}

export interface UserAchievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  date_earned: Date;
}

// AI Model Interfaces
export interface AIModel {
  id: string;
  name: string;
  description: string;
  version: string;
  
  // Detailed model metrics
  downloads: number;
  rating: number;
  
  // Model characteristics
  category: string;
  tags: string[];
  
  // Ownership and visibility
  creator: UserProfile;
  is_public: boolean;
  
  // Performance and technical details
  framework: string;
  input_type: string;
  output_type: string;
  
  created_at: Date;
  updated_at: Date;
}

export interface ModelPerformanceMetric {
  metric_name: string;
  value: number;
  description?: string;
}

export interface ModelComment {
  id: string;
  model_id: string;
  content: string;
  user: UserProfile;
  created_at: Date;
  updated_at: Date;
  likes?: number;
  replies_count?: number;
}

export interface ModelVersion {
  id: string;
  model_id: string;
  version_number: string;
  release_notes?: string;
  release_date: Date;
  
  // Version-specific details
  performance_metrics?: {
    accuracy: number;
    inference_time: number;
    model_size: string;
  };
}

// Community Interfaces
export interface Discussion {
  id: string;
  title: string;
  content: string;
  author: UserProfile;
  model: AIModel;
  comments_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface DiscussionComment {
  id: string;
  discussion: string;
  author: UserProfile;
  content: string;
  created_at: Date;
  updated_at: Date;
}

export interface ModelRating {
  id: string;
  model: AIModel;
  user: UserProfile;
  rating: number;
  comment?: string;
  created_at: Date;
}

export interface ProfileStats {
  totalModels: number;
  totalDownloads: number;
  communityRating: number;
  contributionLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  
  // Additional profile insights
  totalComments: number;
  totalLikes: number;
  joinedDate: Date;
}

// Pagination Interface
export interface PaginatedResponse<T> {
  count: number;
  next?: string;
  previous?: string;
  results: T[];
}
