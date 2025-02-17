import { createAction, props } from '@ngrx/store';
import { Badge, Engagement } from '../reducers/profile.reducer';

export const loadBadges = createAction('[Profile] Load Badges');

export const loadBadgesSuccess = createAction(
  '[Profile] Load Badges Success',
  props<{ badges: Badge[] }>()
);

export const loadBadgesFailure = createAction(
  '[Profile] Load Badges Failure',
  props<{ error: string }>()
);

export const loadEngagement = createAction('[Profile] Load Engagement');

export const loadEngagementSuccess = createAction(
  '[Profile] Load Engagement Success',
  props<{ engagement: Engagement[] }>()
);

export const loadEngagementFailure = createAction(
  '[Profile] Load Engagement Failure',
  props<{ error: string }>()
);
