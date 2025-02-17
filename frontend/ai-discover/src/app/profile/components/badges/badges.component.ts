import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { ProfileService } from '../../services/profile.service';

@Component({
  selector: 'app-badges',
  standalone: true,
  imports: [
    CommonModule,
    NzCardModule,
    NzGridModule,
    NzIconModule,
    NzToolTipModule,
    NzSpinModule,
    NzEmptyModule
  ],
  template: `
    <div class="my-6">
      <h2 class="text-xl font-semibold mb-6">My Badges</h2>

      <nz-spin [nzSpinning]="isLoading">
        <div *ngIf="badges.length > 0; else noBadges" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <nz-card *ngFor="let badge of badges" class="badge-card">
            <div class="flex items-center space-x-4">
              <div class="badge-icon text-3xl" [ngClass]="getBadgeColor(badge.category)">
                <i nz-icon [nzType]="getBadgeIcon(badge.category)"></i>
              </div>
              <div>
                <h3 class="text-lg font-medium">{{ badge.badge_name }}</h3>
                <p class="text-gray-600">{{ badge.description }}</p>
                <p class="text-sm text-gray-500">Earned {{ badge.date_earned | date }}</p>
              </div>
            </div>
          </nz-card>
        </div>
      </nz-spin>

      <ng-template #noBadges>
        <nz-empty
          [nzNotFoundContent]="'No badges earned yet. Keep contributing to earn badges!'"
        ></nz-empty>
      </ng-template>
    </div>
  `,
  styles: [`
    .badge-card {
      transition: transform 0.2s;
    }
    .badge-card:hover {
      transform: translateY(-4px);
    }
    .badge-icon {
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }
    .contributor {
      color: #1890ff;
      background: #e6f7ff;
    }
    .model-upload {
      color: #52c41a;
      background: #f6ffed;
    }
    .community {
      color: #722ed1;
      background: #f9f0ff;
    }
    .enterprise {
      color: #fa8c16;
      background: #fff7e6;
    }
  `]
})
export class BadgesComponent implements OnInit {
  badges: any[] = [];
  isLoading = true;

  constructor(private profileService: ProfileService) {}

  ngOnInit() {
    this.loadBadges();
  }

  loadBadges() {
    this.profileService.getBadges().subscribe({
      next: (data) => {
        this.badges = data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  getBadgeIcon(category: string): string {
    switch (category.toLowerCase()) {
      case 'contributor':
        return 'trophy';
      case 'model_upload':
        return 'cloud-upload';
      case 'community':
        return 'team';
      case 'enterprise':
        return 'crown';
      default:
        return 'star';
    }
  }

  getBadgeColor(category: string): string {
    switch (category.toLowerCase()) {
      case 'contributor':
        return 'contributor';
      case 'model_upload':
        return 'model-upload';
      case 'community':
        return 'community';
      case 'enterprise':
        return 'enterprise';
      default:
        return 'contributor';
    }
  }
}
