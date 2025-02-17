import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { HeroService } from './hero.service';
import { AuthService } from '@/app/core/services/auth.service';
import { CommonModule } from '@angular/common';
import { StatisticCardComponent } from '../statistic-card/statistic-card.component';
import { RouterModule } from '@angular/router';

interface HeroStats {
  total_models: number;
  active_contributors: number;
  total_upvotes: number;
}

@Component({
  selector: 'app-hero',
  template: `
    <div class="relative bg-gradient-to-r from-blue-600 to-indigo-700 py-16">
      <!-- Background Pattern -->
      <div class="absolute inset-0 opacity-10 bg-pattern"></div>
      
      <!-- Content Container -->
      <div class="container mx-auto px-4 relative">
        <!-- Main Content -->
        <div class="text-center mb-12">
          <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">
            Discover Top AI Models & Community Insights
          </h1>
          <p class="text-xl text-blue-100 mb-8">
            Explore, compare, and engage with the AI community
          </p>
          
          <!-- CTA Buttons -->
          <div class="flex justify-center gap-4">
            <button *ngIf="isLoggedIn" 
                    nz-button nzType="primary" nzSize="large"
                    (click)="navigateTo('/models/discovery')"
                    class="bg-white text-blue-600 hover:bg-blue-50">
              Explore Models
            </button>
            <button *ngIf="isLoggedIn" 
                    nz-button nzSize="large"
                    (click)="navigateTo('/models/upload')"
                    class="border-white text-white hover:bg-blue-600">
              Contribute a Model
            </button>
            <button *ngIf="!isLoggedIn" 
                    nz-button nzType="primary" nzSize="large"
                    (click)="navigateTo('/auth/signup')"
                    class="bg-white text-blue-600 hover:bg-blue-50">
              Sign Up to Explore
            </button>
          </div>
        </div>
        
        <!-- Statistics -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <app-statistic-card
            [value]="stats?.total_models || 0"
            label="AI Models">
          </app-statistic-card>
          <app-statistic-card
            [value]="stats?.active_contributors || 0"
            label="AI Experts">
          </app-statistic-card>
          <app-statistic-card
            [value]="stats?.total_upvotes || 0"
            label="Community Votes">
          </app-statistic-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bg-pattern {
      background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
    }
  `],
  standalone: true,
  imports: [
    CommonModule,
    StatisticCardComponent,
    RouterModule
  ]
})
export class HeroComponent implements OnInit {
  stats: HeroStats | null = null;
  isLoggedIn = false;

  constructor(
    private heroService: HeroService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadStats();
    this.isLoggedIn = this.authService.isLoggedIn();
  }

  private loadStats(): void {
    this.heroService.getStats().subscribe({
      next: (stats) => this.stats = stats,
      error: (error) => console.error('Error loading hero stats:', error)
    });
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }
}
