import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { ContributorCardComponent } from '../contributor-card/contributor-card.component';
import { ModelCardComponent } from '../model-card/model-card.component';
import { LeaderboardService } from '../../services/leaderboard.service';
import { ContributorStats, ModelStats } from '../../models/leaderboard.types';
import { Subject, takeUntil } from 'rxjs';

type SortOption = 'engagement' | 'models' | 'upvotes' | 'comments';

interface LeaderboardResponse<T> {
  results: T[];
  total: number;
}

@Component({
  selector: 'app-leaderboard-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTabsModule,
    NzSpinModule,
    NzEmptyModule,
    NzPaginationModule,
    ContributorCardComponent,
    ModelCardComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <nz-tabset [(nzSelectedIndex)]="activeTab" (nzSelectedIndexChange)="onTabChange($event)">
        <nz-tab nzTitle="Contributors">
          <div class="mb-6">
            <select
              [(ngModel)]="sortBy"
              (ngModelChange)="onSortChange($event)"
              class="border rounded px-3 py-2"
            >
              <option value="engagement">Engagement</option>
              <option value="models">Models</option>
              <option value="upvotes">Upvotes</option>
              <option value="comments">Comments</option>
            </select>
          </div>

          <div *ngIf="isLoading" class="flex justify-center py-8">
            <nz-spin nzSize="large"></nz-spin>
          </div>

          <div *ngIf="!isLoading && contributorData.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <app-contributor-card
              *ngFor="let contributor of contributorData"
              [contributor]="contributor"
            ></app-contributor-card>
          </div>

          <nz-empty
            *ngIf="!isLoading && contributorData.length === 0"
            [nzNotFoundContent]="'No contributors found'"
          ></nz-empty>
        </nz-tab>

        <nz-tab nzTitle="Models">
          <div class="mb-6">
            <select
              [(ngModel)]="sortBy"
              (ngModelChange)="onSortChange($event)"
              class="border rounded px-3 py-2"
            >
              <option value="engagement">Engagement</option>
              <option value="upvotes">Upvotes</option>
              <option value="comments">Comments</option>
            </select>
          </div>

          <div *ngIf="isLoading" class="flex justify-center py-8">
            <nz-spin nzSize="large"></nz-spin>
          </div>

          <div *ngIf="!isLoading && modelData.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <app-model-card
              *ngFor="let model of modelData"
              [model]="model"
            ></app-model-card>
          </div>

          <nz-empty
            *ngIf="!isLoading && modelData.length === 0"
            [nzNotFoundContent]="'No models found'"
          ></nz-empty>
        </nz-tab>
      </nz-tabset>

      <div *ngIf="totalCount > 0" class="mt-8 flex justify-center">
        <nz-pagination
          [nzTotal]="totalCount"
          [nzPageSize]="itemsPerPage"
          [nzPageIndex]="currentPage"
          (nzPageIndexChange)="onPageChange($event)"
        ></nz-pagination>
      </div>
    </div>
  `
})
export class LeaderboardPageComponent implements OnInit, OnDestroy {
  activeTab = 0;
  sortBy: SortOption = 'engagement';
  isLoading = false;
  contributorData: ContributorStats[] = [];
  modelData: ModelStats[] = [];
  totalCount = 0;
  itemsPerPage = 12;
  currentPage = 1;

  private destroy$ = new Subject<void>();

  constructor(private leaderboardService: LeaderboardService) {}

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onTabChange(index: number) {
    this.activeTab = index;
    this.currentPage = 1;
    this.loadData();
  }

  onSortChange(sort: SortOption) {
    this.sortBy = sort;
    this.currentPage = 1;
    this.loadData();
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadData();
  }

  private loadData(): void {
    this.isLoading = true;
    
    if (this.activeTab === 0) {
      this.leaderboardService.getContributors(this.currentPage, this.itemsPerPage, this.sortBy)
        .subscribe({
          next: (response: any) => {
            this.totalCount = response.total;
            this.contributorData = response.results;
            this.modelData = [];
            this.isLoading = false;
          },
          error: this.handleError.bind(this)
        });
    } else {
      this.leaderboardService.getModels(this.currentPage, this.itemsPerPage, this.sortBy)
        .subscribe({
          next: (response: any) => {
            this.totalCount = response.total;
            this.modelData = response.results;
            this.contributorData = [];
            this.isLoading = false;
          },
          error: this.handleError.bind(this)
        });
    }
  }
  
  private handleError(): void {
    this.isLoading = false;
    this.contributorData = [];
    this.modelData = [];
    this.totalCount = 0;
  }
}
