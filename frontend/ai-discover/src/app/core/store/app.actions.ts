import { createAction, props } from '@ngrx/store';
import { UserProfile, LoginRequest, AIModel } from '../interfaces/api.interface';

// Authentication Actions
export const login = createAction(
  '[Auth] Login',
  props<{ credentials: LoginRequest }>()
);

export const loginSuccess = createAction(
  '[Auth] Login Success',
  props<{ user: UserProfile }>()
);

export const loginFailure = createAction(
  '[Auth] Login Failure',
  props<{ error: string }>()
);

export const logout = createAction('[Auth] Logout');

export const register = createAction(
  '[Auth] Register',
  props<{ userDetails: any }>()
);

export const registerSuccess = createAction(
  '[Auth] Register Success',
  props<{ user: UserProfile }>()
);

export const registerFailure = createAction(
  '[Auth] Register Failure',
  props<{ error: string }>()
);

// Model Actions
export const loadModels = createAction('[Models] Load Models');

export const loadModelsSuccess = createAction(
  '[Models] Load Models Success',
  props<{ models: AIModel[] }>()
);

export const loadModelsFailure = createAction(
  '[Models] Load Models Failure',
  props<{ error: string }>()
);

export const selectModel = createAction(
  '[Models] Select Model',
  props<{ modelId: string }>()
);

export const uploadModel = createAction(
  '[Models] Upload Model',
  props<{ modelData: FormData }>()
);

export const uploadModelSuccess = createAction(
  '[Models] Upload Model Success',
  props<{ model: AIModel }>()
);

export const uploadModelFailure = createAction(
  '[Models] Upload Model Failure',
  props<{ error: string }>()
);