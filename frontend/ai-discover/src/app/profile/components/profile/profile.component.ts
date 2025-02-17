import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzUploadModule } from 'ng-zorro-antd/upload';
import { NzMessageModule } from 'ng-zorro-antd/message';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { ProfileService } from '../../services/profile.service';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ProfileSettingsComponent } from '../../profile-settings/profile-settings.component';
import { MyModelsComponent } from '../my-models/my-models.component';
import { BadgesComponent } from '../badges/badges.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzCardModule,
    NzAvatarModule,
    NzButtonModule,
    NzUploadModule,
    NzMessageModule,
    NzSpinModule,
    NzTabsModule,
    NzStatisticModule,
    NzIconModule,
    ProfileSettingsComponent,
    MyModelsComponent,
    BadgesComponent
  ],
  template: `
    <div class="container mx-auto p-6">
      <nz-spin [nzSpinning]="isLoading">
        <!-- Profile Header -->
        <nz-card class="mb-6">
          <div class="flex items-center space-x-6">
            <div class="relative">
              <nz-avatar 
                [nzSize]="128" 
                [nzSrc]="profile?.profilePicture || 'assets/default-avatar.png'"
                class="cursor-pointer"
              ></nz-avatar>
              <div class="absolute bottom-0 right-0">
                <nz-upload
                  [nzShowUploadList]="false"
                >
                  <button nz-button nzType="primary" nzShape="circle">
                    <i nz-icon nzType="camera"></i>
                  </button>
                </nz-upload>
              </div>
            </div>
            
            <div class="flex-grow">
              <h1 class="text-2xl font-semibold mb-2">{{ profile?.user?.username }}</h1>
              <p class="text-gray-600 mb-4">{{ profile?.bio || 'No bio added yet' }}</p>
              
              <div class="flex space-x-8">
                <nz-statistic 
                  [nzValue]="stats?.contribution_count || 0" 
                  [nzTitle]="'Contributions'"
                ></nz-statistic>
                <nz-statistic 
                  [nzValue]="stats?.total_upvotes || 0" 
                  [nzTitle]="'Total Upvotes'"
                ></nz-statistic>
                <nz-statistic 
                  [nzValue]="stats?.daily_streak || 0" 
                  [nzTitle]="'Daily Streak'"
                ></nz-statistic>
              </div>
            </div>
          </div>
        </nz-card>

        <!-- Tabs Section -->
        <nz-card>
          <nz-tabset>
            <nz-tab nzTitle="My Models">
              <app-my-models></app-my-models>
            </nz-tab>
            <nz-tab nzTitle="Badges">
              <app-badges></app-badges>
            </nz-tab>
            <nz-tab nzTitle="Settings">
              <app-profile-settings></app-profile-settings>
            </nz-tab>
          </nz-tabset>
        </nz-card>
      </nz-spin>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  profile: any;
  stats: any;
  isLoading = true;

  constructor(
    private profileService: ProfileService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.loadProfile();
    this.loadStats();
  }

  loadProfile() {
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.profile = data;
        this.isLoading = false;
      },
      error: () => {
        this.message.error('Failed to load profile');
        this.isLoading = false;
      }
    });
  }

  loadStats() {
    this.profileService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
      },
      error: () => {
        this.message.error('Failed to load statistics');
      }
    });
  }

  beforeUpload = (file: File) => {
    this.isLoading = true;
    this.profileService.uploadProfilePicture(file).subscribe({
      next: () => {
        this.message.success('Profile picture updated');
        this.loadProfile();
      },
      error: () => {
        this.message.error('Failed to update profile picture');
        this.isLoading = false;
      }
    });
    return false;
  };
}
