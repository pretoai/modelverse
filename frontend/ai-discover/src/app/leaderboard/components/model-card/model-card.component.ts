import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { ModelStats } from '../../models/leaderboard.types';

@Component({
  selector: 'app-model-card',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzCardModule,
    NzToolTipModule
  ],
  template: `
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4">
      <div class="flex items-center space-x-4">
        <!-- Rank -->
        <div class="flex-none w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900 flex items-center justify-center">
          <span class="text-purple-600 dark:text-purple-300 font-semibold">{{ model.rank }}</span>
        </div>

        <!-- Model Info -->
        <div class="flex-grow">
          <div class="flex items-center space-x-2">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
              <a [routerLink]="['/models', model.id]" class="hover:text-purple-600">
                {{ model.name }}
              </a>
            </h3>
            <span class="text-sm text-gray-500 dark:text-gray-400">
              by
              <a [routerLink]="['/users', model.creator.id]" class="hover:text-blue-600">
                {{ model.creator.username }}
              </a>
            </span>
          </div>

          <!-- Stats -->
          <div class="flex space-x-6 mt-2 text-sm text-gray-600 dark:text-gray-400">
            <div nz-tooltip [nzTooltipTitle]="'Engagement Score'">
              <i nz-icon nzType="trophy" class="mr-1 text-yellow-500"></i>
              {{ model.stats.engagement_score | number:'1.0-0' }}
            </div>
            <div nz-tooltip [nzTooltipTitle]="'Upvotes'">
              <i nz-icon nzType="like" class="mr-1"></i>
              {{ model.stats.upvote_count }}
            </div>
            <div nz-tooltip [nzTooltipTitle]="'Comments'">
              <i nz-icon nzType="message" class="mr-1"></i>
              {{ model.stats.comment_count }}
            </div>
          </div>
        </div>

        <!-- Performance Metrics -->
        <div class="flex-none">
          <div class="flex items-center space-x-2">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Performance:</span>
            <div class="px-2 py-1 rounded bg-green-100 dark:bg-green-900">
              <span class="text-green-700 dark:text-green-300 text-sm font-medium">
                {{ getPerformanceLabel(model.stats.engagement_score) }}
              </span>
            </div>
          </div>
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
export class ModelCardComponent {
  @Input() model!: ModelStats;

  getPerformanceLabel(score: number): string {
    if (score >= 1000) return 'Exceptional';
    if (score >= 500) return 'Outstanding';
    if (score >= 100) return 'Good';
    return 'Getting Started';
  }
}
