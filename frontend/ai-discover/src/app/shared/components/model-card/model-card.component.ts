import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';

interface Badge {
  type: string;
  label: string;
  color: string;
}

interface PerformanceSummary {
  accuracy: number;
  training_time: number;
  model_size: number;
}

@Component({
  selector: 'app-model-card',
  template: `
    <div class="bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100">
      <!-- Card Header -->
      <div class="p-6">
        <!-- Badges and Metrics -->
        <div class="flex justify-between items-start mb-4">
          <div class="flex flex-wrap gap-2">
            <nz-tag *ngFor="let badge of badges"
                    [nzColor]="badge.color"
                    class="rounded-full px-3 py-1 text-xs font-medium">
              {{ badge.label }}
            </nz-tag>
          </div>
          <div class="flex items-center space-x-4">
            <span nz-tooltip [nzTooltipTitle]="'Ratings'"
                  class="flex items-center text-yellow-500">
              <span nz-icon nzType="star" nzTheme="fill" class="text-lg"></span>
              <span class="ml-1 text-gray-600 font-medium">{{ rating_count }}</span>
            </span>
            <span nz-tooltip [nzTooltipTitle]="'Deployments'"
                  class="flex items-center text-blue-500">
              <span nz-icon nzType="cloud-server" nzTheme="outline" class="text-lg"></span>
              <span class="ml-1 text-gray-600 font-medium">{{ deployment_count }}</span>
            </span>
          </div>
        </div>

        <!-- Model Info -->
        <div class="mb-6">
          <h3 class="text-xl font-semibold text-gray-900 mb-2 line-clamp-1">
            <a [routerLink]="['/models', id]" 
               class="hover:text-blue-600 transition-colors">
              {{ name }}
            </a>
          </h3>
          <p class="text-gray-600 text-sm line-clamp-2">{{ description }}</p>
        </div>

        <!-- Creator and Framework -->
        <div class="flex justify-between items-center text-sm text-gray-500 mb-4">
          <div class="flex items-center">
            <nz-avatar nzIcon="user" [nzText]="creator_name[0]" 
                      class="bg-blue-100 text-blue-600 mr-2">
            </nz-avatar>
            <span class="font-medium text-gray-900">{{ creator_name }}</span>
          </div>
          <div class="flex items-center space-x-2">
            <div class="px-3 py-1 bg-gray-50 rounded-full">
              <span nz-icon nzType="code" class="mr-2 text-gray-400"></span>
              <span class="font-medium">{{ framework }}</span>
            </div>
            <div class="px-3 py-1 bg-gray-50 rounded-full">
              <span class="font-medium text-gray-600">{{ model_type }}</span>
            </div>
          </div>
        </div>

        <!-- Creation Info -->
        <div class="text-xs text-gray-500">
          Created: {{ formatDate(created_at) }}
          <span class="mx-2">•</span>
          Updated: {{ formatDate(updated_at) }}
        </div>
      </div>

      <!-- Performance Metrics -->
      <div *ngIf="performance_summary" 
           class="bg-gray-50 px-6 py-4 border-t border-gray-100">
        <div class="grid grid-cols-3 gap-4">
          <div class="text-center">
            <div class="text-xs text-gray-500 mb-1">Accuracy</div>
            <div class="text-sm font-semibold text-blue-600">
              {{ performance_summary.accuracy | percent:'1.0-1' }}
            </div>
          </div>
          <div class="text-center">
            <div class="text-xs text-gray-500 mb-1">Training Time</div>
            <div class="text-sm font-semibold text-blue-600">
              {{ performance_summary.training_time }}s
            </div>
          </div>
          <div class="text-center">
            <div class="text-xs text-gray-500 mb-1">Model Size</div>
            <div class="text-sm font-semibold text-blue-600">
              {{ formatSize(performance_summary.model_size) }}
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzCardModule,
    NzTagModule,
    NzToolTipModule,
    NzIconModule,
    NzAvatarModule
  ]
})
export class ModelCardComponent {
  @Input() id!: string;
  @Input() name!: string;
  @Input() description!: string;
  @Input() model_type!: string;
  @Input() framework!: string;
  @Input() creator_name!: string;
  @Input() rating_count = 0;
  @Input() deployment_count = 0;
  @Input() trending_score = 0;
  @Input() performance_summary?: PerformanceSummary;
  @Input() badges: Badge[] = [];
  @Input() created_at!: string;
  @Input() updated_at!: string;

  formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}