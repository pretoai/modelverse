import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';

@Component({
  selector: 'app-comment-form',
  standalone: true,
  imports: [CommonModule, FormsModule, NzButtonModule, NzInputModule],
  template: `
    <div class="space-y-3">
      <textarea
        nz-input
        [(ngModel)]="content"
        [placeholder]="placeholder"
        [nzAutosize]="{ minRows: 2, maxRows: 6 }"
        class="w-full resize-none"
      ></textarea>
      
      <div class="flex justify-end space-x-2">
        <button 
          *ngIf="showCancel"
          nz-button 
          (click)="onCancel()"
          class="px-4">
          Cancel
        </button>
        <button 
          nz-button 
          nzType="primary"
          [nzLoading]="isSubmitting"
          [disabled]="!content.trim()"
          (click)="onSubmit()"
          class="px-6">
          {{ submitLabel }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class CommentFormComponent {
  @Input() placeholder = 'Write a comment...';
  @Input() submitLabel = 'Submit';
  @Input() showCancel = false;
  @Input() isSubmitting = false;
  @Input() initialContent = '';

  @Output() submit = new EventEmitter<string>();
  @Output() cancel = new EventEmitter<void>();

  content = '';

  ngOnInit(): void {
    this.content = this.initialContent;
  }

  onSubmit(): void {
    if (this.content.trim() && !this.isSubmitting) {
      this.submit.emit(this.content.trim());
      if (!this.initialContent) {
        this.content = '';
      }
    }
  }

  onCancel(): void {
    this.cancel.emit();
    if (!this.initialContent) {
      this.content = '';
    }
  }
}
