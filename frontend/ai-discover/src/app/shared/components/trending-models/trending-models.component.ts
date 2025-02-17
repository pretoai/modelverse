import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModelCardComponent } from '../model-card/model-card.component';
import { TrendingModelsService } from './trending-models.service';

// NG-ZORRO imports
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';

interface TrendingModel {
  id: string;
  name: string;
  description: string;
  model_type: string;
  framework: string;
  creator_name: string;
  rating_count: number;
  deployment_count: number;
  trending_score: number;
  performance_summary?: {
    accuracy: number;
    training_time: number;
    model_size: number;
  };
  badges: Array<{
    type: string;
    label: string;
    color: string;
  }>;
  created_at: string;
  updated_at: string;
}

@Component({
  selector: 'app-trending-models',
  template: `
    <div class="bg-gray-50 min-h-screen py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Header Section -->
        <div
          class="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 mb-8"
        >
          <div>
            <h2 class="text-3xl font-bold text-gray-900 tracking-tight">
              Trending Models
            </h2>
            <p class="mt-2 text-gray-600">
              Discover the most popular AI models in our community
            </p>
          </div>
          <div class="w-full sm:w-auto">
            <nz-select
              [(ngModel)]="selectedTimeframe"
              (ngModelChange)="onTimeframeChange($event)"
              class="w-full sm:w-48"
              nzBorderless
              [nzCustomTemplate]="timeframeTemplate"
            >
              <nz-option nzValue="1" nzLabel="Last 24 Hours"></nz-option>
              <nz-option nzValue="7" nzLabel="Last 7 Days"></nz-option>
              <nz-option nzValue="30" nzLabel="Last 30 Days"></nz-option>
            </nz-select>
            <ng-template #timeframeTemplate let-selected>
              <span class="flex items-center">
                <span nz-icon nzType="calendar" class="mr-2"></span>
                {{ selected.nzLabel }}
              </span>
            </ng-template>
          </div>
        </div>

        <!-- Loading State -->
        <div
          *ngIf="loading"
          class="flex justify-center items-center min-h-[400px]"
        >
          <nz-spin nzSize="large">
            <span class="text-gray-600 mt-4">Loading trending models...</span>
          </nz-spin>
        </div>

        <!-- Error State -->
        <div
          *ngIf="error"
          class="min-h-[400px] flex items-center justify-center"
        >
          <div class="text-center p-8 bg-white rounded-lg shadow-sm max-w-md">
            <span
              nz-icon
              nzType="warning"
              nzTheme="outline"
              class="text-4xl text-yellow-500 mb-4"
            ></span>
            <p class="text-gray-800 mb-4">{{ error }}</p>
            <button
              (click)="loadTrendingModels()"
              class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <span nz-icon nzType="reload" class="mr-2"></span>
              Try Again
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div
          *ngIf="!loading && !error && trendingModels.length === 0"
          class="min-h-[400px] flex items-center justify-center"
        >
          <div class="text-center p-8 bg-white rounded-lg shadow-sm max-w-md">
            <span
              nz-icon
              nzType="inbox"
              nzTheme="outline"
              class="text-4xl text-gray-400 mb-4"
            ></span>
            <h3 class="text-lg font-medium text-gray-900 mb-2">
              No Trending Models
            </h3>
            <p class="text-gray-600">
              No models found for the selected timeframe. Try adjusting your
              filters or check back later.
            </p>
          </div>
        </div>

        <!-- Models Grid -->
        <div
          *ngIf="!loading && !error && trendingModels.length > 0"
          class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn"
        >
          <app-model-card
            *ngFor="let model of trendingModels"
            [id]="model.id"
            [name]="model.name"
            [description]="model.description"
            [model_type]="model.model_type"
            [framework]="model.framework"
            [creator_name]="model.creator_name"
            [rating_count]="model.rating_count"
            [deployment_count]="model.deployment_count"
            [trending_score]="model.trending_score"
            [performance_summary]="model.performance_summary"
            [badges]="model.badges"
            [created_at]="model.created_at"
            [updated_at]="model.updated_at"
          ></app-model-card>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .animate-fadeIn {
        animation: fadeIn 0.3s ease-out;
      }
    `,
  ],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ModelCardComponent,
    NzGridModule,
    NzSpinModule,
    NzSelectModule,
    NzIconModule,
    NzButtonModule,
  ],
})
export class TrendingModelsComponent implements OnInit {
  trendingModels: TrendingModel[] = [];
  loading = false;
  error: string | null = null;
  selectedTimeframe = '7';

  constructor(private trendingModelsService: TrendingModelsService) {}

  ngOnInit() {
    this.loadTrendingModels();
  }

  onTimeframeChange(days: string) {
    this.loadTrendingModels();
  }

  loadTrendingModels() {
    this.loading = true;
    this.error = null;

    this.trendingModelsService
      .getTrendingModels(Number(this.selectedTimeframe))
      .subscribe({
        next: (response) => {
          this.trendingModels = response;
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Failed to load trending models. Please try again.';
          this.loading = false;
          console.error('Error loading trending models:', error);
        },
      });
  }
}
