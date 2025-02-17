import { ActionReducerMap } from '@ngrx/store';
import * as fromAuth from './reducers/auth.reducer';
import * as fromProfile from './reducers/profile.reducer';

export interface AppState {
  auth: fromAuth.State;
  profile: fromProfile.State;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: fromAuth.reducer,
  profile: fromProfile.reducer
};
