import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzUploadModule, NzUploadFile } from 'ng-zorro-antd/upload';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzSpinModule } from 'ng-zorro-antd/spin';

import { VerificationService } from '@/app/core/services/verification.service';
import {
  VerificationSubmission,
  TestResult,
  VerificationCriteria
} from '@/app/core/interfaces/verification.interface';
import { environment } from '@/environments/environment';

@Component({
  selector: 'app-verification-request',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzUploadModule,
    NzStepsModule,
    NzCardModule,
    NzDividerModule,
    NzSpinModule
  ],
  template: `
    <div class="verification-request">
      <nz-card>
        <h2>Model Verification Request</h2>
        <nz-steps [nzCurrent]="currentStep">
          <nz-step nzTitle="Basic Info" nzDescription="Model details"></nz-step>
          <nz-step nzTitle="Test Results" nzDescription="Performance metrics"></nz-step>
          <nz-step nzTitle="Documentation" nzDescription="Supporting docs"></nz-step>
          <nz-step nzTitle="Review" nzDescription="Final check"></nz-step>
        </nz-steps>

        <nz-divider></nz-divider>

        <div class="step-content" [ngSwitch]="currentStep">
          <!-- Basic Info Step -->
          <div *ngSwitchCase="0">
            <form [formGroup]="basicInfoForm" (ngSubmit)="nextStep()">
              <nz-form-item>
                <nz-form-label [nzSpan]="6">Model Name</nz-form-label>
                <nz-form-control [nzSpan]="14" nzErrorTip="Please input your model name!">
                  <input nz-input formControlName="modelName" placeholder="Enter model name" />
                </nz-form-control>
              </nz-form-item>

              <nz-form-item>
                <nz-form-label [nzSpan]="6">Description</nz-form-label>
                <nz-form-control [nzSpan]="14" nzErrorTip="Please input model description!">
                  <textarea
                    nz-input
                    formControlName="description"
                    [nzAutosize]="{ minRows: 3, maxRows: 5 }"
                    placeholder="Enter model description"
                  ></textarea>
                </nz-form-control>
              </nz-form-item>

              <nz-form-item>
                <nz-form-control [nzOffset]="6" [nzSpan]="14">
                  <button nz-button nzType="primary" [disabled]="!basicInfoForm.valid">
                    Next
                  </button>
                </nz-form-control>
              </nz-form-item>
            </form>
          </div>

          <!-- Test Results Step -->
          <div *ngSwitchCase="1">
            <form [formGroup]="testResultsForm" (ngSubmit)="nextStep()">
              <div formArrayName="testResults">
                <div *ngFor="let test of testResults.controls; let i = index">
                  <div [formGroupName]="i">
                    <nz-form-item>
                      <nz-form-label [nzSpan]="6">Metric Name</nz-form-label>
                      <nz-form-control [nzSpan]="14">
                        <input nz-input formControlName="metric" placeholder="e.g., Accuracy" />
                      </nz-form-control>
                    </nz-form-item>

                    <nz-form-item>
                      <nz-form-label [nzSpan]="6">Value</nz-form-label>
                      <nz-form-control [nzSpan]="14">
                        <input
                          nz-input
                          type="number"
                          formControlName="value"
                          placeholder="Enter value"
                        />
                      </nz-form-control>
                    </nz-form-item>

                    <nz-form-item>
                      <nz-form-label [nzSpan]="6">Threshold</nz-form-label>
                      <nz-form-control [nzSpan]="14">
                        <input
                          nz-input
                          type="number"
                          formControlName="threshold"
                          placeholder="Enter threshold"
                        />
                      </nz-form-control>
                    </nz-form-item>
                  </div>
                  <nz-divider></nz-divider>
                </div>
              </div>

              <button nz-button (click)="addTestResult()">Add Test Result</button>

              <nz-form-item>
                <nz-form-control [nzOffset]="6" [nzSpan]="14">
                  <button nz-button (click)="prevStep()">Previous</button>
                  <button
                    nz-button
                    nzType="primary"
                    [disabled]="!testResultsForm.valid"
                    class="ml-2"
                  >
                    Next
                  </button>
                </nz-form-control>
              </nz-form-item>
            </form>
          </div>

          <!-- Documentation Step -->
          <div *ngSwitchCase="2">
            <form [formGroup]="documentationForm" (ngSubmit)="nextStep()">
              <nz-form-item>
                <nz-form-label [nzSpan]="6">Documentation Files</nz-form-label>
                <nz-form-control [nzSpan]="14">
                  <nz-upload
                    [nzAction]="uploadUrl"
                    [nzMultiple]="true"
                    [nzBeforeUpload]="beforeUpload"
                    (nzChange)="handleUploadChange($event)"
                  >
                    <button nz-button>
                      <i nz-icon nzType="upload"></i>
                      Upload Documentation
                    </button>
                  </nz-upload>
                </nz-form-control>
              </nz-form-item>

              <nz-form-item>
                <nz-form-label [nzSpan]="6">Additional Notes</nz-form-label>
                <nz-form-control [nzSpan]="14">
                  <textarea
                    nz-input
                    formControlName="notes"
                    [nzAutosize]="{ minRows: 3, maxRows: 5 }"
                    placeholder="Enter any additional notes"
                  ></textarea>
                </nz-form-control>
              </nz-form-item>

              <nz-form-item>
                <nz-form-control [nzOffset]="6" [nzSpan]="14">
                  <button nz-button (click)="prevStep()">Previous</button>
                  <button
                    nz-button
                    nzType="primary"
                    [disabled]="!documentationForm.valid"
                    class="ml-2"
                  >
                    Next
                  </button>
                </nz-form-control>
              </nz-form-item>
            </form>
          </div>

          <!-- Review Step -->
          <div *ngSwitchCase="3">
            <div class="review-section">
              <h3>Basic Information</h3>
              <p><strong>Model Name:</strong> {{ basicInfoForm.get('modelName')?.value }}</p>
              <p><strong>Description:</strong> {{ basicInfoForm.get('description')?.value }}</p>

              <nz-divider></nz-divider>

              <h3>Test Results</h3>
              <div *ngFor="let test of testResults.value">
                <p>
                  <strong>{{ test.metric }}:</strong> {{ test.value }}
                  (Threshold: {{ test.threshold }})
                </p>
              </div>

              <nz-divider></nz-divider>

              <h3>Documentation</h3>
              <div *ngFor="let file of uploadedFiles">
                <p>{{ file.name }}</p>
              </div>
              <p><strong>Additional Notes:</strong> {{ documentationForm.get('notes')?.value }}</p>
            </div>

            <nz-form-item>
              <nz-form-control [nzOffset]="6" [nzSpan]="14">
                <button nz-button (click)="prevStep()">Previous</button>
                <button
                  nz-button
                  nzType="primary"
                  (click)="submitRequest()"
                  [nzLoading]="isSubmitting"
                  class="ml-2"
                >
                  Submit Request
                </button>
              </nz-form-control>
            </nz-form-item>
          </div>
        </div>
      </nz-card>
    </div>
  `,
  styles: [`
    .verification-request {
      padding: 24px;
    }

    .step-content {
      margin-top: 24px;
    }

    .ml-2 {
      margin-left: 8px;
    }

    .review-section {
      margin-bottom: 24px;
    }

    :host ::ng-deep {
      .ant-upload-list {
        margin-top: 16px;
      }
    }
  `]
})
export class VerificationRequestComponent implements OnInit {
  currentStep = 0;
  isSubmitting = false;
  uploadUrl = `${environment.apiUrl}/upload`;
  uploadedFiles: NzUploadFile[] = [];

  basicInfoForm: FormGroup;
  testResultsForm: FormGroup;
  documentationForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private verificationService: VerificationService,
    private message: NzMessageService
  ) {
    this.basicInfoForm = this.fb.group({
      modelName: ['', [Validators.required]],
      description: ['', [Validators.required]]
    });

    this.testResultsForm = this.fb.group({
      testResults: this.fb.array([])
    });

    this.documentationForm = this.fb.group({
      notes: ['', [Validators.required]]
    });
  }

  ngOnInit() {
    this.addTestResult(); // Add initial test result form
  }

  get testResults() {
    return this.testResultsForm.get('testResults') as any;
  }

  addTestResult() {
    const testResult = this.fb.group({
      metric: ['', Validators.required],
      value: ['', [Validators.required, Validators.min(0)]],
      threshold: ['', [Validators.required, Validators.min(0)]]
    });

    this.testResults.push(testResult);
  }

  nextStep() {
    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  beforeUpload = (file: NzUploadFile): boolean => {
    this.uploadedFiles = this.uploadedFiles.concat(file);
    return false;
  };

  handleUploadChange(info: any) {
    if (info.file.status === 'done') {
      this.message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      this.message.error(`${info.file.name} file upload failed.`);
    }
  }

  submitRequest() {
    if (this.isSubmitting) return;

    this.isSubmitting = true;
    const submission: VerificationSubmission = {
      model_id: this.basicInfoForm.get('modelName')?.value,
      test_results: this.testResults.value,
      documentation_urls: this.uploadedFiles.map(f => f.url || ''),
      additional_notes: this.documentationForm.get('notes')?.value
    };

    this.verificationService.submitVerificationRequest(submission).subscribe({
      next: (response) => {
        this.message.success('Verification request submitted successfully');
        // TODO: Navigate to request status page
      },
      error: (error) => {
        this.message.error('Failed to submit verification request');
        console.error('Error submitting verification request:', error);
      },
      complete: () => {
        this.isSubmitting = false;
      }
    });
  }
}
