import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { 
  Discussion, 
  DiscussionComment, 
  CommunityPost, 
  UserActivity,
  UserContributionProfile
} from '../interfaces/community.interface';
import { LoggingService } from './logging.service';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class CommunityService {
  private apiUrl = environment.apiUrl;
  
  private _discussions = new BehaviorSubject<Discussion[]>([]);
  private _communityPosts = new BehaviorSubject<CommunityPost[]>([]);
  private _userActivities = new BehaviorSubject<UserActivity[]>([]);
  private _userContributionProfile = new BehaviorSubject<UserContributionProfile | null>(null);

  discussions$ = this._discussions.asObservable();
  communityPosts$ = this._communityPosts.asObservable();
  userActivities$ = this._userActivities.asObservable();
  userContributionProfile$ = this._userContributionProfile.asObservable();

  constructor(
    private http: HttpClient,
    private loggingService: LoggingService,
    private notificationService: NotificationService
  ) {}

  // Discussions
  getDiscussions(params?: {
    page?: number, 
    page_size?: number, 
    category?: string, 
    tags?: string[]
  }): Observable<Discussion[]> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page);
      if (params.page_size) httpParams = httpParams.set('page_size', params.page_size);
      if (params.category) httpParams = httpParams.set('category', params.category);
      if (params.tags) httpParams = httpParams.set('tags', params.tags.join(','));
    }

    return this.http.get<Discussion[]>(`${this.apiUrl}/community/discussions/`, { params: httpParams })
      .pipe(
        tap(discussions => {
          this._discussions.next(discussions);
          this.loggingService.logInfo({
            operation: 'GetDiscussions',
            message: `Fetched ${discussions.length} discussions`
          });
        }),
        catchError(this.handleError<Discussion[]>('getDiscussions', []))
      );
  }

  createDiscussion(discussionData: Partial<Discussion>): Observable<Discussion> {
    return this.http.post<Discussion>(`${this.apiUrl}/community/discussions/`, discussionData)
      .pipe(
        tap(newDiscussion => {
          const currentDiscussions = this._discussions.value;
          this._discussions.next([...currentDiscussions, newDiscussion]);
          
          this.loggingService.logInfo({
            operation: 'CreateDiscussion',
            message: `Discussion created: ${newDiscussion.title}`,
            details: newDiscussion
          });
          
          this.notificationService.success('Discussion created successfully');
        }),
        catchError(this.handleError<Discussion>('createDiscussion'))
      );
  }

  // Discussion Comments
  getDiscussionComments(discussionId: string, params?: {
    page?: number, 
    page_size?: number
  }): Observable<DiscussionComment[]> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page);
      if (params.page_size) httpParams = httpParams.set('page_size', params.page_size);
    }

    return this.http.get<DiscussionComment[]>(`${this.apiUrl}/community/discussions/${discussionId}/comments/`, { params: httpParams })
      .pipe(
        tap(comments => {
          this.loggingService.logInfo({
            operation: 'GetDiscussionComments',
            message: `Fetched ${comments.length} comments for discussion ${discussionId}`
          });
        }),
        catchError(this.handleError<DiscussionComment[]>('getDiscussionComments', []))
      );
  }

  addDiscussionComment(discussionId: string, commentData: Partial<DiscussionComment>): Observable<DiscussionComment> {
    return this.http.post<DiscussionComment>(`${this.apiUrl}/community/discussions/${discussionId}/comments/`, commentData)
      .pipe(
        tap(newComment => {
          this.loggingService.logInfo({
            operation: 'AddDiscussionComment',
            message: `Comment added to discussion ${discussionId}`,
            details: newComment
          });
          
          this.notificationService.success('Comment added successfully');
        }),
        catchError(this.handleError<DiscussionComment>('addDiscussionComment'))
      );
  }

  // Community Posts
  getCommunityPosts(params?: {
    page?: number, 
    page_size?: number, 
    tags?: string[]
  }): Observable<CommunityPost[]> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page);
      if (params.page_size) httpParams = httpParams.set('page_size', params.page_size);
      if (params.tags) httpParams = httpParams.set('tags', params.tags.join(','));
    }

    return this.http.get<CommunityPost[]>(`${this.apiUrl}/community/posts/`, { params: httpParams })
      .pipe(
        tap(posts => {
          this._communityPosts.next(posts);
          this.loggingService.logInfo({
            operation: 'GetCommunityPosts',
            message: `Fetched ${posts.length} community posts`
          });
        }),
        catchError(this.handleError<CommunityPost[]>('getCommunityPosts', []))
      );
  }

  createCommunityPost(postData: Partial<CommunityPost>): Observable<CommunityPost> {
    return this.http.post<CommunityPost>(`${this.apiUrl}/community/posts/`, postData)
      .pipe(
        tap(newPost => {
          const currentPosts = this._communityPosts.value;
          this._communityPosts.next([...currentPosts, newPost]);
          
          this.loggingService.logInfo({
            operation: 'CreateCommunityPost',
            message: `Community post created: ${newPost.title}`,
            details: newPost
          });
          
          this.notificationService.success('Community post created successfully');
        }),
        catchError(this.handleError<CommunityPost>('createCommunityPost'))
      );
  }

  // User Activity
  getUserActivity(userId: string, params?: {
    page?: number, 
    page_size?: number
  }): Observable<UserActivity[]> {
    let httpParams = new HttpParams();
    if (params) {
      if (params.page) httpParams = httpParams.set('page', params.page);
      if (params.page_size) httpParams = httpParams.set('page_size', params.page_size);
    }

    return this.http.get<UserActivity[]>(`${this.apiUrl}/community/user-activity/${userId}/`, { params: httpParams })
      .pipe(
        tap(activities => {
          this._userActivities.next(activities);
          this.loggingService.logInfo({
            operation: 'GetUserActivity',
            message: `Fetched ${activities.length} user activities`
          });
        }),
        catchError(this.handleError<UserActivity[]>('getUserActivity', []))
      );
  }

  // User Contribution Profile
  getUserContributionProfile(userId: string): Observable<UserContributionProfile> {
    return this.http.get<UserContributionProfile>(`${this.apiUrl}/community/user-contribution/${userId}/`)
      .pipe(
        tap(profile => {
          this._userContributionProfile.next(profile);
          this.loggingService.logInfo({
            operation: 'GetUserContributionProfile',
            message: `Fetched contribution profile for user ${userId}`
          });
        }),
        catchError(this.handleError<UserContributionProfile>('getUserContributionProfile'))
      );
  }

  // Interaction Methods
  likeDiscussion(discussionId: string): Observable<Discussion> {
    return this.http.post<Discussion>(`${this.apiUrl}/community/discussions/${discussionId}/like/`, {})
      .pipe(
        tap(updatedDiscussion => {
          const currentDiscussions = this._discussions.value.map(d => 
            d.id === discussionId ? updatedDiscussion : d
          );
          this._discussions.next(currentDiscussions);
          
          this.notificationService.success('Discussion liked');
        }),
        catchError(this.handleError<Discussion>('likeDiscussion'))
      );
  }

  // Error Handling
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // Log the error to logging service
      this.loggingService.logError({
        operation,
        error: error.message,
        details: error
      });

      // Show error notification
      this.notificationService.error(`Failed to ${operation}: ${error.message}`);

      // Optionally rethrow or return a safe default value
      console.error(`${operation} failed: ${error.message}`);
      return new Observable<T>(observer => observer.next(result as T));
    };
  }
}
