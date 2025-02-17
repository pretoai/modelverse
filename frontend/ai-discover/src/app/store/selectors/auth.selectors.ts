import { createFeatureSelector, createSelector } from '@ngrx/store';
import { State } from '../reducers/auth.reducer';

export const selectAuthState = createFeatureSelector<State>('auth');

export const selectCurrentUser = createSelector(
  selectAuthState,
  state => state.user
);

export const selectAuthLoading = createSelector(
  selectAuthState,
  state => state.loading
);

export const selectAuthError = createSelector(
  selectAuthState,
  state => state.error
);
