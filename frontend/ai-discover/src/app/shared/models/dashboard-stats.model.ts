import { AIModel } from './ai-model.model';

export interface DashboardStats {
  total_models: number;
  user_models: number;
  community_models: number;
  top_rated_model?: AIModel;
}
