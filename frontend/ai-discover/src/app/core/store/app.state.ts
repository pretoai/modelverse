import { AIModel } from '@/app/shared/models/ai-model.model';
import { UserProfile } from '../interfaces/api.interface';

export interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ModelState {
  models: AIModel[];
  selectedModel: AIModel | null;
  loading: boolean;
  error: string | null;
}

export interface AppState {
  auth: AuthState;
  models: ModelState;
}