import { User } from './user.interface';
import { AIModel } from './ai-model.interface';

export type VerificationStatus = 
  | 'draft'
  | 'pending'
  | 'in_review'
  | 'revision_required'
  | 'approved'
  | 'rejected';

export interface TestResult {
  metric: string;
  value: number;
  threshold?: number;
  passed: boolean;
  details?: Record<string, any>;
}

export interface VerificationCriteria {
  id: string;
  name: string;
  description: string;
  required: boolean;
  type: 'performance' | 'documentation' | 'security' | 'ethics';
  validation_rules?: Record<string, any>;
}

export interface VerificationComment {
  id: string;
  user: User;
  content: string;
  type: 'general' | 'criteria' | 'test_result';
  reference_id?: string;
  created_at: string;
  updated_at: string;
}

export interface VerificationRequest {
  id: string;
  model: AIModel;
  requester: User;
  reviewer?: User;
  status: VerificationStatus;
  test_results: TestResult[];
  criteria_results: {
    criteria_id: string;
    passed: boolean;
    notes?: string;
  }[];
  documentation_urls: string[];
  additional_notes: string;
  reviewer_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface VerificationSubmission {
  model_id: string;
  test_results: TestResult[];
  documentation_urls: string[];
  additional_notes: string;
}

export interface VerificationReview {
  request_id: string;
  status: 'approved' | 'rejected' | 'revision_required';
  criteria_results: {
    criteria_id: string;
    passed: boolean;
    notes?: string;
  }[];
  reviewer_notes: string;
}

export interface VerificationStats {
  total_requests: number;
  pending_reviews: number;
  approved_models: number;
  average_review_time: number;
  approval_rate: number;
}

export interface ReviewerMetrics {
  completed_reviews: number;
  average_review_time: number;
  approval_rate: number;
  pending_reviews: number;
}
