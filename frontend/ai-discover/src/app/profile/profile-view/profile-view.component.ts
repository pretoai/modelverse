import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, of } from 'rxjs';
import { map, catchError, takeUntil, startWith } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';

import { UserProfile } from '../../shared/models/user-profile.model';
import { AIModel } from '../../shared/models/ai-model.model';
import { ProfileStats } from '../../shared/models/profile-stats.model';
import { LoggingService } from '../../core/services/logging.service';
import { ZORRO_MODULES } from '@/app/ng-zorro.module';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile-view',
  templateUrl: './profile-view.component.html',
  styles:[],
  standalone:true,
  imports:[
    RouterModule,
    CommonModule,
    FormsModule,
    ...ZORRO_MODULES
  ]
})
export class ProfileViewComponent implements OnInit, OnDestroy {
  user_profile$: Observable<UserProfile | null>;
  user_models$: Observable<AIModel[]>;
  profile_stats$: Observable<ProfileStats>;
  private destroy$ = new Subject<void>();

  constructor(
    private http: HttpClient,
    private loggingService: LoggingService
  ) {
    this.user_profile$ = this.loadUserProfile();
    this.user_models$ = this.loadUserModels();
    this.profile_stats$ = this.loadProfileStats();
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadUserProfile(): Observable<UserProfile | null> {
    return this.http.get<UserProfile>('profile').pipe(
      map(profile => {
        if (!profile) {
          this.loggingService.logWarn({
            operation: 'LoadUserProfile',
            message: 'No user profile found'
          });
          return null;
        }
        
        // Ensure all properties are present
        return {
          ...profile,
          first_name: profile.first_name || '',
          last_name: profile.last_name || '',
          bio: profile.bio || '',
          skills: profile.skills || [],
          interests: profile.interests || [],
          location: profile.location || '',
          website: profile.website || '',
          github_username: profile.github_username || '',
          linkedin_profile: profile.linkedin_profile || '',
          created_at: profile.created_at || new Date(),
          updated_at: profile.updated_at || new Date()
        };
      }),
      catchError(error => {
        this.loggingService.logError({
          operation: 'LoadUserProfile',
          message: 'Failed to load user profile',
          error: error
        });
        return of(null);
      }),
      startWith(null)
    );
  }

  private loadUserModels(): Observable<AIModel[]> {
    return this.http.get<AIModel[]>('models/user').pipe(
      map(models => models || []),
      catchError(error => {
        // this.loggingService.logError('Error loading user models:', error);
        return of([]);
      })
    );
  }

  private loadProfileStats(): Observable<ProfileStats> {
    return this.http.get<ProfileStats>('profile/stats').pipe(
      map(stats => {
        if (!stats) {
          return this.getDefaultProfileStats();
        }
        
        // Ensure all properties are present
        return {
          ...stats,
          total_models: stats.total_models || 0,
          total_downloads: stats.total_downloads || 0,
          community_rating: stats.community_rating || 0,
          contribution_level: stats.contribution_level || 'Beginner',
          total_comments: stats.total_comments || 0,
          total_likes: stats.total_likes || 0,
          joined_date: stats.joined_date || new Date()
        };
      }),
      catchError(error => {
        this.loggingService.logError({
          operation: 'LoadProfileStats',
          message: 'Failed to load profile stats',
          error: error
        });
        return of(this.getDefaultProfileStats());
      }),
      startWith(this.getDefaultProfileStats())
    );
  }

  private getDefaultProfileStats(): ProfileStats {
    return {
      total_models: 0,
      total_downloads: 0,
      community_rating: 0,
      contribution_level: 'Beginner',
      total_comments: 0,
      total_likes: 0,
      joined_date: new Date()
    };
  }

  downloadModel(model: AIModel): void {
    this.http.post(`models/${model.id}/download`, {})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loggingService.logInfo({
            operation: 'ModelDownload',
            message: `Downloaded model: ${model.name}`
          });
        },
        error: (err: Error) => {
          this.loggingService.logError({
            operation: 'ModelDownload',
            message: `Failed to download model: ${model.name}`,
            details: err.message
          });
        }
      });
  }

  viewModelDetails(modelId: string): void {
    this.loggingService.logInfo({
      operation: 'ViewModelDetails',
      message: `Viewing details for model ${modelId}`
    });
    // Navigate to model details page
  }
}
