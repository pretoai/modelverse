import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { MODEL_VERIFICATION_ROUTES } from './model-verification/model-verification.routes';

export const routes: Routes = [
  ...MODEL_VERIFICATION_ROUTES,
  {
    path: '',
    redirectTo: 'models',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: 'models',
    loadChildren: () => import('./models/models.routes').then(m => m.MODELS_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: 'profile',
    loadChildren: () => import('./profile/profile.routes').then(m => m.PROFILE_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: 'playground',
    loadChildren: () => import('./playground/playground.routes').then(m => m.PLAYGROUND_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: 'leaderboard',
    loadChildren: () => import('./leaderboard/leaderboard.routes').then(m => m.LEADERBOARD_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: 'discussions',
    loadChildren: () => import('./discussions/discussions.routes').then(m => m.DISCUSSION_ROUTES),
    canActivate: [AuthGuard]
  },
  {
    path: '**',
    redirectTo: 'models'
  }
];