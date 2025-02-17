import { Component, Input, Output, EventEmitter } from '@angular/core';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AIModel } from '@/app/shared/models/ai-model.model';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-model-list',
  templateUrl: './model-list.component.html',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ...ZORRO_MODULES],
})
export class ModelListComponent {
  @Input() models: AIModel[] = [];
  @Input() loading = false;
  @Input() viewMode: 'grid' | 'list' = 'grid';
  @Input() total = 0;
  @Input() pageIndex = 1;
  @Input() pageSize = 12;

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageIndexChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();
  @Output() modelDownload = new EventEmitter<AIModel>();
  @Output() modelView = new EventEmitter<AIModel>();
  // Table configuration
  tableColumns = [
    { title: 'Name', key: 'name', sortOrder: null },
    { title: 'Framework', key: 'framework', sortOrder: null },
    { title: 'Rating', key: 'rating', sortOrder: null },
    { title: 'Downloads', key: 'downloads', sortOrder: null },
    { title: 'Actions', key: 'actions', sortOrder: null },
  ];

  onPageChange(page: number): void {
    this.pageIndex = page;
    this.pageChange.emit(page);
    this.pageIndexChange.emit(page);
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageSizeChange.emit(size);
  }

  onDownloadClick(model: AIModel, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.modelDownload.emit(model);
  }

  onViewClick(model: AIModel): void {
    this.modelView.emit(model);
  }
}
