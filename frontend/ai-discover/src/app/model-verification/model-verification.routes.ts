import { Routes } from '@angular/router';
import { VerificationRequestComponent } from './components/verification-request/verification-request.component';
import { VerificationStatusComponent } from './components/verification-status/verification-status.component';
import { ReviewerDashboardComponent } from './components/reviewer-dashboard/reviewer-dashboard.component';
import { AuthGuard } from '../core/guards/auth.guard';

export const MODEL_VERIFICATION_ROUTES: Routes = [
  {
    path: 'model-verification',
    children: [
      {
        path: '',
        component: ReviewerDashboardComponent,
        canActivate: [AuthGuard]
      },
      {
        path: 'request',
        component: VerificationRequestComponent,
        canActivate: [AuthGuard]
      },
      {
        path: 'status/:id',
        component: VerificationStatusComponent,
        canActivate: [AuthGuard]
      }
    ]
  }
];
