import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

import { VerificationRequestComponent } from './components/verification-request/verification-request.component';
import { VerificationStatusComponent } from './components/verification-status/verification-status.component';
import { ReviewerDashboardComponent } from './components/reviewer-dashboard/reviewer-dashboard.component';
import { TestResultsComponent } from './components/test-results/test-results.component';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        component: ReviewerDashboardComponent
      },
      {
        path: 'request',
        component: VerificationRequestComponent
      },
      {
        path: 'status/:id',
        component: VerificationStatusComponent
      }
    ]
  }
];

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    VerificationRequestComponent,
    VerificationStatusComponent,
    ReviewerDashboardComponent,
    TestResultsComponent
  ]
})
export class ModelVerificationModule {}
