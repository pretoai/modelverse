import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzMessageService } from 'ng-zorro-antd/message';
import { RouterModule } from '@angular/router';

import { ActivityService } from '@/app/core/services/activity.service';
import { Activity, ActivityType } from '@/app/core/interfaces/activity.interface';
import { TimeAgoPipe } from '@/app/shared/pipes/time-ago.pipe';

@Component({
  selector: 'app-activity-feed',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzCardModule,
    NzAvatarModule,
    NzButtonModule,
    NzIconModule,
    NzDropDownModule,
    TimeAgoPipe
  ],
  template: `
    <div class="activity-feed">
      <nz-card *ngFor="let activity of activities" class="activity-card">
        <div class="activity-header">
          <div class="user-info">
            <nz-avatar [nzSrc]="activity.user.avatar_url" [nzSize]="40"></nz-avatar>
            <div class="user-details">
              <a [routerLink]="['/profile', activity.user.username]" class="username">
                {{ activity.user.display_name || activity.user.username }}
              </a>
              <span class="timestamp">{{ activity.created_at | timeAgo }}</span>
            </div>
          </div>
          <div class="activity-actions">
            <button nz-button nzType="text" [nz-dropdown]="true" [nzDropdownMenu]="menu">
              <i nz-icon nzType="more" nzTheme="outline"></i>
            </button>
            <nz-dropdown-menu #menu="nzDropdownMenu">
              <ul nz-menu>
                <li nz-menu-item (click)="hideActivity(activity)">Hide</li>
                <li nz-menu-item (click)="reportActivity(activity)">Report</li>
              </ul>
            </nz-dropdown-menu>
          </div>
        </div>

        <div class="activity-content">
          <p class="activity-summary">{{ activity.summary }}</p>
          
          <!-- Activity-specific content -->
          <ng-container [ngSwitch]="activity.activity_type">
            <div *ngSwitchCase="'model_upload'" class="model-preview">
              <a [routerLink]="['/models', activity.content_object_data.id]">
                {{ activity.content_object_data.name }}
              </a>
              <p>{{ activity.content_object_data.description }}</p>
            </div>

            <div *ngSwitchCase="'model_verification'" class="verification-preview">
              <span [class]="'status status-' + activity.content_object_data.status">
                {{ activity.content_object_data.status }}
              </span>
              <p>{{ activity.content_object_data.summary }}</p>
            </div>

            <div *ngSwitchCase="'achievement'" class="achievement-preview">
              <i nz-icon [nzType]="activity.content_object_data.icon" nzTheme="fill"></i>
              <span class="achievement-title">{{ activity.content_object_data.title }}</span>
            </div>

            <div *ngSwitchCase="'comment'" class="comment-preview">
              <p>{{ activity.content_object_data.content }}</p>
            </div>
          </ng-container>
        </div>

        <div class="activity-footer">
          <button nz-button nzType="text">
            <i nz-icon nzType="like" nzTheme="outline"></i>
            Like
          </button>
          <button nz-button nzType="text">
            <i nz-icon nzType="comment" nzTheme="outline"></i>
            Comment
          </button>
          <button nz-button nzType="text">
            <i nz-icon nzType="share-alt" nzTheme="outline"></i>
            Share
          </button>
        </div>
      </nz-card>

      <div *ngIf="loading" class="loading-more">
        <nz-spin></nz-spin>
      </div>

      <div *ngIf="!hasMore" class="no-more">
        No more activities
      </div>
    </div>
  `,
  styles: [`
    .activity-feed {
      max-width: 600px;
      margin: 0 auto;
    }

    .activity-card {
      margin-bottom: 16px;
    }

    .activity-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .user-details {
      display: flex;
      flex-direction: column;
    }

    .username {
      font-weight: 500;
      color: #000;
      text-decoration: none;

      &:hover {
        text-decoration: underline;
      }
    }

    .timestamp {
      font-size: 12px;
      color: #8c8c8c;
    }

    .activity-content {
      margin-bottom: 16px;
    }

    .activity-summary {
      margin-bottom: 8px;
    }

    .activity-footer {
      display: flex;
      gap: 16px;
      border-top: 1px solid #f0f0f0;
      padding-top: 12px;
    }

    .status {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      
      &.status-pending {
        background-color: #fff7e6;
        color: #d46b08;
      }
      
      &.status-approved {
        background-color: #f6ffed;
        color: #389e0d;
      }
      
      &.status-rejected {
        background-color: #fff1f0;
        color: #cf1322;
      }
    }

    .achievement-preview {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px;
      background-color: #f5f5f5;
      border-radius: 4px;
    }

    .loading-more,
    .no-more {
      text-align: center;
      padding: 16px;
      color: #8c8c8c;
    }
  `]
})
export class ActivityFeedComponent implements OnInit {
  @Input() userId?: string;
  @Input() activityType?: ActivityType;

  activities: Activity[] = [];
  loading = false;
  hasMore = true;
  currentPage = 1;
  pageSize = 10;

  constructor(
    private activityService: ActivityService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.loadActivities();
  }

  loadActivities() {
    if (this.loading || !this.hasMore) return;

    this.loading = true;
    const request$ = this.userId
      ? this.activityService.getUserActivities(this.userId, this.currentPage, this.pageSize)
      : this.activityService.getActivityFeed(this.currentPage, this.pageSize);

    request$.subscribe({
      next: (response) => {
        this.activities = [...this.activities, ...response.results];
        this.hasMore = response.next !== null;
        this.currentPage++;
        this.loading = false;
      },
      error: (error) => {
        this.message.error('Failed to load activities');
        this.loading = false;
      }
    });
  }

  hideActivity(activity: Activity) {
    this.activityService.hideActivity(activity.id).subscribe({
      next: () => {
        this.activities = this.activities.filter(a => a.id !== activity.id);
        this.message.success('Activity hidden');
      },
      error: () => this.message.error('Failed to hide activity')
    });
  }

  reportActivity(activity: Activity) {
    // Implement report dialog/modal here
    this.activityService.reportActivity(activity.id, 'inappropriate content').subscribe({
      next: () => this.message.success('Activity reported'),
      error: () => this.message.error('Failed to report activity')
    });
  }
}
