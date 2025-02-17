import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { Comment } from '../../services/engagement.service';
import { CommentFormComponent } from '../comment-form/comment-form.component';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';

@Component({
  selector: 'app-comment-thread',
  standalone: true,
  imports: [
    CommonModule,
    NzButtonModule,
    NzAvatarModule,
    NzDropDownModule,
    NzIconModule,
    CommentFormComponent,
    TimeAgoPipe
  ],
  template: `
    <div class="space-y-6">
      <!-- New Comment Form -->
      <app-comment-form
        *ngIf="showCommentForm"
        (submit)="onCommentSubmit($event)"
      ></app-comment-form>

      <!-- Comments List -->
      <div class="space-y-4">
        <div *ngFor="let comment of comments" class="comment-thread">
          <!-- Comment -->
          <div class="flex space-x-3">
            <nz-avatar 
              [nzSrc]="comment.user.avatar_url"
              [nzText]="comment.user.username[0].toUpperCase()"
            ></nz-avatar>
            
            <div class="flex-1 space-y-1">
              <!-- Comment Header -->
              <div class="flex items-center justify-between">
                <div class="space-x-2">
                  <span class="font-medium">{{ comment.user.username }}</span>
                  <span class="text-gray-500">·</span>
                  <span class="text-gray-500">{{ comment.created_at | timeAgo }}</span>
                  <span *ngIf="comment.is_edited" class="text-gray-500">(edited)</span>
                </div>
                
                <!-- Actions Dropdown -->
                <div *ngIf="comment.is_owner" class="relative">
                  <button 
                    nz-button 
                    nzType="text"
                    nz-dropdown 
                    [nzDropdownMenu]="menu"
                    class="flex items-center">
                    <i nz-icon nzType="more" nzTheme="outline"></i>
                  </button>
                  <nz-dropdown-menu #menu="nzDropdownMenu">
                    <ul nz-menu>
                      <li nz-menu-item (click)="onEditClick(comment)">Edit</li>
                      <li nz-menu-item nzDanger (click)="onDeleteClick(comment)">Delete</li>
                    </ul>
                  </nz-dropdown-menu>
                </div>
              </div>

              <!-- Comment Content -->
              <div *ngIf="!comment.isEditing" class="text-gray-800 dark:text-gray-200">
                {{ comment.content }}
              </div>

              <!-- Edit Form -->
              <app-comment-form
                *ngIf="comment.isEditing"
                [initialContent]="comment.content"
                [showCancel]="true"
                submitLabel="Save"
                [isSubmitting]="comment.isSubmitting || false"
                (submit)="onEditSubmit(comment, $event)"
                (cancel)="onEditCancel(comment)"
              ></app-comment-form>

              <!-- Comment Actions -->
              <div class="flex items-center space-x-4 text-sm text-gray-500">
                <button 
                  nz-button 
                  nzType="text"
                  (click)="onReplyClick(comment)"
                  class="hover:text-primary-500">
                  Reply
                </button>
                <span *ngIf="comment.reply_count > 0">
                  {{ comment.reply_count }} {{ comment.reply_count === 1 ? 'reply' : 'replies' }}
                </span>
              </div>

              <!-- Reply Form -->
              <app-comment-form
                *ngIf="comment.isReplying"
                placeholder="Write a reply..."
                submitLabel="Reply"
                [showCancel]="true"
                [isSubmitting]="comment.isSubmitting || false"
                (submit)="onReplySubmit(comment, $event)"
                (cancel)="onReplyCancel(comment)"
              ></app-comment-form>

              <!-- Nested Replies -->
              <div *ngIf="comment.replies?.length" class="mt-4 space-y-4 pl-6 border-l-2 border-gray-100 dark:border-gray-700">
                <div *ngFor="let reply of comment.replies" class="flex space-x-3">
                  <nz-avatar 
                    [nzSrc]="reply.user.avatar_url"
                    [nzText]="reply.user.username[0].toUpperCase()"
                    [nzSize]="'small'"
                  ></nz-avatar>
                  
                  <div class="flex-1 space-y-1">
                    <div class="flex items-center justify-between">
                      <div class="space-x-2">
                        <span class="font-medium">{{ reply.user.username }}</span>
                        <span class="text-gray-500">·</span>
                        <span class="text-gray-500">{{ reply.created_at | timeAgo }}</span>
                        <span *ngIf="reply.is_edited" class="text-gray-500">(edited)</span>
                      </div>
                      
                      <div *ngIf="reply.is_owner" class="relative">
                        <button 
                          nz-button 
                          nzType="text"
                          nz-dropdown 
                          [nzDropdownMenu]="replyMenu"
                          class="flex items-center">
                          <i nz-icon nzType="more" nzTheme="outline"></i>
                        </button>
                        <nz-dropdown-menu #replyMenu="nzDropdownMenu">
                          <ul nz-menu>
                            <li nz-menu-item (click)="onEditClick(reply)">Edit</li>
                            <li nz-menu-item nzDanger (click)="onDeleteClick(reply)">Delete</li>
                          </ul>
                        </nz-dropdown-menu>
                      </div>
                    </div>

                    <div *ngIf="!reply.isEditing" class="text-gray-800 dark:text-gray-200">
                      {{ reply.content }}
                    </div>

                    <app-comment-form
                      *ngIf="reply.isEditing"
                      [initialContent]="reply.content"
                      [showCancel]="true"
                      submitLabel="Save"
                      [isSubmitting]="reply.isSubmitting || false"
                      (submit)="onEditSubmit(reply, $event)"
                      (cancel)="onEditCancel(reply)"
                    ></app-comment-form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    .comment-thread {
      position: relative;
    }
  `]
})
export class CommentThreadComponent {
  @Input() modelId!: number;
  @Input() comments: (Comment & {
    isEditing?: boolean;
    isReplying?: boolean;
    isSubmitting?: boolean;
  })[] = [];
  @Input() showCommentForm = true;

  @Output() commentSubmit = new EventEmitter<{content: string}>();
  @Output() replySubmit = new EventEmitter<{parentId: number; content: string}>();
  @Output() editSubmit = new EventEmitter<{commentId: number; content: string}>();
  @Output() deleteComment = new EventEmitter<number>();

  onCommentSubmit(content: string): void {
    this.commentSubmit.emit({ content });
  }

  onReplyClick(comment: Comment): void {
    this.comments = this.comments.map(c => ({
      ...c,
      isReplying: c.id === comment.id
    }));
  }

  onReplySubmit(comment: Comment, content: string): void {
    this.replySubmit.emit({ parentId: comment.id, content });
  }

  onReplyCancel(comment: Comment): void {
    this.comments = this.comments.map(c => ({
      ...c,
      isReplying: c.id === comment.id ? false : c.isReplying
    }));
  }

  onEditClick(comment: Comment): void {
    this.comments = this.comments.map(c => ({
      ...c,
      isEditing: c.id === comment.id
    }));
  }

  onEditSubmit(comment: Comment, content: string): void {
    this.editSubmit.emit({ commentId: comment.id, content });
  }

  onEditCancel(comment: Comment): void {
    this.comments = this.comments.map(c => ({
      ...c,
      isEditing: c.id === comment.id ? false : c.isEditing
    }));
  }

  onDeleteClick(comment: Comment): void {
    this.deleteComment.emit(comment.id);
  }
}
