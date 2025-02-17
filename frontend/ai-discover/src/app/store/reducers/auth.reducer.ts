import { createReducer, on } from '@ngrx/store';
import * as AuthActions from '../actions/auth.actions';
import { UserProfile } from '../../core/interfaces/api.interface';

export interface State {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export const initialState: State = {
  user: null,
  loading: false,
  error: null
};

export const reducer = createReducer(
  initialState,
  on(AuthActions.login, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AuthActions.loginSuccess, (state, { user }) => ({
    ...state,
    user,
    loading: false,
    error: null
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(AuthActions.logout, state => ({
    ...state,
    user: null,
    error: null
  }))
);
