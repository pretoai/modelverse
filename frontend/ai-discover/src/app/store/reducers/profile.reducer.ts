import { createReducer, on } from '@ngrx/store';
import * as ProfileActions from '../actions/profile.actions';

export interface Badge {
  id: number;
  name: string;
  description: string;
  category: string;
  icon: string;
  earned_at: string;
}

export interface Engagement {
  date: string;
  discussions_created: number;
  replies_posted: number;
  upvotes_given: number;
  upvotes_received: number;
  total_contributions: number;
  total_engagement: number;
}

export interface State {
  badges: Badge[];
  engagement: Engagement[];
  loading: boolean;
  error: string | null;
}

export const initialState: State = {
  badges: [],
  engagement: [],
  loading: false,
  error: null
};

export const reducer = createReducer(
  initialState,
  on(ProfileActions.loadBadges, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ProfileActions.loadBadgesSuccess, (state, { badges }) => ({
    ...state,
    badges,
    loading: false,
    error: null
  })),
  on(ProfileActions.loadBadgesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),
  on(ProfileActions.loadEngagement, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ProfileActions.loadEngagementSuccess, (state, { engagement }) => ({
    ...state,
    engagement,
    loading: false,
    error: null
  })),
  on(ProfileActions.loadEngagementFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);
