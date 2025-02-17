import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { ContributorStats } from '../../models/leaderboard.types';

@Component({
  selector: 'app-contributor-card',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzCardModule,
    NzAvatarModule,
    NzToolTipModule
  ],
  template: `
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
      <div class="flex items-center space-x-4">
        <!-- Rank -->
        <div class="flex-none w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
          <span class="text-blue-600 dark:text-blue-300 font-semibold">{{ contributor.rank }}</span>
        </div>

        <!-- Avatar and Name -->
        <div class="flex-none">
          <nz-avatar
            [nzSize]="48"
            [nzSrc]="contributor.user.avatar_url"
            [nzText]="contributor.user.username.charAt(0).toUpperCase()">
          </nz-avatar>
        </div>

        <div class="flex-grow">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
            <a [routerLink]="['/users', contributor.user.id]" class="hover:text-blue-600">
              {{ contributor.user.username }}
            </a>
          </h3>
          
          <!-- Stats -->
          <div class="flex space-x-6 mt-2 text-sm text-gray-600 dark:text-gray-400">
            <div nz-tooltip [nzTooltipTitle]="'Engagement Score'">
              <i nz-icon nzType="trophy" class="mr-1 text-yellow-500"></i>
              {{ contributor.stats.engagement_score | number:'1.0-0' }}
            </div>
            <div nz-tooltip [nzTooltipTitle]="'Total Models'">
              <i nz-icon nzType="appstore" class="mr-1"></i>
              {{ contributor.stats.total_models }}
            </div>
            <div nz-tooltip [nzTooltipTitle]="'Total Upvotes Received'">
              <i nz-icon nzType="like" class="mr-1"></i>
              {{ contributor.stats.total_upvotes_received }}
            </div>
            <div nz-tooltip [nzTooltipTitle]="'Total Comments Received'">
              <i nz-icon nzType="message" class="mr-1"></i>
              {{ contributor.stats.total_comments_received }}
            </div>
          </div>
        </div>

        <!-- Last Contribution -->
        <div class="flex-none text-sm text-gray-500 dark:text-gray-400">
          <span nz-tooltip [nzTooltipTitle]="'Last Contribution'">
            {{ contributor.last_contribution | date }}
          </span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class ContributorCardComponent {
  @Input() contributor!: ContributorStats;
}
