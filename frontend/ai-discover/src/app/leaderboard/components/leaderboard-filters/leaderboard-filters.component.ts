import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-leaderboard-filters',
  standalone: true,
  imports: [CommonModule, NzSelectModule, NzSpaceModule, FormsModule],
  template: `
    <div class="flex justify-end">
      <nz-space>
        <div *nzSpaceItem>
          <nz-select
            [(ngModel)]="currentSort"
            (ngModelChange)="onSortChange($event)"
            [nzPlaceHolder]="'Sort by'"
            class="w-48"
          >
            <nz-option
              *ngFor="let option of sortOptions"
              [nzValue]="option.value"
              [nzLabel]="option.label"
            ></nz-option>
          </nz-select>
        </div>
      </nz-space>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
})
export class LeaderboardFiltersComponent {
  @Input() sortOptions: Array<{ label: string; value: string }> = [];
  @Input() currentSort: string = '';
  @Output() sortChange = new EventEmitter<string>();

  onSortChange(value: string) {
    this.sortChange.emit(value);
  }
}
