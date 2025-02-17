import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzCommentModule } from 'ng-zorro-antd/comment';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzMentionModule } from 'ng-zorro-antd/mention';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subscription } from 'rxjs';
import { UpvoteButtonComponent } from '@/app/shared/components/upvote-button/upvote-button.component';
import { DiscussionService } from '../../services/discussion.service';
import { Discussion, Reply } from '../../models/discussion.types';
import { MarkdownPipe } from '@/app/shared/pipes/markdown.pipe';

@Component({
  selector: 'app-discussion-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    NzCardModule,
    NzCommentModule,
    NzTagModule,
    NzSpinModule,
    NzEmptyModule,
    NzButtonModule,
    NzIconModule,
    NzMentionModule,
    UpvoteButtonComponent,
    MarkdownPipe
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <div *ngIf="discussion; else loading" class="max-w-4xl mx-auto">
        <!-- Discussion Header -->
        <div class="mb-8">
          <div class="flex items-center gap-4 mb-4">
            <a [routerLink]="['/discussions']" class="text-gray-500 hover:text-primary-500">
              <i nz-icon nzType="arrow-left" nzTheme="outline"></i>
              Back to Discussions
            </a>
          </div>

          <nz-card>
            <div class="flex gap-4">
              <!-- Upvote Button -->
              <app-upvote-button
                [modelId]="discussion.id"
                [isUpvoted]="discussion.isUpvoted"
                [upvoteCount]="discussion.upvoteCount"
                (upvoteClick)="onUpvoteClick(discussion)"
              ></app-upvote-button>

              <!-- Discussion Content -->
              <div class="flex-1">
                <h1 class="text-2xl font-semibold mb-4">{{ discussion.title }}</h1>
                
                <div class="flex items-center gap-3 mb-4 text-gray-500">
                  <nz-tag [nzColor]="'blue'">{{ discussion.category.name }}</nz-tag>
                  <span>{{ discussion.authorName }}</span>
                  <span>·</span>
                  <span>{{ discussion.createdAt | date }}</span>
                </div>

                <div class="prose max-w-none" [innerHTML]="discussion.content | markdown"></div>
              </div>
            </div>
          </nz-card>
        </div>

        <!-- Replies Section -->
        <div class="mt-8">
          <h2 class="text-xl font-semibold mb-4">
            Replies ({{ discussion.replyCount }})
          </h2>

          <!-- Reply Form -->
          <nz-card class="mb-6">
            <nz-mention
              [nzSuggestions]="mentionSuggestions"
              (nzOnSelect)="onMentionSelect($event)"
            >
              <textarea
                rows="4"
                nz-input
                nzMentionTrigger
                [(ngModel)]="replyContent"
                placeholder="Write your reply..."
                class="w-full mb-4"
              ></textarea>
            </nz-mention>

            <div class="flex justify-end">
              <button
                nz-button
                nzType="primary"
                [disabled]="!replyContent.trim()"
                (click)="onSubmitReply()"
              >
                Post Reply
              </button>
            </div>
          </nz-card>

          <!-- Replies List -->
          <div class="space-y-4">
            <nz-comment
              *ngFor="let reply of replies"
              [nzAuthor]="reply.authorName"
              [nzDatetime]="reply.createdAt || ''"
            >
              <ng-template nzContent>
                <div class="flex gap-4">
                  <app-upvote-button
                    [modelId]="reply.id"
                    [isUpvoted]="reply.isUpvoted"
                    [upvoteCount]="reply.upvoteCount"
                    (upvoteClick)="onReplyUpvoteClick(reply)"
                  ></app-upvote-button>

                  <div [innerHTML]="reply.content | markdown"></div>
                </div>
              </ng-template>
            </nz-comment>
          </div>

          <!-- Empty Replies State -->
          <nz-empty
            *ngIf="!replies.length"
            nzNotFoundContent="Be the first to reply to this discussion"
          ></nz-empty>
        </div>
      </div>
    </div>

    <!-- Loading Template -->
    <ng-template #loading>
      <div class="flex justify-center py-8">
        <nz-spin nzSize="large"></nz-spin>
      </div>
    </ng-template>
  `,
  styles: [
    `
      :host {
        display: block;
      }

      :host ::ng-deep .prose {
        @apply text-gray-800;
        
        h1, h2, h3, h4, h5, h6 {
          @apply font-semibold mt-6 mb-4;
        }
        
        p {
          @apply mb-4;
        }
        
        ul, ol {
          @apply mb-4 pl-6;
        }
        
        code {
          @apply bg-gray-100 px-1 py-0.5 rounded;
        }
        
        pre {
          @apply bg-gray-100 p-4 rounded mb-4 overflow-x-auto;
        }
        
        blockquote {
          @apply border-l-4 border-gray-200 pl-4 italic my-4;
        }
      }
    `
  ]
})
export class DiscussionDetailComponent implements OnInit, OnDestroy {
  discussion?: Discussion;
  replies: Reply[] = [];
  replyContent = '';
  mentionSuggestions: string[] = [];
  private replySubscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private discussionService: DiscussionService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDiscussion(+id);
    }

    // Subscribe to real-time reply updates
    this.replySubscription = this.discussionService.replyUpdates$.subscribe(reply => {
      this.replies = [...this.replies, reply];
      if (this.discussion) {
        this.discussion.replyCount++;
      }
    });
  }

  ngOnDestroy() {
    this.replySubscription?.unsubscribe();
  }

  loadDiscussion(id: number) {
    this.discussionService.getDiscussion(id).subscribe({
      next: (discussion) => {
        this.discussion = discussion;
        this.loadReplies();
      },
      error: () => {
        this.message.error('Failed to load discussion');
      }
    });
  }

  loadReplies() {
    if (this.discussion) {
      this.discussionService.getReplies(this.discussion.id).subscribe({
        next: (replies) => {
          this.replies = replies;
        },
        error: () => {
          this.message.error('Failed to load replies');
        }
      });
    }
  }

  onUpvoteClick(discussion: Discussion) {
    this.discussionService.upvoteDiscussion(discussion.id).subscribe({
      next: () => {
        discussion.isUpvoted = !discussion.isUpvoted;
        discussion.upvoteCount += discussion.isUpvoted ? 1 : -1;
      },
      error: () => {
        this.message.error('Failed to upvote discussion');
      }
    });
  }

  onReplyUpvoteClick(reply: Reply) {
    if (this.discussion) {
      this.discussionService.upvoteReply(this.discussion.id, reply.id).subscribe({
        next: () => {
          reply.isUpvoted = !reply.isUpvoted;
          reply.upvoteCount += reply.isUpvoted ? 1 : -1;
        },
        error: () => {
          this.message.error('Failed to upvote reply');
        }
      });
    }
  }

  onMentionSelect(value: string) {
    // Handle mention selection
  }

  onSubmitReply() {
    if (this.discussion && this.replyContent.trim()) {
      this.discussionService
        .createReply({
          discussionId: this.discussion.id,
          content: this.replyContent,
          mentions: this.extractMentions(this.replyContent)
        })
        .subscribe({
          next: () => {
            this.replyContent = '';
            this.message.success('Reply posted successfully');
          },
          error: () => {
            this.message.error('Failed to post reply');
          }
        });
    }
  }

  private extractMentions(content: string): string[] {
    const mentions = content.match(/@[\w-]+/g) || [];
    return mentions.map(mention => mention.substring(1));
  }
}
