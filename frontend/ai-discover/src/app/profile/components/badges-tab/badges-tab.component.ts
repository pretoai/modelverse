import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzProgressModule } from 'ng-zorro-antd/progress';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, stagger } from '@angular/animations';

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt?: string;
  level: 'bronze' | 'silver' | 'gold' | 'platinum';
  category: string;
  isEarned: boolean;
  progress: number;
}

@Component({
  selector: 'app-badges-tab',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzCardModule,
    NzGridModule,
    NzIconModule,
    NzToolTipModule,
    NzEmptyModule,
    NzProgressModule,
    NzSelectModule
  ],
  animations: [
    trigger('badgeAnimation', [
      transition('* => *', [
        style({ opacity: 0, transform: 'scale(0.8)' }),
        animate('0.3s ease-out', 
          style({ opacity: 1, transform: 'scale(1)' })
        )
      ])
    ]),
    trigger('badgeList', [
      transition('* => *', [
        style({ opacity: 0 }),
        stagger(100, [
          animate('0.3s ease-out', style({ opacity: 1 }))
        ])
      ])
    ])
  ],
  template: `
    <div class="p-6">
      <!-- Filters -->
      <div class="flex justify-between items-center mb-6">
        <div class="flex items-center space-x-4">
          <nz-select
            [(ngModel)]="selectedCategory"
            (ngModelChange)="filterBadges()"
            class="w-40"
            nzPlaceHolder="All Categories"
          >
            <nz-option nzValue="all" nzLabel="All Categories"></nz-option>
            <nz-option
              *ngFor="let category of categories"
              [nzValue]="category.value"
              [nzLabel]="category.label"
            ></nz-option>
          </nz-select>

          <nz-select
            [(ngModel)]="selectedLevel"
            (ngModelChange)="filterBadges()"
            class="w-32"
            nzPlaceHolder="All Levels"
          >
            <nz-option nzValue="all" nzLabel="All Levels"></nz-option>
            <nz-option nzValue="bronze" nzLabel="Bronze"></nz-option>
            <nz-option nzValue="silver" nzLabel="Silver"></nz-option>
            <nz-option nzValue="gold" nzLabel="Gold"></nz-option>
            <nz-option nzValue="platinum" nzLabel="Platinum"></nz-option>
          </nz-select>

          <nz-select
            [(ngModel)]="selectedStatus"
            (ngModelChange)="filterBadges()"
            class="w-36"
            nzPlaceHolder="All Status"
          >
            <nz-option nzValue="all" nzLabel="All Status"></nz-option>
            <nz-option nzValue="earned" nzLabel="Earned"></nz-option>
            <nz-option nzValue="in-progress" nzLabel="In Progress"></nz-option>
            <nz-option nzValue="locked" nzLabel="Locked"></nz-option>
          </nz-select>
        </div>

        <div class="text-gray-600">
          {{ earnedCount }} / {{ totalBadges }} badges earned
        </div>
      </div>

      <!-- Badges Grid -->
      <div
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        [@badgeList]="filteredBadges.length"
      >
        <ng-container *ngFor="let badge of filteredBadges">
          <nz-card
            [@badgeAnimation]
            [class]="getBadgeClass(badge)"
            class="badge-card transform transition-all duration-300 hover:scale-105"
            [class.opacity-60]="!badge.isEarned"
          >
            <div class="flex items-start space-x-4">
              <div
                class="w-16 h-16 rounded-full flex items-center justify-center relative"
                [class]="getIconClass(badge)"
              >
                <i
                  nz-icon
                  [nzType]="badge.icon"
                  class="text-2xl"
                  [class.animate-pulse]="badge.isEarned && isNewlyEarned(badge)"
                  nzTheme="fill"
                ></i>
                <div
                  *ngIf="isNewlyEarned(badge)"
                  class="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs animate-bounce"
                >
                  New!
                </div>
              </div>

              <div class="flex-grow">
                <div class="flex justify-between items-start">
                  <h4 class="text-lg font-semibold">{{ badge.name }}</h4>
                  <span
                    class="text-xs px-2 py-1 rounded"
                    [class]="getLevelClass(badge)"
                  >
                    {{ badge.level | titlecase }}
                  </span>
                </div>
                
                <p class="text-sm text-gray-600 mt-1">{{ badge.description }}</p>
                
                <div class="mt-2">
                  <nz-progress
                    [nzPercent]="badge.progress"
                    [nzShowInfo]="false"
                    [nzStrokeColor]="getProgressColor(badge)"
                    class="progress-slim"
                  ></nz-progress>
                  <div class="flex justify-between text-xs text-gray-500 mt-1">
                    <span>Progress</span>
                    <span>{{ badge.progress }}%</span>
                  </div>
                </div>

                <div *ngIf="badge.earnedAt" class="text-xs text-gray-500 mt-2">
                  Earned {{ badge.earnedAt | date }}
                </div>
              </div>
            </div>
          </nz-card>
        </ng-container>
      </div>

      <nz-empty
        *ngIf="filteredBadges.length === 0"
        [nzNotFoundContent]="'No badges match your filters'"
      ></nz-empty>
    </div>
  `,
  styles: [
    `
      .badge-card {
        &.bronze {
          background: linear-gradient(135deg, #fff 0%, #ffddc1 100%);
        }
        &.silver {
          background: linear-gradient(135deg, #fff 0%, #e5e7eb 100%);
        }
        &.gold {
          background: linear-gradient(135deg, #fff 0%, #fef3c7 100%);
        }
        &.platinum {
          background: linear-gradient(135deg, #fff 0%, #e5e7f7 100%);
        }
      }
      .progress-slim {
        :host ::ng-deep .ant-progress-bg {
          height: 4px !important;
        }
      }
    `
  ]
})
export class BadgesTabComponent {
  @Input() set badges(value: Badge[]) {
    this._badges = value;
    this.filterBadges();
  }
  get badges(): Badge[] {
    return this._badges;
  }

  private _badges: Badge[] = [];
  filteredBadges: Badge[] = [];
  selectedCategory = 'all';
  selectedLevel = 'all';
  selectedStatus = 'all';

  categories = [
    { value: 'contribution', label: 'Contribution' },
    { value: 'engagement', label: 'Engagement' },
    { value: 'model', label: 'Model' },
    { value: 'streak', label: 'Streak' },
    { value: 'special', label: 'Special' },
    { value: 'expertise', label: 'Expertise' },
    { value: 'quality', label: 'Quality' },
    { value: 'impact', label: 'Impact' }
  ];

  get earnedCount(): number {
    return this.badges.filter(b => b.isEarned).length;
  }

  get totalBadges(): number {
    return this.badges.length;
  }

  filterBadges() {
    this.filteredBadges = this.badges.filter(badge => {
      const categoryMatch = this.selectedCategory === 'all' || 
        badge.category === this.selectedCategory;
      
      const levelMatch = this.selectedLevel === 'all' || 
        badge.level === this.selectedLevel;
      
      let statusMatch = true;
      if (this.selectedStatus !== 'all') {
        if (this.selectedStatus === 'earned') {
          statusMatch = badge.isEarned;
        } else if (this.selectedStatus === 'in-progress') {
          statusMatch = !badge.isEarned && badge.progress > 0;
        } else if (this.selectedStatus === 'locked') {
          statusMatch = !badge.isEarned && badge.progress === 0;
        }
      }

      return categoryMatch && levelMatch && statusMatch;
    });
  }

  getBadgeClass(badge: Badge): string {
    return badge.level;
  }

  getIconClass(badge: Badge): string {
    const baseClasses = 'bg-opacity-20';
    switch (badge.level) {
      case 'platinum':
        return `${baseClasses} bg-indigo-300 text-indigo-600`;
      case 'gold':
        return `${baseClasses} bg-yellow-500 text-yellow-600`;
      case 'silver':
        return `${baseClasses} bg-gray-300 text-gray-600`;
      default:
        return `${baseClasses} bg-orange-300 text-orange-600`;
    }
  }

  getLevelClass(badge: Badge): string {
    switch (badge.level) {
      case 'platinum':
        return 'bg-indigo-100 text-indigo-700';
      case 'gold':
        return 'bg-yellow-100 text-yellow-700';
      case 'silver':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-orange-100 text-orange-700';
    }
  }

  getProgressColor(badge: Badge): string {
    switch (badge.level) {
      case 'platinum':
        return '#6366f1';
      case 'gold':
        return '#eab308';
      case 'silver':
        return '#71717a';
      default:
        return '#f97316';
    }
  }

  isNewlyEarned(badge: Badge): boolean {
    if (!badge.earnedAt) return false;
    const earnedDate = new Date(badge.earnedAt);
    const now = new Date();
    const diffHours = (now.getTime() - earnedDate.getTime()) / (1000 * 60 * 60);
    return diffHours <= 24;
  }
}
