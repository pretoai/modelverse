import { createAction, props } from '@ngrx/store';
import { UserProfile } from '../../core/interfaces/api.interface';

export const login = createAction(
  '[Auth] Login',
  props<{
    email: string;
    password: string;
    remember_me?: boolean;
  }>()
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
