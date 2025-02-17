import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, mergeMap, switchMap } from 'rxjs/operators';

import { ApiService } from '../services/api.service';
import { AuthService } from '../services/auth.service';
import * as AuthActions from './app.actions';
import * as ModelActions from './app.actions';

@Injectable()
export class AuthEffects {
  login$ = createEffect(() => this.actions$.pipe(
    ofType(AuthActions.login),
    switchMap(action => 
      this.authService.login(action.credentials).pipe(
        map(user => AuthActions.loginSuccess({ user })),
        catchError(error => of(AuthActions.loginFailure({ 
          error: error.message || 'Login failed' 
        })))
      )
    )
  ));

  register$ = createEffect(() => this.actions$.pipe(
    ofType(AuthActions.register),
    switchMap(action => 
      this.authService.register(action.userDetails).pipe(
        map(user => AuthActions.registerSuccess({ user })),
        catchError(error => of(AuthActions.registerFailure({ 
          error: error.message || 'Registration failed' 
        })))
      )
    )
  ));

  constructor(
    private actions$: Actions,
    private authService: AuthService
  ) {}
}

@Injectable()
export class ModelEffects {
  loadModels$ = createEffect(() => this.actions$.pipe(
    ofType(ModelActions.loadModels),
    mergeMap(() => 
      this.apiService.get<any[]>('models/').pipe(
        map(models => ModelActions.loadModelsSuccess({ models })),
        catchError(error => of(ModelActions.loadModelsFailure({ 
          error: error.message || 'Failed to load models' 
        })))
      )
    )
  ));

  uploadModel$ = createEffect(() => this.actions$.pipe(
    ofType(ModelActions.uploadModel),
    switchMap(action => 
      this.apiService.upload<any>('models/upload/', action.modelData).pipe(
        map(model => ModelActions.uploadModelSuccess({ model })),
        catchError(error => of(ModelActions.uploadModelFailure({ 
          error: error.message || 'Model upload failed' 
        })))
      )
    )
  ));

  constructor(
    private actions$: Actions,
    private apiService: ApiService
  ) {}
}
