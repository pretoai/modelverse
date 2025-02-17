import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzMenuModule } from 'ng-zorro-antd/menu';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { DiscussionCategory } from '../../models/discussion.types';

@Component({
  selector: 'app-category-sidebar',
  standalone: true,
  imports: [CommonModule, NzMenuModule, NzIconModule],
  template: `
    <ul nz-menu nzMode="inline" class="h-full">
      <li
        nz-menu-item
        [nzSelected]="!selectedCategory"
        (click)="onSelect()"
      >
        <span nz-icon nzType="home" nzTheme="outline"></span>
        <span>All Discussions</span>
      </li>

      <li nz-menu-divider></li>

      <li
        nz-menu-item
        *ngFor="let category of categories"
        [nzSelected]="category.slug === selectedCategory"
        (click)="onSelect(category.slug)"
      >
        <span nz-icon [nzType]="category.icon" nzTheme="outline"></span>
        <span>{{ category.name }}</span>
        <span class="text-gray-400 ml-2">({{ category.discussionCount }})</span>
      </li>
    </ul>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      [nz-menu] {
        border-right: none;
      }
    `
  ]
})
export class CategorySidebarComponent {
  @Input() categories: DiscussionCategory[] = [];
  @Input() selectedCategory?: string;
  @Output() categorySelect = new EventEmitter<string | undefined>();

  onSelect(category?: string) {
    this.categorySelect.emit(category);
  }
}
