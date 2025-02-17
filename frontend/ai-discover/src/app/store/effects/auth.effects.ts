import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import * as AuthActions from '../actions/auth.actions';
import { AuthService } from '@/app/core/services/auth.service';
import { LoginRequest } from '@/app/core/interfaces/api.interface';

@Injectable()
export class AuthEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly authService: AuthService
  ) {}

  login$ = createEffect(() =>
    of(this.actions$).pipe(
      switchMap(actions => 
        actions.pipe(
          ofType(AuthActions.login),
          switchMap((action: ReturnType<typeof AuthActions.login>) => {
            const credentials: LoginRequest = {
              email: action.email,
              password: action.password,
              remember_me: action.remember_me
            };
            return this.authService.login(credentials).pipe(
              map(user => AuthActions.loginSuccess({ user })),
              catchError(error => of(AuthActions.loginFailure({ error: error.message })))
            );
          })
        )
      )
    )
  );
}