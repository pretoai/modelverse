import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-profile-edit-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzModalModule
  ],
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div class="bg-white rounded-lg p-6 w-full max-w-2xl">
        <h2 class="text-2xl font-semibold mb-6">Edit Profile</h2>

        <form [formGroup]="profileForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <nz-form-item>
            <nz-form-label [nzSpan]="24">Display Name</nz-form-label>
            <nz-form-control [nzSpan]="24" nzErrorTip="Please enter your display name">
              <input nz-input formControlName="displayName" placeholder="Enter your display name" />
            </nz-form-control>
          </nz-form-item>

          <nz-form-item>
            <nz-form-label [nzSpan]="24">Bio</nz-form-label>
            <nz-form-control [nzSpan]="24">
              <textarea
                nz-input
                formControlName="bio"
                [nzAutosize]="{ minRows: 3, maxRows: 5 }"
                placeholder="Tell us about yourself"
              ></textarea>
            </nz-form-control>
          </nz-form-item>

          <nz-form-item>
            <nz-form-label [nzSpan]="24">Location</nz-form-label>
            <nz-form-control [nzSpan]="24">
              <input nz-input formControlName="location" placeholder="Your location" />
            </nz-form-control>
          </nz-form-item>

          <div class="space-y-4">
            <h3 class="text-lg font-medium">Social Links</h3>
            
            <nz-form-item>
              <nz-form-label [nzSpan]="24">GitHub</nz-form-label>
              <nz-form-control [nzSpan]="24" [nzErrorTip]="urlErrorTpl">
                <input nz-input formControlName="githubUrl" placeholder="https://github.com/username" />
              </nz-form-control>
            </nz-form-item>

            <nz-form-item>
              <nz-form-label [nzSpan]="24">LinkedIn</nz-form-label>
              <nz-form-control [nzSpan]="24" [nzErrorTip]="urlErrorTpl">
                <input nz-input formControlName="linkedinUrl" placeholder="https://linkedin.com/in/username" />
              </nz-form-control>
            </nz-form-item>

            <nz-form-item>
              <nz-form-label [nzSpan]="24">Twitter</nz-form-label>
              <nz-form-control [nzSpan]="24" [nzErrorTip]="urlErrorTpl">
                <input nz-input formControlName="twitterUrl" placeholder="https://twitter.com/username" />
              </nz-form-control>
            </nz-form-item>

            <nz-form-item>
              <nz-form-label [nzSpan]="24">Personal Website</nz-form-label>
              <nz-form-control [nzSpan]="24" [nzErrorTip]="urlErrorTpl">
                <input nz-input formControlName="websiteUrl" placeholder="https://yourwebsite.com" />
              </nz-form-control>
            </nz-form-item>
          </div>

          <div class="flex justify-end space-x-4">
            <button nz-button (click)="onCancel()">Cancel</button>
            <button
              nz-button
              nzType="primary"
              type="submit"
              [disabled]="!profileForm.valid || isSaving"
              [nzLoading]="isSaving"
            >
              Save Changes
            </button>
          </div>
        </form>

        <ng-template #urlErrorTpl let-control>
          <ng-container *ngIf="control.hasError('pattern')">
            Please enter a valid URL
          </ng-container>
        </ng-template>
      </div>
    </div>
  `
})
export class ProfileEditFormComponent implements OnInit {
  @Input() profile: any;
  @Output() saved = new EventEmitter<any>();
  @Output() cancelled = new EventEmitter<void>();

  profileForm: FormGroup;
  isSaving = false;

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private message: NzMessageService
  ) {
    this.profileForm = this.fb.group({
      displayName: ['', [Validators.required]],
      bio: [''],
      location: [''],
      githubUrl: ['', [Validators.pattern('https?://.*')]],
      linkedinUrl: ['', [Validators.pattern('https?://.*')]],
      twitterUrl: ['', [Validators.pattern('https?://.*')]],
      websiteUrl: ['', [Validators.pattern('https?://.*')]]
    });
  }

  ngOnInit() {
    if (this.profile) {
      this.profileForm.patchValue(this.profile);
    }
  }

  async onSubmit() {
    if (this.profileForm.valid) {
      this.isSaving = true;
      try {
        const updatedProfile = await this.profileService
          .updateProfile(this.profileForm.value)
          .toPromise();
        this.saved.emit(updatedProfile);
      } catch (error) {
        this.message.error('Failed to update profile');
      } finally {
        this.isSaving = false;
      }
    }
  }

  onCancel() {
    this.cancelled.emit();
  }
}
