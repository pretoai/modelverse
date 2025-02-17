import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ProfileService } from '../../services/profile.service';
import { ProfileEditFormComponent } from '../profile-edit-form/profile-edit-form.component';
import { ContributionsTabComponent } from '../contributions-tab/contributions-tab.component';
import { EngagementTabComponent } from '../engagement-tab/engagement-tab.component';
import { BadgesTabComponent } from '../badges-tab/badges-tab.component';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NzTabsModule,
    NzCardModule,
    NzAvatarModule,
    NzButtonModule,
    NzIconModule,
    NzSpinModule,
    ProfileEditFormComponent,
    ContributionsTabComponent,
    EngagementTabComponent,
    BadgesTabComponent
  ],
  template: `
    <div class="container mx-auto px-4 py-8">
      <!-- Profile Header -->
      <nz-card class="mb-8">
        <div class="flex flex-col md:flex-row items-center md:items-start gap-6">
          <!-- Profile Picture -->
          <div class="relative">
            <nz-avatar
              [nzSize]="128"
              [nzSrc]="profile?.profilePicture || 'assets/default-avatar.png'"
              class="shadow-lg"
            ></nz-avatar>
            <button
              nz-button
              nzType="primary"
              class="absolute bottom-0 right-0"
              (click)="triggerFileInput()"
            >
              <i nz-icon nzType="camera"></i>
            </button>
            <input
              type="file"
              #fileInput
              hidden
              accept="image/*"
              (change)="onFileSelected($event)"
            />
          </div>

          <!-- Profile Info -->
          <div class="flex-grow">
            <div class="flex justify-between items-start">
              <div>
                <h1 class="text-2xl font-bold mb-2">
                  {{ profile?.displayName }}
                </h1>
                <p class="text-gray-600 mb-4">{{ profile?.bio }}</p>
              </div>
              <button
                nz-button
                nzType="default"
                (click)="startEditing()"
                *ngIf="!isEditing"
              >
                Edit Profile
              </button>
            </div>

            <!-- Social Links -->
            <div class="flex gap-4">
              <a
                *ngIf="profile?.githubUrl"
                [href]="profile.githubUrl"
                target="_blank"
                class="text-gray-600 hover:text-blue-600"
              >
                <i nz-icon nzType="github"></i>
              </a>
              <a
                *ngIf="profile?.linkedinUrl"
                [href]="profile.linkedinUrl"
                target="_blank"
                class="text-gray-600 hover:text-blue-600"
              >
                <i nz-icon nzType="linkedin"></i>
              </a>
              <a
                *ngIf="profile?.twitterUrl"
                [href]="profile.twitterUrl"
                target="_blank"
                class="text-gray-600 hover:text-blue-600"
              >
                <i nz-icon nzType="twitter"></i>
              </a>
              <a
                *ngIf="profile?.websiteUrl"
                [href]="profile.websiteUrl"
                target="_blank"
                class="text-gray-600 hover:text-blue-600"
              >
                <i nz-icon nzType="link"></i>
              </a>
            </div>

            <!-- Quick Stats -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <div class="text-center p-4 bg-gray-50 rounded-lg">
                <div class="text-2xl font-bold text-blue-600">
                  {{ stats?.contributionCount || 0 }}
                </div>
                <div class="text-sm text-gray-600">Contributions</div>
              </div>
              <div class="text-center p-4 bg-gray-50 rounded-lg">
                <div class="text-2xl font-bold text-green-600">
                  {{ stats?.totalUpvotes || 0 }}
                </div>
                <div class="text-sm text-gray-600">Upvotes</div>
              </div>
              <div class="text-center p-4 bg-gray-50 rounded-lg">
                <div class="text-2xl font-bold text-purple-600">
                  {{ badges.length || 0 }}
                </div>
                <div class="text-sm text-gray-600">Badges</div>
              </div>
              <div class="text-center p-4 bg-gray-50 rounded-lg">
                <div class="text-2xl font-bold text-orange-600">
                  {{ memberSinceDays }}
                </div>
                <div class="text-sm text-gray-600">Days Active</div>
              </div>
            </div>
          </div>
        </div>
      </nz-card>

      <!-- Edit Form Modal -->
      <app-profile-edit-form
        *ngIf="isEditing"
        [profile]="profile"
        (saved)="onProfileSaved($event)"
        (cancelled)="isEditing = false"
      ></app-profile-edit-form>

      <!-- Tabs -->
      <nz-tabset class="bg-white rounded-lg shadow">
        <nz-tab nzTitle="Contributions">
          <app-contributions-tab></app-contributions-tab>
        </nz-tab>
        <nz-tab nzTitle="Engagement">
          <app-engagement-tab></app-engagement-tab>
        </nz-tab>
        <nz-tab nzTitle="Badges">
          <app-badges-tab [badges]="badges"></app-badges-tab>
        </nz-tab>
      </nz-tabset>
    </div>
  `
})
export class ProfilePageComponent implements OnInit {
  profile: any;
  stats: any;
  badges: any[] = [];
  isEditing = false;
  isLoading = true;

  private profileService = inject(ProfileService);
  private message = inject(NzMessageService);

  ngOnInit() {
    this.loadProfile();
    this.loadStats();
    this.loadBadges();
  }

  async loadProfile() {
    try {
      const result = await this.profileService.getProfile().toPromise();
      this.profile = result || {};
    } catch (error) {
      this.message.error('Failed to load profile');
      this.profile = {};
    }
  }

  async loadStats() {
    try {
      const result = await this.profileService.getStats().toPromise();
      this.stats = result || {};
    } catch (error) {
      this.message.error('Failed to load stats');
      this.stats = {};
    }
  }

  async loadBadges() {
    try {
      const result = await this.profileService.getBadges().toPromise();
      this.badges = result || [];
    } catch (error) {
      this.message.error('Failed to load badges');
      this.badges = [];
    }
  }

  get memberSinceDays(): number {
    if (!this.stats?.memberSince) return 0;
    const memberSince = new Date(this.stats.memberSince);
    const today = new Date();
    return Math.floor((today.getTime() - memberSince.getTime()) / (1000 * 60 * 60 * 24));
  }

  startEditing() {
    this.isEditing = true;
  }

  async onProfileSaved(updatedProfile: any) {
    this.profile = updatedProfile;
    this.isEditing = false;
    this.message.success('Profile updated successfully');
  }

  triggerFileInput() {
    document.querySelector<HTMLInputElement>('input[type="file"]')?.click();
  }

  async onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    try {
      const result = await this.profileService.uploadProfilePicture(file).toPromise();
      if (!result) {
        this.message.error('Failed to upload profile picture');
        return;
      }
      this.profile.profilePicture = result.url;
      this.message.success('Profile picture updated successfully');
    } catch (error) {
      this.message.error('Failed to upload profile picture');
    }
  }
}
