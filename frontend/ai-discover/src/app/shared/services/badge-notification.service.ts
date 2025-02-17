import { Injectable } from '@angular/core';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { Subject } from 'rxjs';

export interface BadgeNotification {
  id: string;
  name: string;
  description: string;
  icon: string;
  level: string;
}

@Injectable({
  providedIn: 'root'
})
export class BadgeNotificationService {
  private newBadges = new Subject<BadgeNotification>();
  newBadges$ = this.newBadges.asObservable();

  constructor(private notification: NzNotificationService) {}

  showBadgeEarned(badge: BadgeNotification) {
    // Emit the new badge for components to react
    this.newBadges.next(badge);

    // Show a notification
    this.notification.create(
      'success',
      'New Badge Earned! 🎉',
      `
        <div class="flex items-center space-x-3">
          <div class="w-12 h-12 rounded-full ${this.getBadgeColorClass(badge.level)} 
               flex items-center justify-center">
            <i nz-icon [nzType]="${badge.icon}" class="text-xl"></i>
          </div>
          <div>
            <div class="font-semibold">${badge.name}</div>
            <div class="text-sm text-gray-600">${badge.description}</div>
          </div>
        </div>
      `,
      {
        nzDuration: 5000,
        nzPlacement: 'topRight',
        nzClass: 'badge-notification',
        nzStyle: {
          width: '400px'
        }
      }
    );

    // Play a sound effect
    this.playBadgeSound();
  }

  private getBadgeColorClass(level: string): string {
    switch (level) {
      case 'platinum':
        return 'bg-indigo-100 text-indigo-600';
      case 'gold':
        return 'bg-yellow-100 text-yellow-600';
      case 'silver':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-orange-100 text-orange-600';
    }
  }

  private playBadgeSound() {
    const audio = new Audio('assets/sounds/badge-earned.mp3');
    audio.volume = 0.5;
    audio.play().catch(() => {
      // Ignore errors if sound can't be played
    });
  }
}
