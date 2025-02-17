import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-statistic-card',
  template: `
    <div class="flex flex-col items-center p-4 bg-white rounded-lg shadow-sm">
      <span class="text-3xl font-bold text-primary">{{ value }}</span>
      <span class="text-sm text-gray-600 mt-1">{{ label }}</span>
    </div>
  `
})
export class StatisticCardComponent {
  @Input() value: number = 0;
  @Input() label: string = '';
}
