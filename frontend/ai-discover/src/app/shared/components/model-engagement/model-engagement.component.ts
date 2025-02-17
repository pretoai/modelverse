import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';

import { EngagementService, Comment, ModelEngagement } from '../../services/engagement.service';
import { UpvoteButtonComponent } from '../upvote-button/upvote-button.component';
import { CommentThreadComponent } from '../comment-thread/comment-thread.component';

@Component({
  selector: 'app-model-engagement',
  standalone: true,
  imports: [
    CommonModule,
    NzTabsModule,
    NzSpinModule,
    NzEmptyModule,
    UpvoteButtonComponent,
    CommentThreadComponent
  ],
  template: `
    <div class="model-engagement">
      <!-- Header with Upvote -->
      <div class="flex items-center justify-between mb-6">
        <h3 class="text-lg font-semibold">Model Engagement</h3>
        <app-upvote-button
          [modelId]="modelId"
          [upvoteCount]="engagement?.upvote_count || 0"
          [isUpvoted]="engagement?.is_upvoted || false"
          [isLoading]="isUpvoting"
          (upvoteClick)="onUpvoteClick()"
        ></app-upvote-button>
      </div>

      <!-- Tabs -->
      <nz-tabset>
        <!-- Comments Tab -->
        <nz-tab nzTitle="Comments ({{ engagement?.comment_count || 0 }})">
          <div class="py-4">
            <ng-container *ngIf="!isLoadingComments; else loading">
              <app-comment-thread
                *ngIf="comments.length > 0; else empty"
                [modelId]="modelId"
                [comments]="comments"
                (commentSubmit)="onCommentSubmit($event)"
                (replySubmit)="onReplySubmit($event)"
                (editSubmit)="onEditSubmit($event)"
                (deleteComment)="onDeleteComment($event)"
              ></app-comment-thread>
            </ng-container>
          </div>
        </nz-tab>

        <!-- Activity Tab -->
        <nz-tab nzTitle="Activity">
          <div class="py-4">
            <div class="space-y-4">
              <div class="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <div class="text-sm text-gray-500">Total Upvotes</div>
                  <div class="text-2xl font-semibold">{{ engagement?.upvote_count || 0 }}</div>
                </div>
                <i nz-icon nzType="like" nzTheme="outline" class="text-2xl text-primary-500"></i>
              </div>

              <div class="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <div class="text-sm text-gray-500">Total Comments</div>
                  <div class="text-2xl font-semibold">{{ engagement?.comment_count || 0 }}</div>
                </div>
                <i nz-icon nzType="message" nzTheme="outline" class="text-2xl text-primary-500"></i>
              </div>

              <div class="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <div class="text-sm text-gray-500">Engagement Score</div>
                  <div class="text-2xl font-semibold">{{ engagement?.engagement_score || 0 }}</div>
                </div>
                <i nz-icon nzType="line-chart" nzTheme="outline" class="text-2xl text-primary-500"></i>
              </div>
            </div>
          </div>
        </nz-tab>
      </nz-tabset>
    </div>

    <!-- Loading Template -->
    <ng-template #loading>
      <div class="flex justify-center py-8">
        <nz-spin nzSimple></nz-spin>
      </div>
    </ng-template>

    <!-- Empty Template -->
    <ng-template #empty>
      <div class="py-8">
        <nz-empty
          [nzNotFoundContent]="'No comments yet. Be the first to comment!'"
        ></nz-empty>
      </div>
    </ng-template>
  `,
  styles: [`
    :host {
      display: block;
    }
    .model-engagement {
      @apply p-6 bg-white dark:bg-gray-900 rounded-xl shadow-sm;
    }
  `]
})
export class ModelEngagementComponent implements OnInit, OnDestroy {
  @Input() modelId!: number;

  private destroy$ = new Subject<void>();
  
  engagement: ModelEngagement | null = null;
  comments: Comment[] = [];
  
  isUpvoting = false;
  isLoadingComments = false;

  constructor(
    private engagementService: EngagementService,
    private message: NzMessageService
  ) {}

  ngOnInit(): void {
    this.loadEngagement();
    this.loadComments();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadEngagement(): void {
    this.engagementService.getModelEngagement(this.modelId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(engagement => {
        this.engagement = engagement;
      });
  }

  private loadComments(): void {
    this.isLoadingComments = true;
    this.engagementService.getComments(this.modelId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (comments) => {
          this.comments = comments;
          this.isLoadingComments = false;
        },
        error: () => {
          this.message.error('Failed to load comments');
          this.isLoadingComments = false;
        }
      });
  }

  onUpvoteClick(): void {
    if (this.isUpvoting) return;
    
    this.isUpvoting = true;
    this.engagementService.toggleUpvote(this.modelId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isUpvoting = false;
        },
        error: () => {
          this.message.error('Failed to update upvote');
          this.isUpvoting = false;
        }
      });
  }

  onCommentSubmit(event: {content: string}): void {
    this.engagementService.createComment(this.modelId, event.content)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (comment) => {
          this.comments = [comment, ...this.comments];
          this.message.success('Comment added successfully');
        },
        error: () => {
          this.message.error('Failed to add comment');
        }
      });
  }

  onReplySubmit(event: {parentId: number; content: string}): void {
    this.engagementService.createComment(this.modelId, event.content, event.parentId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (reply) => {
          // Update the parent comment's replies
          this.comments = this.comments.map(comment => {
            if (comment.id === event.parentId) {
              return {
                ...comment,
                replies: comment.replies ? [reply, ...comment.replies] : [reply],
                reply_count: (comment.reply_count || 0) + 1
              };
            }
            return comment;
          });
          this.message.success('Reply added successfully');
        },
        error: () => {
          this.message.error('Failed to add reply');
        }
      });
  }

  onEditSubmit(event: {commentId: number; content: string}): void {
    this.engagementService.updateComment(this.modelId, event.commentId, event.content)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (updatedComment) => {
          // Update the comment in the list
          this.comments = this.comments.map(comment => 
            comment.id === event.commentId ? {...comment, ...updatedComment} : comment
          );
          this.message.success('Comment updated successfully');
        },
        error: () => {
          this.message.error('Failed to update comment');
        }
      });
  }

  onDeleteComment(commentId: number): void {
    this.engagementService.deleteComment(this.modelId, commentId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          // Remove the comment from the list
          this.comments = this.comments.filter(comment => comment.id !== commentId);
          this.message.success('Comment deleted successfully');
        },
        error: () => {
          this.message.error('Failed to delete comment');
        }
      });
  }
}
