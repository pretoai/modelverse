import { Injectable } from '@angular/core';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { NzMessageService } from 'ng-zorro-antd/message';

export interface NotificationOptions {
  title?: string;
  duration?: number;
  pauseOnHover?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  constructor(
    private notification: NzNotificationService,
    private message: NzMessageService
  ) {}

  // Notification Methods
  showSuccess(content: string, options: NotificationOptions = {}): void {
    this.notification.success(
      options.title || 'Success', 
      content, 
      {
        nzDuration: options.duration || 3000,
        nzPauseOnHover: options.pauseOnHover ?? true
      }
    );
  }

  showError(content: string, options: NotificationOptions = {}): void {
    this.notification.error(
      options.title || 'Error', 
      content, 
      {
        nzDuration: options.duration || 3000,
        nzPauseOnHover: options.pauseOnHover ?? true
      }
    );
  }

  showWarning(content: string, options: NotificationOptions = {}): void {
    this.notification.warning(
      options.title || 'Warning', 
      content, 
      {
        nzDuration: options.duration || 3000,
        nzPauseOnHover: options.pauseOnHover ?? true
      }
    );
  }

  showInfo(content: string, options: NotificationOptions = {}): void {
    this.notification.info(
      options.title || 'Information', 
      content, 
      {
        nzDuration: options.duration || 3000,
        nzPauseOnHover: options.pauseOnHover ?? true
      }
    );
  }

  // Quick Message Methods
  success(content: string, duration = 3000): void {
    this.message.success(content, { nzDuration: duration });
  }

  error(content: string, duration = 3000): void {
    this.message.error(content, { nzDuration: duration });
  }

  warning(content: string, duration = 3000): void {
    this.message.warning(content, { nzDuration: duration });
  }

  info(content: string, duration = 3000): void {
    this.message.info(content, { nzDuration: duration });
  }
}
