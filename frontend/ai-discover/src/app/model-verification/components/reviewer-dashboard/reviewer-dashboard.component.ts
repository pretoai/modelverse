import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzSpinModule } from 'ng-zorro-antd/spin';

import { VerificationService } from '@/app/core/services/verification.service';
import {
  VerificationRequest,
  ReviewerMetrics,
  VerificationStats
} from '@/app/core/interfaces/verification.interface';

@Component({
  selector: 'app-reviewer-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    NzCardModule,
    NzTableModule,
    NzTagModule,
    NzButtonModule,
    NzDropDownModule,
    NzStatisticModule,
    NzGridModule,
    NzSpinModule
  ],
  template: `
    <div class="reviewer-dashboard">
      <!-- Metrics Overview -->
      <div nz-row [nzGutter]="16">
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic
              [nzValue]="metrics?.completed_reviews || 0"
              [nzTitle]="'Completed Reviews'"
              [nzPrefix]="'✓'"
            ></nz-statistic>
          </nz-card>
        </div>
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic
              [nzValue]="metrics?.pending_reviews || 0"
              [nzTitle]="'Pending Reviews'"
              [nzPrefix]="'⏳'"
            ></nz-statistic>
          </nz-card>
        </div>
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic
              [nzValue]="(metrics?.approval_rate || 0) | number:'1.0-1'"
              [nzTitle]="'Approval Rate'"
              [nzSuffix]="'%'"
            ></nz-statistic>
          </nz-card>
        </div>
        <div nz-col [nzSpan]="6">
          <nz-card>
            <nz-statistic
              [nzValue]="metrics?.average_review_time || 0"
              [nzTitle]="'Avg. Review Time (hours)'"
              [nzPrefix]="'⌚'"
            ></nz-statistic>
          </nz-card>
        </div>
      </div>

      <!-- Pending Reviews Table -->
      <nz-card class="review-table" nzTitle="Pending Reviews">
        <nz-table
          #pendingTable
          [nzData]="pendingReviews"
          [nzLoading]="isLoading"
          [nzPageSize]="10"
        >
          <thead>
            <tr>
              <th>Model Name</th>
              <th>Requester</th>
              <th>Submitted Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let review of pendingTable.data">
              <td>{{ review.model.name }}</td>
              <td>{{ review.requester.display_name }}</td>
              <td>{{ review.created_at | date }}</td>
              <td>
                <nz-tag [nzColor]="getStatusColor(review.status)">
                  {{ review.status | titlecase }}
                </nz-tag>
              </td>
              <td>
                <a
                  nz-button
                  nzType="primary"
                  nzSize="small"
                  [routerLink]="['/verification/review', review.id]"
                >
                  Review
                </a>
              </td>
            </tr>
          </tbody>
        </nz-table>
      </nz-card>

      <!-- Recent Activity -->
      <nz-card class="recent-activity" nzTitle="Recent Activity">
        <nz-table
          #activityTable
          [nzData]="recentActivity"
          [nzLoading]="isLoading"
          [nzPageSize]="5"
        >
          <thead>
            <tr>
              <th>Model Name</th>
              <th>Action</th>
              <th>Date</th>
              <th>Status</th>
              <th>View</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let activity of activityTable.data">
              <td>{{ activity.model.name }}</td>
              <td>{{ getActivityAction(activity) }}</td>
              <td>{{ activity.updated_at | date:'short' }}</td>
              <td>
                <nz-tag [nzColor]="getStatusColor(activity.status)">
                  {{ activity.status | titlecase }}
                </nz-tag>
              </td>
              <td>
                <a
                  nz-button
                  nzType="link"
                  nzSize="small"
                  [routerLink]="['/verification/status', activity.id]"
                >
                  View
                </a>
              </td>
            </tr>
          </tbody>
        </nz-table>
      </nz-card>
    </div>
  `,
  styles: [`
    .reviewer-dashboard {
      padding: 24px;
    }

    .review-table,
    .recent-activity {
      margin-top: 24px;
    }

    :host ::ng-deep {
      .ant-card-head {
        min-height: 48px;
      }

      .ant-statistic {
        text-align: center;
      }
    }
  `]
})
export class ReviewerDashboardComponent implements OnInit {
  metrics?: ReviewerMetrics;
  pendingReviews: VerificationRequest[] = [];
  recentActivity: VerificationRequest[] = [];
  isLoading = true;

  constructor(
    private verificationService: VerificationService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.loadDashboard();
  }

  loadDashboard() {
    this.isLoading = true;
    Promise.all([
      this.verificationService.getReviewerMetrics().toPromise(),
      this.verificationService.getVerificationRequests('in_review').toPromise(),
      this.verificationService.getVerificationRequests().toPromise()
    ]).then(([metrics, pendingResponse, recentResponse]) => {
      this.metrics = metrics;
      this.pendingReviews = pendingResponse.results;
      this.recentActivity = recentResponse.results.slice(0, 5);
      this.isLoading = false;
    }).catch(error => {
      this.message.error('Failed to load dashboard data');
      console.error('Error loading dashboard:', error);
      this.isLoading = false;
    });
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      draft: 'default',
      pending: 'processing',
      in_review: 'processing',
      revision_required: 'warning',
      approved: 'success',
      rejected: 'error'
    };
    return colors[status] || 'default';
  }

  getActivityAction(activity: VerificationRequest): string {
    switch (activity.status) {
      case 'approved':
        return 'Approved';
      case 'rejected':
        return 'Rejected';
      case 'revision_required':
        return 'Requested Revision';
      case 'in_review':
        return 'Started Review';
      default:
        return 'Updated';
    }
  }
}
