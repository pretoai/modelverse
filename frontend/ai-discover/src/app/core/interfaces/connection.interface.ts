import { User } from './user.interface';

export type ConnectionStatus = 'pending' | 'accepted' | 'blocked' | 'muted';
export type ConnectionRequestStatus = 'pending' | 'accepted' | 'rejected';

export interface ConnectionMetrics {
  shared_models: number;
  shared_verifications: number;
  last_interaction: string | null;
  interaction_count: number;
}

export interface Connection {
  id: string;
  follower: User;
  following: User;
  status: ConnectionStatus;
  metrics: ConnectionMetrics;
  created_at: string;
  updated_at: string;
}

export interface ConnectionRequest {
  id: string;
  sender: User;
  receiver: User;
  status: ConnectionRequestStatus;
  message?: string;
  created_at: string;
  updated_at: string;
}

export interface BlockedUser {
  id: string;
  user: User;
  blocked_user: User;
  reason?: string;
  created_at: string;
}

export interface ConnectionSuggestion {
  user: User;
  common_connections: number;
  common_models: number;
  common_verifications: number;
  score: number;
}

export interface ConnectionStats {
  following_count: number;
  followers_count: number;
  blocked_count: number;
  pending_requests_count: number;
}

export interface ConnectionFilter {
  status?: ConnectionStatus;
  search?: string;
  sortBy?: 'recent' | 'interaction' | 'shared_content';
}
