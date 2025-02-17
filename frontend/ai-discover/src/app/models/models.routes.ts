// models.routes.ts
import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ModelListComponent } from './model-list/model-list.component';
import { ModelUploadComponent } from './model-upload/model-upload.component';
import { ModelDetailsComponent } from './model-details/model-details.component';
import { DiscoveryComponent } from './discovery/discovery.component';

export const MODELS_ROUTES: Routes = [
  {
    path: '',
    component: DashboardComponent
  },
  {
    path: 'discovery',
    component: DiscoveryComponent
  },
  {
    path: 'upload',
    loadComponent: () => import('./model-upload/model-upload.component').then(m => m.ModelUploadComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./model-details/model-details.component').then(m => m.ModelDetailsComponent)
  },
  {
    path: ':id/details',
    loadComponent: () => import('./model-details/model-details.component').then(m => m.ModelDetailsComponent)
  }
];