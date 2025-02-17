import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzBadgeModule } from 'ng-zorro-antd/badge';

import {
  Achievement,
  UserAchievement,
  AchievementTier
} from '@/app/core/interfaces/achievement.interface';

@Component({
  selector: 'app-achievement-card',
  standalone: true,
  imports: [
    CommonModule,
    NzCardModule,
    NzProgressModule,
    NzIconModule,
    NzToolTipModule,
    NzBadgeModule
  ],
  template: `
    <nz-card
      class="achievement-card"
      [class.completed]="userAchievement?.completed"
      [class.locked]="!userAchievement"
    >
      <div class="achievement-icon">
        <i
          nz-icon
          [nzType]="achievement.icon"
          [nzTheme]="getIconTheme()"
          [class]="getIconClass()"
        ></i>
        <nz-badge
          *ngIf="userAchievement?.completed"
          nzStatus="success"
          nzText="Completed"
        ></nz-badge>
      </div>

      <div class="achievement-info">
        <h3 class="achievement-title">{{ achievement.title }}</h3>
        <p class="achievement-description">{{ achievement.description }}</p>
      </div>

      <div class="achievement-progress" *ngIf="userAchievement">
        <nz-progress
          [nzPercent]="getProgressPercentage()"
          [nzShowInfo]="false"
          [nzStatus]="getProgressStatus()"
        ></nz-progress>
        
        <div class="progress-details">
          <span class="progress-text">
            {{ userAchievement.progress }}/{{ achievement.required_count }}
          </span>
          <span class="points-text">{{ achievement.points }} pts</span>
        </div>

        <div class="tier-info" *ngIf="userAchievement.current_tier">
          <i
            nz-icon
            [nzType]="getTierIcon(userAchievement.current_tier)"
            nzTheme="fill"
          ></i>
          <span>{{ userAchievement.current_tier.name }}</span>
        </div>

        <div class="next-tier" *ngIf="userAchievement.next_tier">
          <span>Next Tier:</span>
          <span>{{ userAchievement.next_tier.name }}</span>
          <span>at {{ userAchievement.next_tier.threshold }}</span>
        </div>
      </div>

      <div class="achievement-locked" *ngIf="!userAchievement">
        <i nz-icon nzType="lock" nzTheme="outline"></i>
        <span>Complete previous achievements to unlock</span>
      </div>
    </nz-card>
  `,
  styles: [`
    .achievement-card {
      height: 100%;
      transition: all 0.3s;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      &.completed {
        border-color: #52c41a;
      }

      &.locked {
        opacity: 0.7;
        filter: grayscale(1);
      }
    }

    .achievement-icon {
      text-align: center;
      margin-bottom: 16px;

      i {
        font-size: 48px;
      }
    }

    .achievement-info {
      text-align: center;
      margin-bottom: 16px;

      .achievement-title {
        margin: 0 0 8px;
        font-size: 16px;
        font-weight: 500;
      }

      .achievement-description {
        margin: 0;
        color: #8c8c8c;
        font-size: 14px;
      }
    }

    .achievement-progress {
      .progress-details {
        display: flex;
        justify-content: space-between;
        margin-top: 8px;
        font-size: 12px;
        color: #8c8c8c;
      }

      .tier-info {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 12px;
        
        i {
          font-size: 16px;
          color: #faad14;
        }
      }

      .next-tier {
        margin-top: 8px;
        font-size: 12px;
        color: #8c8c8c;
        text-align: center;

        span {
          margin: 0 4px;
        }
      }
    }

    .achievement-locked {
      text-align: center;
      color: #8c8c8c;
      
      i {
        display: block;
        font-size: 24px;
        margin-bottom: 8px;
      }
    }

    :host ::ng-deep {
      .ant-card-body {
        padding: 16px;
      }
    }
  `]
})
export class AchievementCardComponent {
  @Input() achievement!: Achievement;
  @Input() userAchievement?: UserAchievement;

  getProgressPercentage(): number {
    if (!this.userAchievement) return 0;
    return (this.userAchievement.progress / this.achievement.required_count) * 100;
  }

  getProgressStatus(): 'success' | 'active' | 'normal' {
    if (!this.userAchievement) return 'normal';
    return this.userAchievement.completed ? 'success' : 'active';
  }

  getIconTheme(): string {
    if (!this.userAchievement) return 'outline';
    return this.userAchievement.completed ? 'fill' : 'twotone';
  }

  getIconClass(): string {
    const classes = ['achievement-icon'];
    if (this.userAchievement?.completed) classes.push('completed');
    if (this.userAchievement?.current_tier) {
      classes.push(`tier-${this.userAchievement.current_tier.level}`);
    }
    return classes.join(' ');
  }

  getTierIcon(tier: AchievementTier): string {
    const tierIcons = {
      1: 'trophy',      // Bronze
      2: 'trophy',      // Silver
      3: 'trophy',      // Gold
      4: 'crown',       // Platinum
      5: 'diamond'      // Diamond
    };
    return tierIcons[tier.level as keyof typeof tierIcons] || 'trophy';
  }
}
