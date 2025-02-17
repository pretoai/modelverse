import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import * as ProfileActions from '../actions/profile.actions';
import { ProfileService } from '../../profile/services/profile.service';

@Injectable()
export class ProfileEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly profileService: ProfileService
  ) {}

  loadBadges$ = createEffect(() =>
    of(this.actions$).pipe(
      switchMap(actions =>
        actions.pipe(
          ofType(ProfileActions.loadBadges),
          switchMap(() =>
            this.profileService.getBadges().pipe(
              map(badges => ProfileActions.loadBadgesSuccess({ badges })),
              catchError(error => of(ProfileActions.loadBadgesFailure({ error: error.message })))
            )
          )
        )
      )
    )
  );

  loadEngagement$ = createEffect(() =>
    of(this.actions$).pipe(
      switchMap(actions =>
        actions.pipe(
          ofType(ProfileActions.loadEngagement),
          switchMap(() =>
            this.profileService.getEngagement().pipe(
              map(engagement => ProfileActions.loadEngagementSuccess({ engagement })),
              catchError(error => of(ProfileActions.loadEngagementFailure({ error: error.message })))
            )
          )
        )
      )
    )
  );
}
