import { createFeatureSelector, createSelector } from '@ngrx/store';
import { State } from '../reducers/profile.reducer';

export const selectProfileState = createFeatureSelector<State>('profile');

export const selectBadges = createSelector(
  selectProfileState,
  state => state.badges
);

export const selectEngagement = createSelector(
  selectProfileState,
  state => state.engagement
);

export const selectProfileLoading = createSelector(
  selectProfileState,
  state => state.loading
);

export const selectProfileError = createSelector(
  selectProfileState,
  state => state.error
);
