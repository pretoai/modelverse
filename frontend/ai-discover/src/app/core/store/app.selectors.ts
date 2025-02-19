import { createSelector } from '@ngrx/store';
import { AIModel } from '../../shared/models/ai-model.model';
import { AppState, AuthState, ModelState } from './app.state';
import { UserProfile } from '../../shared/models/user-profile.model';

// Mapping function to convert AuthState to UserProfile
function mapUserProfile(authState: AuthState): UserProfile | null {
  if (!authState.user) return null;

  return {
    id: String(authState.user.id),
    username: authState.user.username,
    email: authState.user.email,
    first_name: authState.user.first_name,
    last_name: authState.user.last_name,
    profile_picture: authState.user.profile_picture,
    role: 'user', // Default role, adjust as needed
    created_at: authState.user.created_at || new Date(),
    updated_at: authState.user.updated_at || new Date()
  };
}

// Auth Selectors
export const selectAuthState = (state: AppState): AuthState => state.auth;

export const selectUser = createSelector(
  selectAuthState,
  (authState: AuthState): UserProfile | null => mapUserProfile(authState)
);

export const selectIsAuthenticated = createSelector(
  selectUser,
  (user) => !!user
);

export const selectAuthLoading = createSelector(
  selectAuthState,
  (authState: AuthState) => authState.loading
);

export const selectAuthError = createSelector(
  selectAuthState,
  (authState: AuthState) => authState.error
);

// Model Selectors
export const selectModelState = (state: AppState): ModelState => state.models;

export const selectAllModels = createSelector(
  selectModelState,
  (modelState: ModelState): AIModel[] => modelState.models || []
);

export const selectSelectedModel = createSelector(
  selectModelState,
  (modelState: ModelState) => modelState.selectedModel
);

export const selectModelLoading = createSelector(
  selectModelState,
  (modelState: ModelState) => modelState.loading
);

export const selectModelError = createSelector(
  selectModelState,
  (modelState: ModelState) => modelState.error
);

// Derived Selectors
export const selectModelsByCategory = createSelector(
  selectAllModels,
  (models: AIModel[], props: { category: string }) => 
    models.filter((model: AIModel) => model.category === props.category)
);

export const selectModelsByUser = createSelector(
  selectAllModels,
  selectUser,
  (models: AIModel[], user: UserProfile | null): AIModel[] => 
    user 
      ? models.filter((model: AIModel) => model.creator?.id === user.id)
      : []
);

export const selectUserModels = createSelector(
  selectAllModels,
  selectUser,
  (models: AIModel[], user: UserProfile | null) => {
    const userModels = models.filter(model => model.creator?.id === user?.id);
    return userModels.map(model => ({
      ...model,
      creator: model.creator 
        ? {
            id: model.creator.id || '',
            username: model.creator.username || 'Unknown'
          }
        : undefined
    }));
  }
);

export const selectTopRatedModel = createSelector(
  selectAllModels,
  (models: AIModel[]) => {
    const topModel = models.find(model => model.top_rated);
    return topModel 
      ? {
          ...topModel,
          creator: topModel.creator 
            ? {
                id: topModel.creator.id || '',
                username: topModel.creator.username || 'Unknown'
              }
            : undefined
        }
      : null;
  }
);

export const selectModelById = (modelId: string) => createSelector(
  selectAllModels,
  (models: AIModel[]) => {
    const model = models.find(m => m.id === modelId);
    
    return model 
      ? {
          ...model,
          creator: model.creator 
            ? {
                id: model.creator.id || '',
                username: model.creator.username || 'Unknown'
              }
            : undefined
        }
      : null;
  }
);