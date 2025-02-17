import { createReducer, on } from '@ngrx/store';
import * as AuthActions from './app.actions';
import * as ModelActions from './app.actions';
import { AuthState, ModelState } from './app.state';

export const initialAuthState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null
};

export const initialModelState: ModelState = {
  models: [],
  selectedModel: null,
  loading: false,
  error: null
};

export const authReducer = createReducer(
  initialAuthState,
  on(AuthActions.login, state => ({ 
    ...state, 
    loading: true, 
    error: null 
  })),
  on(AuthActions.loginSuccess, (state, { user }) => ({
    ...state,
    user,
    isAuthenticated: true,
    loading: false,
    error: null
  })),
  on(AuthActions.loginFailure, (state, { error }) => ({
    ...state,
    user: null,
    isAuthenticated: false,
    loading: false,
    error
  })),
  on(AuthActions.logout, state => initialAuthState),
  on(AuthActions.register, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(AuthActions.registerSuccess, (state, { user }) => ({
    ...state,
    user,
    isAuthenticated: true,
    loading: false,
    error: null
  })),
  on(AuthActions.registerFailure, (state, { error }) => ({
    ...state,
    user: null,
    isAuthenticated: false,
    loading: false,
    error
  }))
);

export const modelReducer = createReducer(
  initialModelState,
  on(ModelActions.loadModels, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ModelActions.loadModelsSuccess, (state, { models }) => ({
    ...state,
    models,
    loading: false,
    error: null
  })),
  on(ModelActions.loadModelsFailure, (state, { error }) => ({
    ...state,
    models: [],
    loading: false,
    error
  })),
  on(ModelActions.selectModel, (state, { modelId }) => ({
    ...state,
    selectedModel: state.models.find(model => model.id === modelId) || null
  })),
  on(ModelActions.uploadModel, state => ({
    ...state,
    loading: true,
    error: null
  })),
  on(ModelActions.uploadModelSuccess, (state, { model }) => ({
    ...state,
    models: [...state.models, model],
    loading: false,
    error: null
  })),
  on(ModelActions.uploadModelFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);