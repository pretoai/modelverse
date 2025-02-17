// app.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { UserProfile } from './core/interfaces/api.interface';
import { NzIconService } from 'ng-zorro-antd/icon';
import {
  MenuFoldOutline,
  MenuUnfoldOutline,
  DashboardOutline,
  ExperimentOutline,
  ApiOutline,
  SettingOutline,
  BellOutline,
  UserOutline,
  LogoutOutline,
  UploadOutline,
  DatabaseOutline,
  DownOutline,
  UpOutline
} from '@ant-design/icons-angular/icons';
import { ZORRO_MODULES } from './ng-zorro.module';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ...ZORRO_MODULES
  ]
})
export class AppComponent implements OnInit {
  isLoggedIn = false;
  visible = false;
  currentUser: UserProfile | null = null;

  constructor(
    private authService: AuthService,
    private iconService: NzIconService
  ) {
    this.iconService.addIcon(
      ...[
        MenuFoldOutline,
        MenuUnfoldOutline,
        DashboardOutline,
        ExperimentOutline,
        ApiOutline,
        SettingOutline,
        BellOutline,
        UserOutline,
        LogoutOutline,
        UploadOutline,
        DatabaseOutline,
        DownOutline,
        UpOutline
      ]
    );
  }

  ngOnInit() {
    this.authService.isLoggedIn$.subscribe((loggedIn) => {
      this.isLoggedIn = loggedIn;
    });

    this.authService.currentUser$.subscribe((user) => {
      this.currentUser = user;
    });
  }

  onLogout() {
    this.authService.logout().subscribe({
      next: () => {
        window.location.href = '/auth/login';
      },
    });
  }

  get userName(): string {
    return this.currentUser?.username || 'User';
  }
}
