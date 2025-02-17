import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDescriptionsModule } from 'ng-zorro-antd/descriptions';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzTimelineModule } from 'ng-zorro-antd/timeline';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzSpinModule } from 'ng-zorro-antd/spin';

import { VerificationService } from '@/app/core/services/verification.service';
import {
  VerificationRequest,
  VerificationComment,
  TestResult
} from '@/app/core/interfaces/verification.interface';

@Component({
  selector: 'app-verification-status',
  standalone: true,
  imports: [
    CommonModule,
    NzCardModule,
    NzDescriptionsModule,
    NzTagModule,
    NzTimelineModule,
    NzButtonModule,
    NzModalModule,
    NzSpinModule
  ],
  template: `
    <div class="verification-status">
      <nz-spin [nzSpinning]="isLoading">
        <nz-card *ngIf="request">
          <!-- Header Section -->
          <div class="status-header">
            <h2>Verification Request Status</h2>
            <nz-tag [nzColor]="getStatusColor(request.status)">
              {{ request.status | titlecase }}
            </nz-tag>
          </div>

          <!-- Basic Information -->
          <nz-descriptions nzTitle="Request Information" [nzColumn]="2">
            <nz-descriptions-item nzTitle="Model Name">
              {{ request.model.name }}
            </nz-descriptions-item>
            <nz-descriptions-item nzTitle="Requester">
              {{ request.requester.display_name }}
            </nz-descriptions-item>
            <nz-descriptions-item nzTitle="Submitted On">
              {{ request.created_at | date:'medium' }}
            </nz-descriptions-item>
            <nz-descriptions-item nzTitle="Last Updated">
              {{ request.updated_at | date:'medium' }}
            </nz-descriptions-item>
            <nz-descriptions-item nzTitle="Reviewer" *ngIf="request.reviewer">
              {{ request.reviewer.display_name }}
            </nz-descriptions-item>
          </nz-descriptions>

          <!-- Test Results -->
          <nz-card class="inner-card" nzTitle="Test Results">
            <div class="test-results">
              <div *ngFor="let result of request.test_results" class="test-result-item">
                <div class="test-result-header">
                  <span class="metric-name">{{ result.metric }}</span>
                  <nz-tag [nzColor]="result.passed ? 'success' : 'error'">
                    {{ result.value }}
                    <span *ngIf="result.threshold">
                      (Threshold: {{ result.threshold }})
                    </span>
                  </nz-tag>
                </div>
                <div class="test-result-details" *ngIf="result.details">
                  <pre>{{ result.details | json }}</pre>
                </div>
              </div>
            </div>
          </nz-card>

          <!-- Documentation -->
          <nz-card class="inner-card" nzTitle="Documentation">
            <div class="documentation-links">
              <a
                *ngFor="let url of request.documentation_urls"
                [href]="url"
                target="_blank"
                nz-button
                nzType="link"
              >
                {{ getDocumentName(url) }}
              </a>
            </div>
            <div class="additional-notes" *ngIf="request.additional_notes">
              <h4>Additional Notes</h4>
              <p>{{ request.additional_notes }}</p>
            </div>
          </nz-card>

          <!-- Review Notes -->
          <nz-card
            *ngIf="request.reviewer_notes"
            class="inner-card"
            nzTitle="Reviewer Notes"
          >
            <p>{{ request.reviewer_notes }}</p>
          </nz-card>

          <!-- Comments Timeline -->
          <nz-card class="inner-card" nzTitle="Activity Timeline">
            <nz-timeline>
              <nz-timeline-item
                *ngFor="let comment of comments"
                [nzColor]="getCommentColor(comment)"
              >
                <h4>{{ comment.user.display_name }}</h4>
                <p>{{ comment.content }}</p>
                <span class="timeline-time">
                  {{ comment.created_at | date:'short' }}
                </span>
              </nz-timeline-item>
            </nz-timeline>
          </nz-card>

          <!-- Action Buttons -->
          <div class="action-buttons">
            <button
              *ngIf="canWithdraw()"
              nz-button
              nzType="default"
              nzDanger
              (click)="withdrawRequest()"
            >
              Withdraw Request
            </button>
            <button
              *ngIf="canAddComment()"
              nz-button
              nzType="primary"
              (click)="openCommentModal()"
            >
              Add Comment
            </button>
          </div>
        </nz-card>
      </nz-spin>
    </div>
  `,
  styles: [`
    .verification-status {
      padding: 24px;
    }

    .status-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;

      h2 {
        margin: 0;
      }
    }

    .inner-card {
      margin-top: 16px;
    }

    .test-results {
      .test-result-item {
        margin-bottom: 16px;

        .test-result-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .metric-name {
          font-weight: 500;
        }

        .test-result-details {
          background: #f5f5f5;
          padding: 8px;
          border-radius: 4px;

          pre {
            margin: 0;
            white-space: pre-wrap;
          }
        }
      }
    }

    .documentation-links {
      margin-bottom: 16px;

      a {
        margin-right: 16px;
      }
    }

    .additional-notes {
      h4 {
        margin-bottom: 8px;
      }
    }

    .timeline-time {
      color: #8c8c8c;
      font-size: 12px;
    }

    .action-buttons {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
  `]
})
export class VerificationStatusComponent implements OnInit {
  isLoading = true;
  request?: VerificationRequest;
  comments: VerificationComment[] = [];

  constructor(
    private route: ActivatedRoute,
    private verificationService: VerificationService,
    private message: NzMessageService,
    private modal: NzModalService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const requestId = params['id'];
      if (requestId) {
        this.loadRequest(requestId);
      }
    });
  }

  loadRequest(requestId: string) {
    this.isLoading = true;
    Promise.all([
      this.verificationService.getVerificationRequest(requestId).toPromise(),
      this.verificationService.getComments(requestId).toPromise()
    ]).then(([request, comments]) => {
      this.request = request;
      this.comments = comments || [];
      this.isLoading = false;
    }).catch(error => {
      this.message.error('Failed to load verification request');
      console.error('Error loading verification request:', error);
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

  getCommentColor(comment: VerificationComment): string {
    const colors: Record<string, string> = {
      general: 'blue',
      criteria: 'green',
      test_result: 'orange'
    };
    return colors[comment.type] || 'blue';
  }

  getDocumentName(url: string): string {
    try {
      return decodeURIComponent(url.split('/').pop() || url);
    } catch {
      return url;
    }
  }

  canWithdraw(): boolean {
    return this.request?.status === 'pending' || this.request?.status === 'draft';
  }

  canAddComment(): boolean {
    return this.request?.status !== 'approved' && this.request?.status !== 'rejected';
  }

  withdrawRequest() {
    if (!this.request) return;

    this.modal.confirm({
      nzTitle: 'Withdraw Request',
      nzContent: 'Are you sure you want to withdraw this verification request?',
      nzOkText: 'Yes',
      nzOkType: 'primary',
      nzOkDanger: true,
      nzOnOk: () => {
        if (!this.request) return;
        this.verificationService.withdrawVerificationRequest(this.request.id)
          .subscribe({
            next: () => {
              this.message.success('Request withdrawn successfully');
              // TODO: Navigate back to requests list
            },
            error: () => {
              this.message.error('Failed to withdraw request');
            }
          });
      },
      nzCancelText: 'No'
    });
  }

  openCommentModal() {
    // TODO: Implement comment modal
    this.message.info('Comment feature coming soon');
  }
}
