import { Component, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NzUploadFile } from 'ng-zorro-antd/upload';
import { NzMessageService } from 'ng-zorro-antd/message';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ApiService } from '@/app/core/services/api.service';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';
import { HttpEventType } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { ModelPreviewService } from '@/app/shared/services/model-preview.service';

@Component({
  selector: 'app-model-upload',
  templateUrl: './model-upload.component.html',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    ...ZORRO_MODULES
  ]
})
export class ModelUploadComponent implements OnDestroy {
  @Input() modelId!: string;
  @Output() uploadComplete = new EventEmitter<any>();

  uploadForm!: FormGroup;
  fileList: NzUploadFile[] = [];
  uploading = false;
  uploadProgress = 0;
  modelPreview: any = null;
  error: string | null = null;
  
  private destroy$ = new Subject<void>();

  categories = [
    'Natural Language Processing',
    'Computer Vision',
    'Speech Recognition',
    'Generative AI',
    'Recommendation Systems'
  ];

  tags = [
    'Transformer',
    'Large Language Model',
    'Open Source',
    'Fine-tuned',
    'Pre-trained'
  ];

  constructor(
    private fb: FormBuilder,
    private modelPreviewService: ModelPreviewService,
    private message: NzMessageService,
    private apiService: ApiService
  ) {
    this.initForm();
  }

  private initForm(): void {
    this.uploadForm = this.fb.group({
      name: ['', [
        Validators.required, 
        Validators.minLength(3), 
        Validators.maxLength(100)
      ]],
      description: ['', [
        Validators.required, 
        Validators.maxLength(500)
      ]],
      category: ['', Validators.required],
      tags: [[], Validators.maxLength(5)],
      version_number: ['', [
        Validators.required,
        Validators.pattern(/^\d+\.\d+\.\d+$/)
      ]],
      changelog: ['', [
        Validators.required,
        Validators.minLength(10)
      ]],
      release_notes: [''],
      is_active: [true],
      visibility: ['public', Validators.required]
    });
  }

  beforeUpload = async (file: NzUploadFile): Promise<boolean> => {
    try {
      this.validateFile(file);
      await this.previewModel(file);
      this.fileList = [file];
      this.error = null;
      return false;
    } catch (error: any) {
      this.error = error.message;
      this.message.error(error.message);
      return false;
    }
  };

  private validateFile(file: NzUploadFile): void {
    const validTypes = ['.h5', '.pt', '.pb', '.onnx', '.pkl', '.bin', 'application/zip', 'application/x-zip-compressed'];
    const isValidType = validTypes.some(ext => 
      file.name.toLowerCase().endsWith(ext)
    );
    
    if (!isValidType) {
      throw new Error(`Invalid file type. Supported types: ${validTypes.join(', ')}`);
    }
    
    const maxSize = 1024 * 1024 * 50; // 50MB
    if (file.size! > maxSize) {
      throw new Error('File size must be less than 50MB');
    }
  }

  private async previewModel(file: NzUploadFile): Promise<void> {
    try {
      this.modelPreview = await this.modelPreviewService.previewModel(file as any);
    } catch (error: any) {
      console.warn('Model preview failed:', error);
      // Don't block upload if preview fails
      this.modelPreview = null;
    }
  }

  handleUpload(): void {
    if (!this.fileList.length || !this.uploadForm.valid) {
      this.message.error('Please select a file and fill all required fields');
      return;
    }

    this.uploading = true;
    this.error = null;

    const formData = new FormData();
    const formValue = this.uploadForm.value;

    // Append form data
    formData.append('name', formValue.name);
    formData.append('description', formValue.description);
    formData.append('category', formValue.category);
    formData.append('tags', JSON.stringify(formValue.tags));
    formData.append('version_number', formValue.version_number);
    formData.append('changelog', formValue.changelog);
    formData.append('release_notes', formValue.release_notes);
    formData.append('is_active', String(formValue.is_active));
    formData.append('visibility', formValue.visibility);
    
    // Safely handle file upload
    if (this.fileList[0]) {
      formData.append('file', this.fileList[0] as any);
    }

    this.apiService.upload<any>('models/upload/', formData, {
      reportProgress: true,
      observe: 'events'
    }).subscribe({
      next: (event: any) => {
        if (event.type === HttpEventType.UploadProgress) {
          this.uploadProgress = Math.round(100 * event.loaded / event.total!);
        }
        if (event.type === HttpEventType.Response) {
          this.handleUploadSuccess(event);
        }
      },
      error: (error) => this.handleUploadError(error),
      complete: () => {
        this.uploading = false;
      }
    });
  }

  private handleUploadSuccess(response: any): void {
    this.message.success('Upload successful!');
    this.uploading = false;
    this.fileList = [];
    this.uploadForm.reset();
    this.modelPreview = null;
    this.uploadComplete.emit(response);
  }

  private handleUploadError(error: any): void {
    this.uploading = false;
    this.error = this.getErrorMessage(error);
    this.message.error(this.error);
  }

  private getErrorMessage(error: any): string {
    if (error.error?.message) {
      return error.error.message;
    }
    if (error.status === 413) {
      return 'File is too large for the server to process';
    }
    if (error.status === 415) {
      return 'File type is not supported';
    }
    return 'An unexpected error occurred during upload';
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
