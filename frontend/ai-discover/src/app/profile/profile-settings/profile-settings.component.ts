import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

import { AppState } from '../../core/store/app.state';
import { selectUser } from '../../core/store/app.selectors';
import { UserProfile as ApiUserProfile } from '../../core/interfaces/api.interface';
import { UserProfile as SharedUserProfile } from '../../shared/models/user-profile.model';
import { ApiService } from '../../core/services/api.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { NzButtonType } from 'ng-zorro-antd/button';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-settings',
  templateUrl: './profile-settings.component.html',
  styles:[],
  standalone:true,
  imports:[
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    FormsModule,
    ...ZORRO_MODULES
  ]

})
export class ProfileSettingsComponent implements OnInit {
  user$: Observable<SharedUserProfile | null>;
  
  // Security Settings
  securityForm: FormGroup;
  
  // Notification Preferences
  notificationPreferences = [
    { 
      key: 'modelUpload', 
      label: 'Model Upload Notifications', 
      description: 'Receive notifications when your models are uploaded',
      enabled: false
    },
    { 
      key: 'modelComment', 
      label: 'Model Comments', 
      description: 'Get notified about comments on your models',
      enabled: false
    },
    { 
      key: 'communityActivity', 
      label: 'Community Activity', 
      description: 'Updates about community interactions',
      enabled: false
    }
  ];

  // Privacy Options
  privacyOptions = [
    { 
      key: 'profileVisibility', 
      label: 'Profile Visibility', 
      options: [
        { value: 'public', label: 'Public' },
        { value: 'private', label: 'Private' },
        { value: 'limited', label: 'Limited' }
      ]
    },
    { 
      key: 'modelVisibility', 
      label: 'Model Visibility', 
      options: [
        { value: 'public', label: 'Public' },
        { value: 'private', label: 'Private' },
        { value: 'organization', label: 'Organization' }
      ]
    }
  ];

  constructor(
    private fb: FormBuilder,
    private store: Store<AppState>,
    private apiService: ApiService,
    private messageService: NzMessageService,
    private modalService: NzModalService
  ) {
    this.user$ = this.store.select(selectUser) as Observable<SharedUserProfile | null>;

    this.securityForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [
        Validators.required, 
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    this.loadUserSettings();
  }

  private loadUserSettings(): void {
    this.apiService.get<any>('profile/settings/').subscribe(settings => {
      // Populate form with existing settings
    });
  }

  // Password Validation
  private passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');

    return newPassword && confirmPassword && newPassword.value === confirmPassword.value 
      ? null 
      : { passwordMismatch: true };
  }

  // Security Methods
  changePassword(): void {
    if (this.securityForm.invalid) {
      Object.values(this.securityForm.controls).forEach(control => {
        if (control.invalid) {
          control.markAsDirty();
          control.updateValueAndValidity();
        }
      });
      return;
    }

    const { currentPassword, newPassword } = this.securityForm.value;

    this.apiService.post('profile/change-password/', { 
      current_password: currentPassword, 
      new_password: newPassword 
    }).subscribe({
      next: () => {
        this.messageService.success('Password changed successfully');
        this.securityForm.reset();
      },
      error: (error) => {
        this.messageService.error(error.message || 'Failed to change password');
      }
    });
  }

  updateNotificationPreferences(key: string, value: boolean): void {
    const pref = this.notificationPreferences.find(p => p.key === key);
    if (pref) {
      pref.enabled = value;
      // Call API to update preferences
      this.apiService.post('preferences/notifications', { [key]: value }).subscribe({
        next: () => {
          this.messageService.success('Notification preferences updated');
        },
        error: (error) => {
          this.messageService.error('Failed to update notification preferences');
          console.error('Error updating notification preferences:', error);
        }
      });
    }
  }

  // Privacy Settings
  updatePrivacySettings(key: string, value: string): void {
    this.apiService.post('profile/privacy-settings/', { [key]: value })
      .subscribe({
        next: () => {
          this.messageService.success('Privacy settings updated');
        },
        error: () => {
          this.messageService.error('Failed to update privacy settings');
        }
      });
  }

  // Account Deletion
  deleteAccount(): void {
    this.modalService.confirm({
      nzTitle: 'Are you sure you want to delete your account?',
      nzContent: 'This action cannot be undone. All your data will be permanently removed.',
      nzOkText: 'Delete',
      nzOkType: 'primary',
      nzCancelText: 'Cancel',
      nzOnOk: () => {
        this.apiService.post('profile/delete-account/', {})
          .subscribe({
            next: () => {
              this.messageService.success('Account deleted successfully');
              // Logout and redirect
            },
            error: () => {
              this.messageService.error('Failed to delete account');
            }
          });
      }
    });
  }
}
