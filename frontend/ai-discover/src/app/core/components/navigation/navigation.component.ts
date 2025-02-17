import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { UserProfile } from '../../../core/interfaces/api.interface';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    ...ZORRO_MODULES
  ]

})
export class NavigationComponent implements OnInit {
  currentUser$: Observable<UserProfile | null>;
  isCollapsed = false;

  menuItems = [
    {
      title: 'Dashboard',
      icon: 'dashboard',
      route: '/models'
    },
    {
      title: 'AI Models',
      icon: 'robot',
      route: '/models/list'
    },
    {
      title: 'Community',
      icon: 'team',
      route: '/community'
    },
    {
      title: 'Profile',
      icon: 'user',
      route: '/profile'
    }
  ];

  constructor(
    private router: Router,
    private authService: AuthService
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  ngOnInit(): void {}

  logout(): void {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/auth/login']);
    });
  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
  }
}
