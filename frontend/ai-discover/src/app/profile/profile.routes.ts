// profile.routes.ts
import { Routes } from '@angular/router';
import { ProfileComponent } from './components/profile/profile.component';

export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    component: ProfileComponent
  }
];