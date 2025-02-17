import { TemplateRef } from '@angular/core';
import { UserProfile } from './user-profile.model';

export interface RecentActivity {
title: string|TemplateRef<void>|undefined;
  id?: string;
  type?: string;
  description?: string;
  timestamp?: Date;
  user?: {
    id?: string;
    username?: string;
  };
}
