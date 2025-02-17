import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzMessageService } from 'ng-zorro-antd/message';
import { DiscussionService } from '../../services/discussion.service';
import { DiscussionCategory } from '../../models/discussion.types';

@Component({
  selector: 'app-discussion-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzSelectModule,
    NzButtonModule,
    NzCardModule
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <div class="max-w-3xl mx-auto">
        <div class="flex items-center gap-4 mb-6">
          <a [routerLink]="['/discussions']" class="text-gray-500 hover:text-primary-500">
            <i nz-icon nzType="arrow-left" nzTheme="outline"></i>
            Back to Discussions
          </a>
        </div>

        <nz-card>
          <h1 class="text-2xl font-semibold mb-6">Start a New Discussion</h1>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" nz-form nzLayout="vertical">
            <!-- Title -->
            <nz-form-item>
              <nz-form-label nzRequired>Title</nz-form-label>
              <nz-form-control nzErrorTip="Please enter a title">
                <input
                  nz-input
                  formControlName="title"
                  placeholder="What would you like to discuss?"
                />
              </nz-form-control>
            </nz-form-item>

            <!-- Category -->
            <nz-form-item>
              <nz-form-label nzRequired>Category</nz-form-label>
              <nz-form-control nzErrorTip="Please select a category">
                <nz-select
                  formControlName="categoryId"
                  nzPlaceHolder="Select a category"
                >
                  <nz-option
                    *ngFor="let category of categories"
                    [nzValue]="category.id"
                    [nzLabel]="category.name"
                  ></nz-option>
                </nz-select>
              </nz-form-control>
            </nz-form-item>

            <!-- Content -->
            <nz-form-item>
              <nz-form-label nzRequired>Content</nz-form-label>
              <nz-form-control nzErrorTip="Please enter content">
                <textarea
                  nz-input
                  formControlName="content"
                  [nzAutosize]="{ minRows: 6, maxRows: 12 }"
                  placeholder="Describe your discussion topic..."
                ></textarea>
              </nz-form-control>
            </nz-form-item>

            <!-- Tags -->
            <nz-form-item>
              <nz-form-label>Tags</nz-form-label>
              <nz-form-control>
                <nz-select
                  formControlName="tags"
                  nzMode="tags"
                  nzPlaceHolder="Add relevant tags"
                >
                </nz-select>
              </nz-form-control>
            </nz-form-item>

            <!-- Submit Button -->
            <div class="flex justify-end">
              <button
                nz-button
                nzType="primary"
                type="submit"
                [disabled]="form.invalid || form.pristine"
                [nzLoading]="isSubmitting"
              >
                Create Discussion
              </button>
            </div>
          </form>
        </nz-card>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `
  ]
})
export class DiscussionFormComponent implements OnInit {
  form: FormGroup;
  categories: DiscussionCategory[] = [];
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private discussionService: DiscussionService,
    private router: Router,
    private message: NzMessageService
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(10)]],
      categoryId: [null, Validators.required],
      content: ['', [Validators.required, Validators.minLength(30)]],
      tags: [[]]
    });
  }

  ngOnInit() {
    this.discussionService.getCategories().subscribe(categories => {
      this.categories = categories;
    });
  }

  onSubmit() {
    if (this.form.valid) {
      this.isSubmitting = true;
      // TODO: Implement createDiscussion in service
      // this.discussionService
      //   .createDiscussion(this.form.value)
      //   .subscribe({
      //     next: (discussion) => {
      //       this.message.success('Discussion created successfully');
      //       this.router.navigate(['/discussions', discussion.id]);
      //     },
      //     error: (error) => {
      //       this.message.error('Failed to create discussion');
      //       this.isSubmitting = false;
      //     }
      //   });
    } else {
      Object.values(this.form.controls).forEach(control => {
        if (control.invalid) {
          control.markAsTouched();
        }
      });
    }
  }
}
