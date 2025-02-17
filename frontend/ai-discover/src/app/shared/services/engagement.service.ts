import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '@/environments/environment';

export interface Comment {
isSubmitting: boolean;
isEditing: any;
  id: number;
  user: {
    id: number;
    username: string;
    avatar_url: string;
  };
  content: string;
  created_at: string;
  updated_at: string;
  is_edited: boolean;
  reply_count: number;
  is_owner: boolean;
  replies?: Comment[];
}

export interface ModelEngagement {
  upvote_count: number;
  comment_count: number;
  engagement_score: number;
  last_activity: string;
  is_upvoted: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class EngagementService {
  private apiUrl = environment.apiUrl;
  private modelEngagementCache = new Map<number, BehaviorSubject<ModelEngagement>>();

  constructor(private http: HttpClient) {}

  private getOrCreateEngagementSubject(modelId: number): BehaviorSubject<ModelEngagement> {
    if (!this.modelEngagementCache.has(modelId)) {
      this.modelEngagementCache.set(modelId, new BehaviorSubject<ModelEngagement>({
        upvote_count: 0,
        comment_count: 0,
        engagement_score: 0,
        last_activity: new Date().toISOString(),
        is_upvoted: false
      }));
    }
    return this.modelEngagementCache.get(modelId)!;
  }

  getModelEngagement(modelId: number): Observable<ModelEngagement> {
    const subject = this.getOrCreateEngagementSubject(modelId);
    
    // Fetch fresh data
    this.http.get<ModelEngagement>(`${this.apiUrl}/models/${modelId}/engagement`)
      .subscribe(engagement => subject.next(engagement));
    
    return subject.asObservable();
  }

  toggleUpvote(modelId: number): Observable<{status: string; upvote_count: number}> {
    return this.http.post<{status: string; upvote_count: number}>(
      `${this.apiUrl}/models/${modelId}/upvote`, {}
    ).pipe(
      tap(response => {
        const subject = this.getOrCreateEngagementSubject(modelId);
        const current = subject.value;
        subject.next({
          ...current,
          upvote_count: response.upvote_count,
          is_upvoted: response.status === 'Upvote added'
        });
      })
    );
  }

  getComments(modelId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/models/${modelId}/comments`);
  }

  getComment(modelId: number, commentId: number): Observable<Comment> {
    return this.http.get<Comment>(`${this.apiUrl}/models/${modelId}/comments/${commentId}`);
  }

  createComment(modelId: number, content: string, parentId?: number): Observable<Comment> {
    return this.http.post<Comment>(`${this.apiUrl}/models/${modelId}/comments`, {
      content,
      parent_id: parentId
    }).pipe(
      tap(() => {
        const subject = this.getOrCreateEngagementSubject(modelId);
        const current = subject.value;
        subject.next({
          ...current,
          comment_count: current.comment_count + 1
        });
      })
    );
  }

  updateComment(modelId: number, commentId: number, content: string): Observable<Comment> {
    return this.http.put<Comment>(
      `${this.apiUrl}/models/${modelId}/comments/${commentId}`,
      { content }
    );
  }

  deleteComment(modelId: number, commentId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/models/${modelId}/comments/${commentId}`
    ).pipe(
      tap(() => {
        const subject = this.getOrCreateEngagementSubject(modelId);
        const current = subject.value;
        subject.next({
          ...current,
          comment_count: current.comment_count - 1
        });
      })
    );
  }
}
