import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { PerformanceMetrics } from '../../models/playground.models';

@Component({
  selector: 'app-performance-metrics',
  templateUrl: './performance-metrics.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ...ZORRO_MODULES
  ]
})
export class PerformanceMetricsComponent {
  @Input() metrics: PerformanceMetrics | null = null;

  getResourceColor(usage: number): string {
    if (usage < 50) return '#2ecc71';
    if (usage < 80) return '#f1c40f';
    return '#e74c3c';
  }

  formatNumber(value: number): string {
    if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 1_000) {
      return `${(value / 1_000).toFixed(1)}K`;
    }
    return value.toString();
  }
}
