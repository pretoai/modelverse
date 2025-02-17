import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { PlaygroundService } from '../../services/playground.service';
import { TestHistoryItem, ModelMetadata } from '../../models/playground.models';

@Component({
  selector: 'app-history-panel',
  templateUrl: './history-panel.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ...ZORRO_MODULES
  ]
})
export class HistoryPanelComponent implements OnInit {
  @Input() model: ModelMetadata | null = null;
  @Output() selectHistory = new EventEmitter<TestHistoryItem>();

  history: TestHistoryItem[] = [];
  isLoading = false;
  error: string | null = null;

  constructor(private playgroundService: PlaygroundService) {}

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    this.isLoading = true;
    this.playgroundService.getTestHistory(this.model?.id).subscribe({
      next: (history) => {
        this.history = history;
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Failed to load history';
        this.isLoading = false;
        console.error('Error loading history:', error);
      }
    });
  }

  onHistoryItemClick(item: TestHistoryItem): void {
    this.selectHistory.emit(item);
  }

  deleteHistoryItem(id: string, event: MouseEvent): void {
    event.stopPropagation();
    this.playgroundService.deleteHistoryItem(id).subscribe({
      next: () => {
        this.history = this.history.filter(item => item.id !== id);
      },
      error: (error) => {
        console.error('Error deleting history item:', error);
      }
    });
  }

  formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleString();
  }

  truncateText(text: string, maxLength: number = 50): string {
    return text.length > maxLength
      ? text.substring(0, maxLength) + '...'
      : text;
  }
}
