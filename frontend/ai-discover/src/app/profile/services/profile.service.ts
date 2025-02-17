import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { BadgeNotificationService } from '../../shared/services/badge-notification.service';

export interface Profile {
  user: {
    username: string;
    email: string;
  };
  bio: string;
  profilePicture: string;
  enterprise_company: string;
}

export interface ProfileStats {
  contribution_count: number;
  total_upvotes: number;
  member_since: string;
  last_30_days: {
    total_discussions: number;
    total_replies: number;
    total_upvotes_given: number;
    total_upvotes_received: number;
  };
  daily_streak: number;
}

export interface ProfilePictureResponse {
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = environment.apiUrl;
  private profileSubject = new BehaviorSubject<Profile | null>(null);
  public profile$ = this.profileSubject.asObservable();

  constructor(private http: HttpClient, private badgeNotification: BadgeNotificationService) {}

  getProfile(): Observable<Profile> {
    return this.http.get<Profile>(`${this.apiUrl}/profile`).pipe(
      tap(profile => this.profileSubject.next(profile))
    );
  }

  updateProfile(profileData: Partial<Profile>): Observable<Profile> {
    return this.http.patch<Profile>(`${this.apiUrl}/profile`, profileData).pipe(
      tap(profile => this.profileSubject.next(profile))
    );
  }

  uploadProfilePicture(file: File): Observable<ProfilePictureResponse> {
    const formData = new FormData();
    formData.append('profile_picture', file);

    return this.http.post<ProfilePictureResponse>(`${this.apiUrl}/profile/upload-picture`, formData).pipe(
      tap(response => {
        const currentProfile = this.profileSubject.value;
        if (currentProfile) {
          this.profileSubject.next({
            ...currentProfile,
            profilePicture: response.url
          });
        }
      })
    );
  }

  getStats(): Observable<ProfileStats> {
    return this.http.get<ProfileStats>(`${this.apiUrl}/profile/stats`);
  }

  getBadges(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/profile/badges`);
  }

  getEngagement(days: number = 30): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/profile/engagement`, {
      params: { days: days.toString() }
    });
  }

  getContributions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/profile/contributions`);
  }

  checkBadges(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/check-badges`).pipe(
      tap(badges => {
        // Check for newly earned badges
        badges.forEach(badge => {
          if (badge.isEarned && this.isNewlyEarned(badge)) {
            this.badgeNotification.showBadgeEarned({
              id: badge.id,
              name: badge.name,
              description: badge.description,
              icon: badge.icon,
              level: badge.level
            });
          }
        });
      })
    );
  }

  private isNewlyEarned(badge: any): boolean {
    if (!badge.earnedAt) return false;
    const earnedDate = new Date(badge.earnedAt);
    const now = new Date();
    const diffHours = (now.getTime() - earnedDate.getTime()) / (1000 * 60 * 60);
    return diffHours <= 24;
  }
}
