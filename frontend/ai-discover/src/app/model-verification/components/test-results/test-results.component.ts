import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';

import { TestResult } from '@/app/core/interfaces/verification.interface';

@Component({
  selector: 'app-test-results',
  standalone: true,
  imports: [
    CommonModule,
    NzCardModule,
    NzGridModule,
    NzProgressModule,
    NzTableModule,
    NzTagModule,
    NzToolTipModule,
    NzButtonModule,
    NzModalModule
  ],
  template: `
    <div class="test-results">
      <!-- Summary Cards -->
      <div nz-row [nzGutter]="16">
        <div nz-col [nzSpan]="8">
          <nz-card>
            <div class="summary-stat">
              <span class="stat-label">Total Tests</span>
              <span class="stat-value">{{ totalTests }}</span>
            </div>
          </nz-card>
        </div>
        <div nz-col [nzSpan]="8">
          <nz-card>
            <div class="summary-stat">
              <span class="stat-label">Passed Tests</span>
              <span class="stat-value success">{{ passedTests }}</span>
            </div>
          </nz-card>
        </div>
        <div nz-col [nzSpan]="8">
          <nz-card>
            <div class="summary-stat">
              <span class="stat-label">Pass Rate</span>
              <span class="stat-value">
                {{ passRate | number:'1.0-1' }}%
              </span>
            </div>
          </nz-card>
        </div>
      </div>

      <!-- Results Table -->
      <nz-card class="results-table">
        <nz-table #resultsTable [nzData]="results" [nzPageSize]="10">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Value</th>
              <th>Threshold</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let result of resultsTable.data">
              <td>
                <span
                  [nzTooltip]="getMetricDescription(result.metric)"
                  nzTooltipPlacement="right"
                >
                  {{ result.metric }}
                </span>
              </td>
              <td>
                <nz-progress
                  [nzPercent]="getValueAsPercentage(result)"
                  [nzStatus]="result.passed ? 'success' : 'exception'"
                  [nzShowInfo]="false"
                ></nz-progress>
                <span class="value-label">{{ result.value | number:'1.0-4' }}</span>
              </td>
              <td>
                <span *ngIf="result.threshold">
                  {{ result.threshold | number:'1.0-4' }}
                </span>
                <span *ngIf="!result.threshold">-</span>
              </td>
              <td>
                <nz-tag [nzColor]="result.passed ? 'success' : 'error'">
                  {{ result.passed ? 'Passed' : 'Failed' }}
                </nz-tag>
              </td>
              <td>
                <button
                  nz-button
                  nzType="link"
                  *ngIf="result.details"
                  (click)="showDetails(result)"
                >
                  View Details
                </button>
              </td>
            </tr>
          </tbody>
        </nz-table>
      </nz-card>

      <!-- Performance Breakdown -->
      <nz-card class="performance-breakdown" nzTitle="Performance Breakdown">
        <div class="metric-groups">
          <div
            *ngFor="let group of metricGroups"
            class="metric-group"
            nz-row
            [nzGutter]="16"
          >
            <div nz-col [nzSpan]="24">
              <h4>{{ group.name }}</h4>
              <div class="group-metrics">
                <div
                  *ngFor="let metric of group.metrics"
                  class="metric-item"
                  [class.passed]="metric.passed"
                  [class.failed]="!metric.passed"
                >
                  <span class="metric-name">{{ metric.metric }}</span>
                  <span class="metric-value">
                    {{ metric.value | number:'1.0-4' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nz-card>
    </div>
  `,
  styles: [`
    .test-results {
      padding: 24px;
    }

    .summary-stat {
      text-align: center;

      .stat-label {
        display: block;
        color: #8c8c8c;
        font-size: 14px;
      }

      .stat-value {
        display: block;
        font-size: 24px;
        font-weight: 500;
        margin-top: 8px;

        &.success {
          color: #52c41a;
        }
      }
    }

    .results-table {
      margin-top: 24px;

      .value-label {
        margin-left: 8px;
        color: #8c8c8c;
      }
    }

    .performance-breakdown {
      margin-top: 24px;

      .metric-groups {
        .metric-group {
          margin-bottom: 24px;

          h4 {
            margin-bottom: 16px;
            color: #262626;
          }

          .group-metrics {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 16px;

            .metric-item {
              padding: 12px;
              border-radius: 4px;
              background: #f5f5f5;
              display: flex;
              justify-content: space-between;
              align-items: center;

              &.passed {
                background: #f6ffed;
                border: 1px solid #b7eb8f;
              }

              &.failed {
                background: #fff2f0;
                border: 1px solid #ffccc7;
              }

              .metric-name {
                font-weight: 500;
              }

              .metric-value {
                color: #8c8c8c;
              }
            }
          }
        }
      }
    }

    :host ::ng-deep {
      .ant-progress {
        display: inline-block;
        width: 100px;
        margin-right: 8px;
        vertical-align: middle;
      }
    }
  `]
})
export class TestResultsComponent implements OnChanges {
  @Input() results: TestResult[] = [];

  totalTests = 0;
  passedTests = 0;
  passRate = 0;
  metricGroups: { name: string; metrics: TestResult[] }[] = [];

  private metricDescriptions: Record<string, string> = {
    accuracy: 'Overall prediction accuracy on the test set',
    precision: 'Ratio of true positives to all positive predictions',
    recall: 'Ratio of true positives to all actual positives',
    f1_score: 'Harmonic mean of precision and recall',
    auc_roc: 'Area under the ROC curve',
    mae: 'Mean Absolute Error',
    mse: 'Mean Squared Error',
    rmse: 'Root Mean Squared Error'
  };

  constructor(private modal: NzModalService) {}

  ngOnChanges() {
    this.calculateMetrics();
    this.groupMetrics();
  }

  private calculateMetrics() {
    this.totalTests = this.results.length;
    this.passedTests = this.results.filter(r => r.passed).length;
    this.passRate = (this.passedTests / this.totalTests) * 100;
  }

  private groupMetrics() {
    const groups = new Map<string, TestResult[]>();

    this.results.forEach(result => {
      const groupName = this.getMetricGroup(result.metric);
      if (!groups.has(groupName)) {
        groups.set(groupName, []);
      }
      groups.get(groupName)?.push(result);
    });

    this.metricGroups = Array.from(groups.entries()).map(([name, metrics]) => ({
      name,
      metrics
    }));
  }

  getMetricDescription(metric: string): string {
    return this.metricDescriptions[metric.toLowerCase()] || 'No description available';
  }

  getValueAsPercentage(result: TestResult): number {
    if (result.threshold) {
      return (result.value / result.threshold) * 100;
    }
    return result.value * 100;
  }

  private getMetricGroup(metric: string): string {
    const lowerMetric = metric.toLowerCase();
    if (lowerMetric.includes('accuracy') || lowerMetric.includes('precision') || lowerMetric.includes('recall')) {
      return 'Classification Metrics';
    }
    if (lowerMetric.includes('error') || lowerMetric.includes('loss')) {
      return 'Error Metrics';
    }
    if (lowerMetric.includes('time') || lowerMetric.includes('latency')) {
      return 'Performance Metrics';
    }
    return 'Other Metrics';
  }

  showDetails(result: TestResult) {
    this.modal.create({
      nzTitle: `Details for ${result.metric}`,
      nzContent: `<pre>${JSON.stringify(result.details, null, 2)}</pre>`,
      nzWidth: 600,
      nzFooter: null
    });
  }
}
