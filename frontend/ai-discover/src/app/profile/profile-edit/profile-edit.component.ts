import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { Store } from '@ngrx/store';
import { HttpClient } from '@angular/common/http';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzUploadFile } from 'ng-zorro-antd/upload';
import { LoggingService } from '../../core/services/logging.service';
import { UserProfile } from '../../shared/models/user-profile.model';
import { AppState } from '../../core/store/app.state';
import { selectUser } from '../../core/store/app.selectors';
import { takeUntil, map, catchError } from 'rxjs/operators';
import { Subject, of } from 'rxjs';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { NzFileToDataUrlPipe } from '../../shared/pipes/nz-file-to-data-url.pipe';

@Component({
  selector: 'app-profile-edit',
  templateUrl: './profile-edit.component.html',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    NzFileToDataUrlPipe,
    ...ZORRO_MODULES
  ]
})
export class ProfileEditComponent implements OnInit, OnDestroy {
  profileForm: FormGroup;
  currentUser: UserProfile | null = null;
  avatarFile: NzUploadFile | null = null;
  uploading = false;
  private destroy$ = new Subject<void>();

  // Add skill categories
  skillCategories = [
    'Machine Learning',
    'Deep Learning',
    'Natural Language Processing',
    'Computer Vision',
    'Data Science',
    'MLOps',
    'AI Ethics',
    'Reinforcement Learning',
    'Neural Networks',
    'Other'
  ];

  constructor(
    private fb: FormBuilder,
    private store: Store<AppState>,
    private http: HttpClient,
    private loggingService: LoggingService,
    private messageService: NzMessageService
  ) {
    this.profileForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.minLength(2)]],
      last_name: ['', [Validators.required, Validators.minLength(2)]],
      bio: ['', Validators.maxLength(500)],
      skills: this.fb.array([]),
      interests: this.fb.array([]),
      location: [''],
      website: ['', Validators.pattern(/^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/)],
      github_username: [''],
      linkedin_profile: ['', Validators.pattern(/^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?$/)]
    });
  }

  ngOnInit(): void {
    this.store.select(selectUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        if (user) {
          this.currentUser = user;
          this.profileForm.patchValue({
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            bio: user.bio || '',
            skills: user.skills || [],
            interests: user.interests || [],
            location: user.location || '',
            website: user.website || '',
            github_username: user.github_username || '',
            linkedin_profile: user.linkedin_profile || ''
          });
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  updateProfile(): void {
    if (this.profileForm.valid) {
      const updatedProfile: Partial<UserProfile> = {
        ...this.profileForm.value,
        created_at: this.currentUser?.created_at || new Date(),
        updated_at: new Date()
      };

      this.http.put<UserProfile>('profile', updatedProfile).pipe(
        takeUntil(this.destroy$),
        map(updatedUser => {
          // Ensure all properties are present
          return {
            ...updatedUser,
            first_name: updatedUser.first_name || '',
            last_name: updatedUser.last_name || '',
            bio: updatedUser.bio || '',
            skills: updatedUser.skills || [],
            interests: updatedUser.interests || [],
            location: updatedUser.location || '',
            website: updatedUser.website || '',
            github_username: updatedUser.github_username || '',
            linkedin_profile: updatedUser.linkedin_profile || '',
            created_at: updatedUser.created_at || new Date(),
            updated_at: updatedUser.updated_at || new Date()
          };
        }),
        catchError((err: Error) => {
          this.loggingService.logError({
            operation: 'UpdateProfile',
            message: 'Failed to update profile',
            details: err.message
          });
          this.messageService.error('Failed to update profile');
          return of(null);
        })
      ).subscribe(updatedUser => {
        if (updatedUser) {
          this.loggingService.logInfo({
            operation: 'UpdateProfile',
            message: 'Profile updated successfully'
          });
          this.messageService.success('Profile updated successfully');
        }
      });
    }
  }

  // Skills Management
  addSkill(skill: string): void {
    const skills = this.profileForm.get('skills') as FormArray;
    if (skills && skill.trim()) {
      skills.push(this.fb.control(skill.trim()));
    }
  }

  removeSkill(index: number): void {
    const skills = this.profileForm.get('skills') as FormArray;
    skills.removeAt(index);
  }

  // Avatar Upload Methods
  beforeUpload = (file: NzUploadFile): boolean => {
    const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
    if (!isJpgOrPng) {
      this.messageService.error('You can only upload JPG/PNG files!');
      return false;
    }
    const isLt2M = (file.size || 0) / 1024 / 1024 < 2;
    if (!isLt2M) {
      this.messageService.error('Image must be smaller than 2MB!');
      return false;
    }
    this.avatarFile = file;
    return true;
  }

  uploadAvatar(): void {
    if (this.avatarFile) {
      const formData = new FormData();
      formData.append('avatar', this.avatarFile as any);

      this.uploading = true;
      this.http.post<UserProfile>('profile/avatar', formData).pipe(
        takeUntil(this.destroy$),
        map(updatedUser => {
          // Ensure all properties are present
          return {
            ...updatedUser,
            first_name: updatedUser.first_name || '',
            last_name: updatedUser.last_name || '',
            profile_picture: updatedUser.profile_picture || '',
            created_at: updatedUser.created_at || new Date(),
            updated_at: updatedUser.updated_at || new Date()
          };
        }),
        catchError((err: Error) => {
          this.uploading = false;
          this.messageService.error('Upload failed');
          this.loggingService.logError({
            operation: 'AvatarUpload',
            message: 'Failed to upload avatar',
            details: err.message
          });
          return of(null);
        })
      ).subscribe(updatedUser => {
        if (updatedUser) {
          this.uploading = false;
          this.messageService.success('Avatar uploaded successfully');
          this.loggingService.logInfo({
            operation: 'AvatarUpload',
            message: 'Avatar uploaded successfully'
          });
        }
      });
    }
  }
}
