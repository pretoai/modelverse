import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject, catchError, map, tap, timer } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import { Discussion, DiscussionCategory, DiscussionSortOption, DiscussionState, Reply, PaginatedDiscussionResponse } from '../models/discussion.types';
import { environment } from '@/environments/environment';
import { AuthService } from '@/app/core/services/auth.service';

const initialState: DiscussionState = {
  discussions: [],
  categories: [],
  sortBy: 'latest',
  isLoading: false,
  page: 1,
  pageSize: 10,
  total: 0
};

@Injectable({
  providedIn: 'root'
})
export class DiscussionService {
  private state = new BehaviorSubject<DiscussionState>(initialState);
  state$ = this.state.asObservable();
  
  private wsSubject?: WebSocketSubject<any>;
  private replyUpdates = new Subject<Reply>();
  replyUpdates$ = this.replyUpdates.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.setupWebSocket();
  }

  // Discussion CRUD Operations
  getDiscussions(
    category?: string,
    sortBy: DiscussionSortOption = 'latest',
    page: number = 1,
    pageSize: number = 10
  ): Observable<PaginatedDiscussionResponse> {
    this.setState({ isLoading: true });

    const params = new HttpParams()
      .set('category', category || '')
      .set('sort_by', sortBy)
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    return this.http.get<PaginatedDiscussionResponse>(`${environment.apiUrl}/discussions`, { params })
      .pipe(
        tap(response => {
          this.setState({
            discussions: response.discussions,
            total: response.total,
            page,
            pageSize,
            sortBy,
            selectedCategory: category,
            isLoading: false
          });
        }),
        catchError(error => {
          this.setState({ error: error.message, isLoading: false });
          throw error;
        })
      );
  }

  getDiscussion(id: number): Observable<Discussion> {
    return this.http
      .get<Discussion>(`${environment.apiUrl}/discussions/${id}`)
      .pipe(
        tap(discussion => {
          this.joinDiscussionRoom(discussion.id);
        })
      );
  }

  createDiscussion(data: {
    title: string;
    content: string;
    categoryId: number;
    tags: string[];
  }): Observable<Discussion> {
    return this.http
      .post<Discussion>(`${environment.apiUrl}/discussions`, data)
      .pipe(
        tap(discussion => {
          this.joinDiscussionRoom(discussion.id);
        })
      );
  }

  // Reply Operations
  getReplies(discussionId: number): Observable<Reply[]> {
    return this.http
      .get<{ replies: Reply[] }>(`${environment.apiUrl}/discussions/${discussionId}/replies`)
      .pipe(map(response => response.replies));
  }

  createReply(data: {
    discussionId: number;
    content: string;
    parentReplyId?: number;
    mentions: string[];
  }): Observable<Reply> {
    return this.http
      .post<Reply>(`${environment.apiUrl}/discussions/${data.discussionId}/replies`, data)
      .pipe(
        tap(reply => {
          this.wsSubject?.next({
            type: 'new_reply',
            data: reply
          });
        })
      );
  }

  // Upvote Operations
  upvoteDiscussion(discussionId: number): Observable<void> {
    return this.http
      .post<void>(`${environment.apiUrl}/discussions/${discussionId}/upvote`, {});
  }

  upvoteReply(discussionId: number, replyId: number): Observable<void> {
    return this.http
      .post<void>(`${environment.apiUrl}/discussions/${discussionId}/replies/${replyId}/upvote`, {});
  }

  // Category Operations
  getCategories(): Observable<DiscussionCategory[]> {
    return this.http
      .get<{ categories: DiscussionCategory[] }>(
        `${environment.apiUrl}/discussions/categories`
      )
      .pipe(
        tap(response => {
          this.setState({ categories: response.categories });
        }),
        map(response => response.categories)
      );
  }

  // WebSocket Management
  private setupWebSocket() {
    const token = this.authService.getAccessToken();
    if (!token) return;

    this.wsSubject = webSocket({
      url: `${environment.websocketUrl}/discussions?token=${token}`,
      openObserver: {
        next: () => {
          console.log('WebSocket connected');
        }
      },
      closeObserver: {
        next: () => {
          console.log('WebSocket disconnected. Retrying in 5s...');
          timer(5000).subscribe(() => this.setupWebSocket());
        }
      }
    });

    this.wsSubject.subscribe({
      next: (message) => {
        if (message.type === 'new_reply') {
          this.replyUpdates.next(message.data);
        }
      },
      error: (error) => {
        console.error('WebSocket error:', error);
      }
    });
  }

  private joinDiscussionRoom(discussionId: number) {
    this.wsSubject?.next({
      type: 'join_room',
      data: { discussionId }
    });
  }

  private setState(newState: Partial<DiscussionState>) {
    this.state.next({
      ...this.state.value,
      ...newState
    });
  }
}
