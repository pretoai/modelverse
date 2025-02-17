import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSpaceModule } from 'ng-zorro-antd/space';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { CategorySidebarComponent } from '../category-sidebar/category-sidebar.component';
import { DiscussionService } from '../../services/discussion.service';
import { Discussion, DiscussionSortOption, DiscussionState, PaginatedDiscussionResponse } from '../../models/discussion.types';
import { UpvoteButtonComponent } from '@/app/shared/components/upvote-button/upvote-button.component';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-discussion-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    NzCardModule,
    NzEmptyModule,
    NzSpinModule,
    NzTagModule,
    NzSpaceModule,
    NzGridModule,
    NzPaginationModule,
    NzSelectModule,
    NzButtonModule,
    CategorySidebarComponent,
    UpvoteButtonComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <div class="flex gap-6">
        <!-- Sidebar -->
        <app-category-sidebar
          class="w-64 hidden md:block"
          [categories]="state.categories"
          [selectedCategory]="state.selectedCategory"
          (categorySelect)="onCategorySelect($event)"
        ></app-category-sidebar>

        <!-- Main Content -->
        <div class="flex-1">
          <!-- Sort Controls -->
          <div class="mb-4 flex justify-between items-center">
            <h1 class="text-2xl font-semibold">Discussions</h1>
            <nz-space>
              <nz-select
                *nzSpaceItem
                [(ngModel)]="sortBy"
                (ngModelChange)="onSortChange($event)"
                class="w-32"
              >
                <nz-option nzValue="latest" nzLabel="Latest"></nz-option>
                <nz-option nzValue="most_upvoted" nzLabel="Most Upvoted"></nz-option>
                <nz-option nzValue="most_discussed" nzLabel="Most Discussed"></nz-option>
              </nz-select>

              <button
                *nzSpaceItem
                nz-button
                nzType="primary"
                routerLink="/discussions/new"
              >
                New Discussion
              </button>
            </nz-space>
          </div>

          <!-- Discussion List -->
          <ng-container *ngIf="state$ | async as state">
            <div *ngIf="!state.isLoading; else loadingTpl">
              <div *ngIf="state.discussions.length > 0; else emptyTpl">
                <div class="grid gap-4">
                  <nz-card *ngFor="let discussion of state.discussions">
                    <div class="flex gap-4">
                      <app-upvote-button
                        [modelId]="discussion.id"
                        [upvoteCount]="discussion.upvoteCount"
                        [isUpvoted]="discussion.isUpvoted"
                        (upvoteClick)="onUpvoteClick(discussion)"
                      ></app-upvote-button>
                      <div class="flex-1">
                        <a
                          [routerLink]="['/discussions', discussion.id]"
                          class="text-lg font-medium hover:text-primary-500"
                        >
                          {{ discussion.title }}
                        </a>
                        <div class="mt-2 text-gray-600">
                          {{ discussion.content | slice:0:200 }}...
                        </div>
                        <div class="mt-2 flex items-center gap-4">
                          <span class="text-sm text-gray-500">
                            by {{ discussion.authorName }}
                          </span>
                          <span class="text-sm text-gray-500">
                            {{ discussion.createdAt | date }}
                          </span>
                          <nz-tag *ngFor="let tag of discussion.tags">
                            {{ tag }}
                          </nz-tag>
                        </div>
                      </div>
                    </div>
                  </nz-card>
                </div>

                <div *ngIf="state.total > 0" class="mt-8 flex justify-center">
                  <nz-pagination
                    [nzTotal]="state.total"
                    [nzPageSize]="state.pageSize"
                    [nzPageIndex]="state.page"
                    (nzPageIndexChange)="onPageChange($event)"
                  ></nz-pagination>
                </div>
              </div>
            </div>
          </ng-container>
        </div>
      </div>
    </div>

    <ng-template #loadingTpl>
      <div class="flex justify-center py-8">
        <nz-spin nzSize="large"></nz-spin>
      </div>
    </ng-template>

    <ng-template #emptyTpl>
      <nz-empty
        [nzNotFoundContent]="'No discussions found'"
      ></nz-empty>
    </ng-template>
  `
})
export class DiscussionListComponent implements OnInit, OnDestroy {
  state$ = new BehaviorSubject<DiscussionState>({
    discussions: [],
    categories: [],
    isLoading: false,
    selectedCategory: undefined,
    sortBy: 'latest',
    page: 1,
    pageSize: 10,
    total: 0
  });

  get state(): DiscussionState {
    return this.state$.value;
  }

  sortBy: DiscussionSortOption = 'latest';

  constructor(private discussionService: DiscussionService) {}

  ngOnInit() {
    this.loadDiscussions();
  }

  ngOnDestroy() {
    this.state$.complete();
  }

  onCategorySelect(category: any) {
    this.state$.next({
      ...this.state,
      selectedCategory: category,
      page: 1
    });
    this.loadDiscussions();
  }

  onSortChange(sort: DiscussionSortOption) {
    this.sortBy = sort;
    this.state$.next({
      ...this.state,
      sortBy: sort,
      page: 1
    });
    this.loadDiscussions();
  }

  onPageChange(page: number) {
    this.state$.next({
      ...this.state,
      page
    });
    this.loadDiscussions();
  }

  onUpvoteClick(discussion: Discussion) {
    this.discussionService.upvoteDiscussion(discussion.id).subscribe({
      next: () => this.loadDiscussions(),
      error: () => {}
    });
  }

  private loadDiscussions() {
    this.state$.next({ ...this.state, isLoading: true });
    
    this.discussionService
      .getDiscussions(
        this.state.selectedCategory,
        this.state.sortBy,
        this.state.page,
        this.state.pageSize
      )
      .subscribe({
        next: (response: PaginatedDiscussionResponse) => {
          this.state$.next({
            ...this.state,
            discussions: response.discussions,
            total: response.total,
            isLoading: false
          });
        },
        error: () => {
          this.state$.next({
            ...this.state,
            discussions: [],
            isLoading: false
          });
        }
      });
  }
}
