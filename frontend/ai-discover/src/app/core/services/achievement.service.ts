import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';
import {
  Achievement,
  UserAchievement,
  AchievementProgress,
  AchievementCategory,
  UserAchievementProgress
} from '../interfaces/achievement.interface';
import { PaginatedResponse } from '../interfaces/common.interface';

@Injectable({
  providedIn: 'root'
})
export class AchievementService {
  private apiUrl = `${environment.apiUrl}/achievements`;
  private userAchievementsUrl = `${environment.apiUrl}/user-achievements`;

  constructor(private http: HttpClient) {}

  // Achievement endpoints
  getAchievements(category?: string): Observable<PaginatedResponse<Achievement>> {
    let params = new HttpParams();
    if (category) {
      params = params.set('category', category);
    }
    return this.http.get<PaginatedResponse<Achievement>>(this.apiUrl, { params });
  }

  getAchievement(id: string): Observable<Achievement> {
    return this.http.get<Achievement>(`${this.apiUrl}/${id}`);
  }

  getCategories(): Observable<AchievementCategory[]> {
    return this.http.get<AchievementCategory[]>(`${this.apiUrl}/categories`);
  }

  // User Achievement endpoints
  getUserAchievements(): Observable<PaginatedResponse<UserAchievement>> {
    return this.http.get<PaginatedResponse<UserAchievement>>(this.userAchievementsUrl);
  }

  getUserAchievement(id: string): Observable<UserAchievement> {
    return this.http.get<UserAchievement>(`${this.userAchievementsUrl}/${id}`);
  }

  getProgress(): Observable<AchievementProgress> {
    return this.http.get<AchievementProgress>(`${this.userAchievementsUrl}/progress`);
  }

  updateProgress(
    achievementId: string,
    progress: UserAchievementProgress
  ): Observable<UserAchievement> {
    return this.http.patch<UserAchievement>(
      `${this.userAchievementsUrl}/${achievementId}/update_progress`,
      progress
    );
  }

  // Admin endpoints (requires admin permissions)
  createAchievement(achievement: Partial<Achievement>): Observable<Achievement> {
    return this.http.post<Achievement>(this.apiUrl, achievement);
  }

  updateAchievement(
    id: string,
    achievement: Partial<Achievement>
  ): Observable<Achievement> {
    return this.http.patch<Achievement>(`${this.apiUrl}/${id}`, achievement);
  }

  deleteAchievement(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  awardAchievement(achievementId: string, userId: string): Observable<UserAchievement> {
    return this.http.post<UserAchievement>(
      `${this.apiUrl}/${achievementId}/award`,
      { user_id: userId }
    );
  }
}
