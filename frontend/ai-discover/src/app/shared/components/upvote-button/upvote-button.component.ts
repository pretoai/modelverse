import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';

@Component({
  selector: 'app-upvote-button',
  standalone: true,
  imports: [CommonModule, NzButtonModule, NzIconModule, NzToolTipModule],
  template: `
    <button 
      nz-button 
      nzType="text"
      [nzLoading]="isLoading"
      [class.text-primary-500]="isUpvoted"
      nz-tooltip
      [nzTooltipTitle]="isUpvoted ? 'Remove upvote' : 'Upvote this model'"
      (click)="onUpvoteClick()"
      class="flex items-center space-x-1 hover:text-primary-500 transition-colors">
      <i nz-icon [nzType]="isUpvoted ? 'like-filled' : 'like'" nzTheme="outline"></i>
      <span class="font-medium">{{ upvoteCount }}</span>
    </button>
  `,
  styles: [`
    :host {
      display: inline-block;
    }
  `]
})
export class UpvoteButtonComponent {
  @Input() modelId!: number;
  @Input() upvoteCount = 0;
  @Input() isUpvoted = false;
  @Input() isLoading = false;
  @Output() upvoteClick = new EventEmitter<void>();

  onUpvoteClick(): void {
    if (!this.isLoading) {
      this.upvoteClick.emit();
    }
  }
}
