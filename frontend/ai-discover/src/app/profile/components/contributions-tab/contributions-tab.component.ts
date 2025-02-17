import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { RouterModule } from '@angular/router';
import { ProfileService } from '../../services/profile.service';

interface Contribution {
  id: number;
  type: 'discussion' | 'reply' | 'model';
  title: string;
  content: string;
  createdAt: string;
  upvotes: number;
  link: string;
}

@Component({
  selector: 'app-contributions-tab',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzTableModule,
    NzTagModule,
    NzIconModule,
    NzEmptyModule
  ],
  template: `
    <div class="p-6">
      <nz-table
        #contributionsTable
        [nzData]="contributions"
        [nzPageSize]="10"
        [nzLoading]="isLoading"
      >
        <thead>
          <tr>
            <th>Type</th>
            <th>Title</th>
            <th>Created</th>
            <th>Upvotes</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let item of contributionsTable.data">
            <td>
              <nz-tag [nzColor]="getTypeColor(item.type)">
                <i nz-icon [nzType]="getTypeIcon(item.type)"></i>
                {{ item.type | titlecase }}
              </nz-tag>
            </td>
            <td>
              <a [routerLink]="[item.link]" class="text-blue-600 hover:underline">
                {{ item.title }}
              </a>
              <p class="text-gray-600 text-sm mt-1 line-clamp-2">
                {{ item.content }}
              </p>
            </td>
            <td>{{ item.createdAt | date }}</td>
            <td>
              <div class="flex items-center space-x-1">
                <i nz-icon nzType="like" nzTheme="outline"></i>
                <span>{{ item.upvotes }}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </nz-table>

      <nz-empty
        *ngIf="contributions.length === 0 && !isLoading"
        [nzNotFoundContent]="'No contributions yet'"
      ></nz-empty>
    </div>
  `
})
export class ContributionsTabComponent implements OnInit {
  contributions: Contribution[] = [];
  isLoading = true;

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    this.loadContributions();
  }

  async loadContributions() {
    try {
      this.isLoading = true;
      this.contributions = await this.profileService.getContributions().toPromise();
    } catch (error) {
      console.error('Failed to load contributions:', error);
    } finally {
      this.isLoading = false;
    }
  }

  getTypeColor(type: string): string {
    const colors = {
      discussion: 'blue',
      reply: 'green',
      model: 'purple'
    };
    return colors[type] || 'default';
  }

  getTypeIcon(type: string): string {
    const icons = {
      discussion: 'message',
      reply: 'comment',
      model: 'robot'
    };
    return icons[type] || 'file';
  }
}
