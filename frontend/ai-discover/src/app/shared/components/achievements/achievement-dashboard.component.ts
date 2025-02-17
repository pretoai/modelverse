import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzSpinModule } from 'ng-zorro-antd/spin';

import { AchievementService } from '@/app/core/services/achievement.service';
import {
  Achievement,
  UserAchievement,
  AchievementProgress,
  AchievementCategory
} from '@/app/core/interfaces/achievement.interface';
import { AchievementCardComponent } from './achievement-card.component';

@Component({
  selector: 'app-achievement-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzCardModule,
    NzGridModule,
    NzProgressModule,
    NzBadgeModule,
    NzIconModule,
    NzTabsModule,
    NzSpinModule,
    AchievementCardComponent
  ],
  template: `
    <div class="achievement-dashboard">
      <!-- Progress Overview -->
      <nz-card class="progress-overview">
        <div nz-row [nzGutter]="16">
          <div nz-col [nzSpan]="6">
            <div class="stat-card">
              <span class="stat-label">Total Points</span>
              <span class="stat-value">{{ progress?.total_points || 0 }}</span>
            </div>
          </div>
          <div nz-col [nzSpan]="6">
            <div class="stat-card">
              <span class="stat-label">Achievements</span>
              <span class="stat-value">{{ progress?.completed_achievements || 0 }}</span>
            </div>
          </div>
          <div nz-col [nzSpan]="6">
            <div class="stat-card">
              <span class="stat-label">Current Streak</span>
              <span class="stat-value">{{ progress?.current_streak || 0 }}</span>
            </div>
          </div>
          <div nz-col [nzSpan]="6">
            <div class="stat-card">
              <span class="stat-label">Longest Streak</span>
              <span class="stat-value">{{ progress?.longest_streak || 0 }}</span>
            </div>
          </div>
        </div>
      </nz-card>

      <!-- Category Progress -->
      <nz-card class="category-progress">
        <div nz-row [nzGutter]="16">
          <div *ngFor="let category of categories" nz-col [nzSpan]="6">
            <nz-card [nzTitle]="category" class="category-card">
              <ng-container *ngIf="progress?.category_progress[category] as catProgress">
                <nz-progress
                  [nzPercent]="(catProgress.completed / catProgress.total) * 100"
                  [nzShowInfo]="false"
                ></nz-progress>
                <div class="category-stats">
                  <span>{{ catProgress.completed }}/{{ catProgress.total }}</span>
                  <span>{{ catProgress.points }} pts</span>
                </div>
              </ng-container>
            </nz-card>
          </div>
        </div>
      </nz-card>

      <!-- Achievements List -->
      <nz-card>
        <nz-tabs>
          <nz-tab *ngFor="let category of categories" [nzTitle]="category">
            <ng-container *ngIf="achievementsByCategory[category] as achievements">
              <div nz-row [nzGutter]="[16, 16]">
                <div
                  *ngFor="let achievement of achievements"
                  nz-col
                  [nzSpan]="8"
                >
                  <app-achievement-card
                    [achievement]="achievement"
                    [userAchievement]="getUserAchievement(achievement.id)"
                  ></app-achievement-card>
                </div>
              </div>
            </ng-container>
          </nz-tab>
        </nz-tabs>
      </nz-card>
    </div>
  `,
  styles: [`
    .achievement-dashboard {
      padding: 24px;
    }

    .progress-overview {
      margin-bottom: 24px;
    }

    .stat-card {
      text-align: center;
      padding: 16px;
      background: #fafafa;
      border-radius: 4px;

      .stat-label {
        display: block;
        color: #8c8c8c;
        font-size: 14px;
      }

      .stat-value {
        display: block;
        font-size: 24px;
        font-weight: 500;
        color: #262626;
        margin-top: 8px;
      }
    }

    .category-progress {
      margin-bottom: 24px;
    }

    .category-card {
      .category-stats {
        display: flex;
        justify-content: space-between;
        margin-top: 8px;
        color: #8c8c8c;
        font-size: 12px;
      }
    }

    :host ::ng-deep {
      .ant-tabs-nav {
        margin-bottom: 24px;
      }
    }
  `]
})
export class AchievementDashboardComponent implements OnInit {
  categories: AchievementCategory[] = ['models', 'verification', 'community', 'contribution'];
  progress?: AchievementProgress;
  achievements: Achievement[] = [];
  userAchievements: UserAchievement[] = [];
  achievementsByCategory: Record<AchievementCategory, Achievement[]> = {
    models: [],
    verification: [],
    community: [],
    contribution: []
  };

  constructor(private achievementService: AchievementService) {}

  ngOnInit() {
    this.loadProgress();
    this.loadAchievements();
    this.loadUserAchievements();
  }

  loadProgress() {
    this.achievementService.getProgress().subscribe(progress => {
      this.progress = progress;
    });
  }

  loadAchievements() {
    this.achievementService.getAchievements().subscribe(response => {
      this.achievements = response.results;
      this.categorizeAchievements();
    });
  }

  loadUserAchievements() {
    this.achievementService.getUserAchievements().subscribe(response => {
      this.userAchievements = response.results;
    });
  }

  categorizeAchievements() {
    this.achievementsByCategory = {
      models: [],
      verification: [],
      community: [],
      contribution: []
    };

    this.achievements.forEach(achievement => {
      this.achievementsByCategory[achievement.category].push(achievement);
    });
  }

  getUserAchievement(achievementId: string): UserAchievement | undefined {
    return this.userAchievements.find(ua => ua.achievement.id === achievementId);
  }
}
