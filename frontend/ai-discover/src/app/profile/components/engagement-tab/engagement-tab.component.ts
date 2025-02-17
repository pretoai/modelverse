import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { FormsModule } from '@angular/forms';
import { ProfileService } from '../../services/profile.service';

// Import Chart.js
import { Chart, ChartConfiguration } from 'chart.js';
import { registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-engagement-tab',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzCardModule,
    NzGridModule,
    NzSelectModule,
    NzSpinModule
  ],
  template: `
    <div class="p-6">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-lg font-medium">Engagement Overview</h3>
        <nz-select
          [(ngModel)]="selectedPeriod"
          (ngModelChange)="onPeriodChange($event)"
          class="w-32"
        >
          <nz-option nzValue="7" nzLabel="Last 7 days"></nz-option>
          <nz-option nzValue="30" nzLabel="Last 30 days"></nz-option>
          <nz-option nzValue="90" nzLabel="Last 90 days"></nz-option>
        </nz-select>
      </div>

      <div nz-row [nzGutter]="16">
        <div nz-col [nzSpan]="12">
          <nz-card>
            <h4>Activity Overview</h4>
            <canvas #activityChart></canvas>
          </nz-card>
        </div>
        <div nz-col [nzSpan]="12">
          <nz-card>
            <h4>Engagement Metrics</h4>
            <canvas #engagementChart></canvas>
          </nz-card>
        </div>
      </div>

      <div class="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <nz-card>
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">
              {{ totalDiscussions }}
            </div>
            <div class="text-sm text-gray-600">Discussions Created</div>
          </div>
        </nz-card>

        <nz-card>
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">
              {{ totalReplies }}
            </div>
            <div class="text-sm text-gray-600">Replies Posted</div>
          </div>
        </nz-card>

        <nz-card>
          <div class="text-center">
            <div class="text-2xl font-bold text-purple-600">
              {{ totalUpvotesGiven }}
            </div>
            <div class="text-sm text-gray-600">Upvotes Given</div>
          </div>
        </nz-card>

        <nz-card>
          <div class="text-center">
            <div class="text-2xl font-bold text-orange-600">
              {{ totalUpvotesReceived }}
            </div>
            <div class="text-sm text-gray-600">Upvotes Received</div>
          </div>
        </nz-card>
      </div>
    </div>
  `
})
export class EngagementTabComponent implements OnInit {
  selectedPeriod = '30';
  activityChart: Chart;
  engagementChart: Chart;
  isLoading = true;

  // Summary stats
  totalDiscussions = 0;
  totalReplies = 0;
  totalUpvotesGiven = 0;
  totalUpvotesReceived = 0;

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    this.loadEngagementData();
  }

  async loadEngagementData() {
    try {
      this.isLoading = true;
      const data = await this.profileService
        .getEngagement(Number(this.selectedPeriod))
        .toPromise();

      this.updateSummaryStats(data);
      this.initializeCharts(data);
    } catch (error) {
      console.error('Failed to load engagement data:', error);
    } finally {
      this.isLoading = false;
    }
  }

  updateSummaryStats(data: any[]) {
    this.totalDiscussions = data.reduce((sum, day) => sum + day.discussions_created, 0);
    this.totalReplies = data.reduce((sum, day) => sum + day.replies_posted, 0);
    this.totalUpvotesGiven = data.reduce((sum, day) => sum + day.upvotes_given, 0);
    this.totalUpvotesReceived = data.reduce((sum, day) => sum + day.upvotes_received, 0);
  }

  initializeCharts(data: any[]) {
    const dates = data.map(day => day.date);
    
    // Activity Chart
    const activityCtx = document.getElementById('activityChart') as HTMLCanvasElement;
    this.activityChart = new Chart(activityCtx, {
      type: 'line',
      data: {
        labels: dates,
        datasets: [
          {
            label: 'Discussions',
            data: data.map(day => day.discussions_created),
            borderColor: 'rgb(59, 130, 246)',
            tension: 0.1
          },
          {
            label: 'Replies',
            data: data.map(day => day.replies_posted),
            borderColor: 'rgb(34, 197, 94)',
            tension: 0.1
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });

    // Engagement Chart
    const engagementCtx = document.getElementById('engagementChart') as HTMLCanvasElement;
    this.engagementChart = new Chart(engagementCtx, {
      type: 'line',
      data: {
        labels: dates,
        datasets: [
          {
            label: 'Upvotes Given',
            data: data.map(day => day.upvotes_given),
            borderColor: 'rgb(168, 85, 247)',
            tension: 0.1
          },
          {
            label: 'Upvotes Received',
            data: data.map(day => day.upvotes_received),
            borderColor: 'rgb(249, 115, 22)',
            tension: 0.1
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  onPeriodChange(period: string) {
    this.selectedPeriod = period;
    this.loadEngagementData();
  }

  ngOnDestroy() {
    if (this.activityChart) {
      this.activityChart.destroy();
    }
    if (this.engagementChart) {
      this.engagementChart.destroy();
    }
  }
}
