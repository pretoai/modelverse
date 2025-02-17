import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ModelVerificationService } from '../../services/model-verification.service';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSpinModule } from 'ng-zorro-antd/spin';

@Component({
  selector: 'app-verification-request-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzSpinModule
  ],
  template: `
    <div class="max-w-2xl mx-auto p-6">
      <h2 class="text-2xl font-semibold mb-6">Request Model Verification</h2>
      
      <form [formGroup]="verificationForm" (ngSubmit)="onSubmit()" class="space-y-6">
        <nz-form-item>
          <nz-form-label [nzSpan]="24">Company Name</nz-form-label>
          <nz-form-control [nzSpan]="24" nzErrorTip="Please enter your company name">
            <input nz-input formControlName="companyName" placeholder="Enter company name" />
          </nz-form-control>
        </nz-form-item>

        <nz-form-item>
          <nz-form-label [nzSpan]="24">Company Website</nz-form-label>
          <nz-form-control [nzSpan]="24" [nzErrorTip]="websiteErrorTpl">
            <input nz-input formControlName="website" placeholder="https://example.com" />
            <ng-template #websiteErrorTpl let-control>
              <ng-container *ngIf="control.hasError('required')">
                Please enter your company website
              </ng-container>
              <ng-container *ngIf="control.hasError('pattern')">
                Please enter a valid URL
              </ng-container>
            </ng-template>
          </nz-form-control>
        </nz-form-item>

        <nz-form-item>
          <nz-form-label [nzSpan]="24">Model Link</nz-form-label>
          <nz-form-control [nzSpan]="24" [nzErrorTip]="modelLinkErrorTpl">
            <input nz-input formControlName="modelLink" placeholder="Link to your model" />
            <ng-template #modelLinkErrorTpl let-control>
              <ng-container *ngIf="control.hasError('required')">
                Please enter your model link
              </ng-container>
              <ng-container *ngIf="control.hasError('pattern')">
                Please enter a valid URL
              </ng-container>
            </ng-template>
          </nz-form-control>
        </nz-form-item>

        <nz-form-item>
          <nz-form-label [nzSpan]="24">Justification</nz-form-label>
          <nz-form-control [nzSpan]="24" nzErrorTip="Please provide a justification">
            <textarea 
              nz-input 
              formControlName="justification" 
              [nzAutosize]="{ minRows: 4, maxRows: 8 }"
              placeholder="Why should your model be verified? Please provide details about its capabilities, use cases, and any relevant metrics."
            ></textarea>
          </nz-form-control>
        </nz-form-item>

        <div class="flex justify-end">
          <button 
            nz-button 
            nzType="primary" 
            [nzLoading]="isSubmitting" 
            [disabled]="!verificationForm.valid || isSubmitting"
          >
            Submit Request
          </button>
        </div>
      </form>
    </div>
  `
})
export class VerificationRequestFormComponent implements OnInit {
  verificationForm!: FormGroup;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private modelVerificationService: ModelVerificationService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.verificationForm = this.fb.group({
      companyName: ['', [Validators.required]],
      website: ['', [
        Validators.required,
        Validators.pattern('https?://.*')
      ]],
      modelLink: ['', [
        Validators.required,
        Validators.pattern('https?://.*')
      ]],
      justification: ['', [Validators.required, Validators.minLength(100)]]
    });
  }

  async onSubmit() {
    if (this.verificationForm.valid) {
      this.isSubmitting = true;
      try {
        await this.modelVerificationService.submitVerificationRequest(
          this.verificationForm.value
        ).toPromise();
        
        this.message.success('Verification request submitted successfully!');
        this.verificationForm.reset();
      } catch (error) {
        this.message.error('Failed to submit verification request. Please try again.');
      } finally {
        this.isSubmitting = false;
      }
    }
  }
}
