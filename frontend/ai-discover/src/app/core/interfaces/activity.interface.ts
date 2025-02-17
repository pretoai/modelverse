import { User } from './user.interface';

export type ActivityType = 
  | 'model_upload'
  | 'model_verification'
  | 'comment'
  | 'achievement'
  | 'contribution'
  | 'follow'
  | 'like';

export type ActivityVisibility = 'public' | 'private' | 'followers';

export interface Activity {
  id: string;
  user: User;
  activity_type: ActivityType;
  content_type_name: string;
  object_id: string;
  metadata: Record<string, any>;
  visibility: ActivityVisibility;
  created_at: string;
  updated_at: string;
  summary: string;
  content_object_data: any;
}

export interface ActivityCreateRequest {
  activity_type: ActivityType;
  content_type: string;
  object_id: string;
  metadata?: Record<string, any>;
  visibility?: ActivityVisibility;
}

export interface ActivityResponse {
  id: string;
  user: User;
  activity_type: ActivityType;
  content_type_name: string;
  object_id: string;
  metadata: Record<string, any>;
  visibility: ActivityVisibility;
  created_at: string;
  updated_at: string;
  summary: string;
  content_object_data: any;
}

export interface ActivityFilter {
  type?: ActivityType;
  visibility?: ActivityVisibility;
  startDate?: Date;
  endDate?: Date;
  userId?: string;
}

export interface ActivityReport {
  activity_id: string;
  reason: string;
  reported_at: string;
}
