import { Component, OnInit } from '@angular/core';
import { Observable, of, forkJoin } from 'rxjs';
import { catchError, map, finalize } from 'rxjs/operators';
import { HttpClient, HttpEvent, HttpResponse } from '@angular/common/http';
import { environment } from '@/environments/environment';

import { DashboardStats } from '../../shared/models/dashboard-stats.model';
import { RecentActivity } from '../../shared/models/recent-activity.model';
import { UserProfile } from '../../shared/models/user-profile.model';
import { AIModel } from '../../shared/models/ai-model.model';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeroComponent } from '../../shared/components/hero/hero.component';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar.component';
import { TrendingModelsComponent } from '../../shared/components/trending-models/trending-models.component';

interface DashboardStatsResponse {
  totalModels: number;
  userModels: number;
  communityModels: number;
  topRatedModel?: any;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HeroComponent,
    SearchBarComponent,
    TrendingModelsComponent,
    ...ZORRO_MODULES
  ]
})
export class DashboardComponent implements OnInit {
  dashboardStats: DashboardStats = {
    total_models: 0,
    user_models: 0,
    community_models: 0,
    top_rated_model: undefined
  };
  recentActivities: RecentActivity[] = [];
  currentUser: UserProfile | null = null;
  loading = true;
  error: string | null = null;

  constructor(
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  private loadDashboardData() {
    this.loading = true;
    this.error = null;
    
    forkJoin({
      stats: this.loadDashboardStats(),
      activities: this.loadRecentActivities()
    }).pipe(
      finalize(() => this.loading = false),
      catchError(err => {
        this.error = 'Failed to load dashboard data';
        return of({ 
          stats: {
            total_models: 0,
            user_models: 0,
            community_models: 0,
            top_rated_model: undefined
          }, 
          activities: [] 
        });
      })
    ).subscribe(result => {
      this.dashboardStats = result.stats;
      this.recentActivities = result.activities;
    });
  }

  private loadDashboardStats(): Observable<DashboardStats> {
    const requestOptions = {
      observe: 'body' as const,
      responseType: 'json' as const
    };

    return this.http.get<DashboardStatsResponse>(`${environment.userUrl}/dashboard/stats`, requestOptions).pipe(
      map(response => {
        // Type-safe mapping of response to DashboardStats
        const topRatedModel: AIModel | undefined = response.topRatedModel 
          ? {
              id: response.topRatedModel.id || '',
              name: response.topRatedModel.name || '',
              description: response.topRatedModel.description || '',
              category: response.topRatedModel.category || '',
              type: response.topRatedModel.type || 'model',
              version: response.topRatedModel.version || '1.0.0',
              visibility: response.topRatedModel.visibility || 'public',
              rating: response.topRatedModel.rating || 0,
              total_ratings: response.topRatedModel.total_ratings || 0,
              top_rated: response.topRatedModel.top_rated || 'false',
              downloads: response.topRatedModel.downloads || 0,     // Provide default if missing
              framework: response.topRatedModel.framework || 'N/A',
              created_at: new Date(response.topRatedModel.created_at),
              updated_at: new Date(response.topRatedModel.updated_at),
              creator: {
                id: response.topRatedModel.creator?.id || '',
                username: response.topRatedModel.creator?.username || '',
                avatar: response.topRatedModel.creator?.avatar
              }
            }
          : undefined;

        return {
          total_models: response.totalModels,
          user_models: response.userModels,
          community_models: response.communityModels,
          top_rated_model: topRatedModel
        };
      }),
      catchError(error => {
        console.error('Error loading dashboard stats:', error);
        return of({
          total_models: 0,
          user_models: 0,
          community_models: 0,
          top_rated_model: undefined
        });
      })
    );
  }

  private loadRecentActivities(): Observable<RecentActivity[]> {
    return this.http.get<any[]>(`${environment.userUrl}/dashboard/activities`).pipe(
      map(activities => activities.map(activity => ({
        id: activity.id,
        type: activity.type,
        title: activity.description, // Map description to title
        description: activity.description,
        timestamp: new Date(activity.timestamp),
        user: {
          id: activity.user?.id,
          username: activity.user?.username
        }
      }))),
      catchError(error => {
        console.error('Error loading recent activities:', error);
        return of([]);
      })
    );
  }

  // Refresh dashboard data
  refreshDashboard(): void {
    this.loadDashboardData();
  }
}
