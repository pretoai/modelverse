import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';

import { ConnectionService } from '@/app/core/services/connection.service';
import {
  Connection,
  ConnectionRequest,
  ConnectionSuggestion,
  ConnectionStats
} from '@/app/core/interfaces/connection.interface';

@Component({
  selector: 'app-connections-manager',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    NzTabsModule,
    NzCardModule,
    NzListModule,
    NzAvatarModule,
    NzButtonModule,
    NzIconModule,
    NzBadgeModule
  ],
  template: `
    <div class="connections-manager">
      <!-- Connection Stats -->
      <nz-card class="stats-card">
        <div nz-row [nzGutter]="16">
          <div nz-col [nzSpan]="6">
            <div class="stat-item">
              <span class="stat-label">Following</span>
              <span class="stat-value">{{ stats?.following_count || 0 }}</span>
            </div>
          </div>
          <div nz-col [nzSpan]="6">
            <div class="stat-item">
              <span class="stat-label">Followers</span>
              <span class="stat-value">{{ stats?.followers_count || 0 }}</span>
            </div>
          </div>
          <div nz-col [nzSpan]="6">
            <div class="stat-item">
              <span class="stat-label">Pending</span>
              <nz-badge [nzCount]="stats?.pending_requests_count || 0">
                <span class="stat-value">Requests</span>
              </nz-badge>
            </div>
          </div>
          <div nz-col [nzSpan]="6">
            <div class="stat-item">
              <span class="stat-label">Blocked</span>
              <span class="stat-value">{{ stats?.blocked_count || 0 }}</span>
            </div>
          </div>
        </div>
      </nz-card>

      <!-- Main Content -->
      <nz-card>
        <nz-tabs>
          <!-- Following Tab -->
          <nz-tab nzTitle="Following">
            <nz-list [nzDataSource]="following" [nzRenderItem]="followingItem">
              <ng-template #followingItem let-connection>
                <nz-list-item [nzActions]="[followingActions]">
                  <ng-template #followingActions>
                    <button
                      nz-button
                      nzType="default"
                      (click)="unfollowUser(connection)"
                    >
                      Unfollow
                    </button>
                  </ng-template>
                  <nz-list-item-meta
                    [nzAvatar]="connection.following.avatar_url"
                    [nzTitle]="connection.following.display_name"
                    [nzDescription]="connection.following.bio"
                  >
                  </nz-list-item-meta>
                  <div class="connection-metrics">
                    <span>
                      {{ connection.metrics.shared_models }} shared models
                    </span>
                    <span>
                      {{ connection.metrics.interaction_count }} interactions
                    </span>
                  </div>
                </nz-list-item>
              </ng-template>
            </nz-list>
          </nz-tab>

          <!-- Followers Tab -->
          <nz-tab nzTitle="Followers">
            <nz-list [nzDataSource]="followers" [nzRenderItem]="followerItem">
              <ng-template #followerItem let-connection>
                <nz-list-item [nzActions]="[followerActions]">
                  <ng-template #followerActions>
                    <button
                      nz-button
                      nzType="primary"
                      *ngIf="!isFollowing(connection.follower.id)"
                      (click)="followUser(connection.follower)"
                    >
                      Follow Back
                    </button>
                    <button
                      nz-button
                      nzType="default"
                      (click)="removeFollower(connection)"
                    >
                      Remove
                    </button>
                  </ng-template>
                  <nz-list-item-meta
                    [nzAvatar]="connection.follower.avatar_url"
                    [nzTitle]="connection.follower.display_name"
                    [nzDescription]="connection.follower.bio"
                  >
                  </nz-list-item-meta>
                </nz-list-item>
              </ng-template>
            </nz-list>
          </nz-tab>

          <!-- Suggestions Tab -->
          <nz-tab nzTitle="Suggestions">
            <nz-list [nzDataSource]="suggestions" [nzRenderItem]="suggestionItem">
              <ng-template #suggestionItem let-suggestion>
                <nz-list-item [nzActions]="[suggestionActions]">
                  <ng-template #suggestionActions>
                    <button
                      nz-button
                      nzType="primary"
                      (click)="followUser(suggestion.user)"
                    >
                      Follow
                    </button>
                  </ng-template>
                  <nz-list-item-meta
                    [nzAvatar]="suggestion.user.avatar_url"
                    [nzTitle]="suggestion.user.display_name"
                    [nzDescription]="getSuggestionDescription(suggestion)"
                  >
                  </nz-list-item-meta>
                </nz-list-item>
              </ng-template>
            </nz-list>
          </nz-tab>

          <!-- Pending Requests Tab -->
          <nz-tab
            nzTitle="Requests"
            [nzBadge]="stats?.pending_requests_count || 0"
          >
            <nz-list [nzDataSource]="pendingRequests" [nzRenderItem]="requestItem">
              <ng-template #requestItem let-request>
                <nz-list-item [nzActions]="[requestActions]">
                  <ng-template #requestActions>
                    <button
                      nz-button
                      nzType="primary"
                      (click)="acceptRequest(request)"
                    >
                      Accept
                    </button>
                    <button
                      nz-button
                      nzType="default"
                      (click)="rejectRequest(request)"
                    >
                      Reject
                    </button>
                  </ng-template>
                  <nz-list-item-meta
                    [nzAvatar]="request.sender.avatar_url"
                    [nzTitle]="request.sender.display_name"
                    [nzDescription]="request.message"
                  >
                  </nz-list-item-meta>
                </nz-list-item>
              </ng-template>
            </nz-list>
          </nz-tab>
        </nz-tabs>
      </nz-card>
    </div>
  `,
  styles: [`
    .connections-manager {
      padding: 24px;
    }

    .stats-card {
      margin-bottom: 24px;
    }

    .stat-item {
      text-align: center;
      padding: 16px;
      background: #fafafa;
      border-radius: 4px;

      .stat-label {
        display: block;
        color: #8c8c8c;
        font-size: 14px;
      }

      .stat-value {
        display: block;
        font-size: 24px;
        font-weight: 500;
        color: #262626;
        margin-top: 8px;
      }
    }

    .connection-metrics {
      display: flex;
      gap: 16px;
      color: #8c8c8c;
      font-size: 12px;
    }

    :host ::ng-deep {
      .ant-list-item-meta-title {
        margin-bottom: 4px;
      }

      .ant-list-item-action {
        margin-left: 48px;
      }
    }
  `]
})
export class ConnectionsManagerComponent implements OnInit {
  stats?: ConnectionStats;
  following: Connection[] = [];
  followers: Connection[] = [];
  suggestions: ConnectionSuggestion[] = [];
  pendingRequests: ConnectionRequest[] = [];

  constructor(
    private connectionService: ConnectionService,
    private message: NzMessageService,
    private modal: NzModalService
  ) {}

  ngOnInit() {
    this.loadStats();
    this.loadFollowing();
    this.loadFollowers();
    this.loadSuggestions();
    this.loadPendingRequests();
  }

  loadStats() {
    this.connectionService.getStats().subscribe(stats => {
      this.stats = stats;
    });
  }

  loadFollowing() {
    this.connectionService.getFollowing().subscribe(response => {
      this.following = response.results;
    });
  }

  loadFollowers() {
    this.connectionService.getFollowers().subscribe(response => {
      this.followers = response.results;
    });
  }

  loadSuggestions() {
    this.connectionService.getSuggestions().subscribe(suggestions => {
      this.suggestions = suggestions;
    });
  }

  loadPendingRequests() {
    this.connectionService.getPendingRequests().subscribe(response => {
      this.pendingRequests = response.results;
    });
  }

  followUser(user: any) {
    this.connectionService.sendConnectionRequest(user.id).subscribe({
      next: () => {
        this.message.success('Follow request sent');
        this.loadStats();
        this.loadSuggestions();
      },
      error: () => this.message.error('Failed to send follow request')
    });
  }

  unfollowUser(connection: Connection) {
    this.modal.confirm({
      nzTitle: 'Unfollow User',
      nzContent: `Are you sure you want to unfollow ${connection.following.display_name}?`,
      nzOkText: 'Unfollow',
      nzOkDanger: true,
      nzOnOk: () => {
        this.connectionService.removeConnection(connection.id).subscribe({
          next: () => {
            this.message.success('User unfollowed');
            this.loadStats();
            this.loadFollowing();
          },
          error: () => this.message.error('Failed to unfollow user')
        });
      }
    });
  }

  removeFollower(connection: Connection) {
    this.modal.confirm({
      nzTitle: 'Remove Follower',
      nzContent: `Are you sure you want to remove ${connection.follower.display_name} as a follower?`,
      nzOkText: 'Remove',
      nzOkDanger: true,
      nzOnOk: () => {
        this.connectionService.removeConnection(connection.id).subscribe({
          next: () => {
            this.message.success('Follower removed');
            this.loadStats();
            this.loadFollowers();
          },
          error: () => this.message.error('Failed to remove follower')
        });
      }
    });
  }

  acceptRequest(request: ConnectionRequest) {
    this.connectionService.acceptRequest(request.id).subscribe({
      next: () => {
        this.message.success('Request accepted');
        this.loadStats();
        this.loadPendingRequests();
        this.loadFollowers();
      },
      error: () => this.message.error('Failed to accept request')
    });
  }

  rejectRequest(request: ConnectionRequest) {
    this.connectionService.rejectRequest(request.id).subscribe({
      next: () => {
        this.message.success('Request rejected');
        this.loadStats();
        this.loadPendingRequests();
      },
      error: () => this.message.error('Failed to reject request')
    });
  }

  isFollowing(userId: string): boolean {
    return this.following.some(conn => conn.following.id === userId);
  }

  getSuggestionDescription(suggestion: ConnectionSuggestion): string {
    const parts = [];
    if (suggestion.common_connections > 0) {
      parts.push(`${suggestion.common_connections} mutual connections`);
    }
    if (suggestion.common_models > 0) {
      parts.push(`${suggestion.common_models} shared models`);
    }
    if (suggestion.common_verifications > 0) {
      parts.push(`${suggestion.common_verifications} shared verifications`);
    }
    return parts.join(' • ') || 'Suggested user';
  }
}
