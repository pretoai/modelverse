import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject, throwError } from 'rxjs';
import { map, debounceTime, switchMap, catchError, tap } from 'rxjs/operators';
import { 
  LeaderboardState, 
  ContributorStats, 
  ModelStats, 
  LeaderboardTab,
  ContributorSortOption,
  ModelSortOption,
  FetchResult,
  LeaderboardResponse
} from '../models/leaderboard.types';
import { environment } from '@/environments/environment';

const INITIAL_STATE: LeaderboardState = {
  activeTab: 'contributors',
  sortBy: 'engagement',
  currentPage: 1,
  itemsPerPage: 10,
  data: [],
  isLoading: false,
  totalCount: 0
};

@Injectable({
  providedIn: 'root'
})
export class LeaderboardService {
  private state = new BehaviorSubject<LeaderboardState>(INITIAL_STATE);
  private refreshTrigger = new Subject<void>();

  constructor(private http: HttpClient) {
    // Set up automatic refresh when filters change
    this.refreshTrigger.pipe(
      debounceTime(300),
      switchMap(() => this.fetchData())
    ).subscribe();
  }

  // State Getters
  get state$(): Observable<LeaderboardState> {
    return this.state.asObservable();
  }

  get currentState(): LeaderboardState {
    return this.state.getValue();
  }

  // State Updates
  setTab(tab: LeaderboardTab): void {
    this.updateState({ activeTab: tab, currentPage: 1, data: [] });
    this.refresh();
  }

  setSortBy(sortBy: ContributorSortOption | ModelSortOption): void {
    this.updateState({ sortBy, currentPage: 1, data: [] });
    this.refresh();
  }

  setPage(page: number): void {
    this.updateState({ currentPage: page });
    this.refresh();
  }

  // Data Fetching
  // Data Fetching
private fetchData(): Observable<FetchResult> {
  const { activeTab, sortBy, currentPage, itemsPerPage } = this.currentState;
  
  this.updateState({ isLoading: true });

  const params = new HttpParams()
    .set('page', currentPage.toString())
    .set('limit', itemsPerPage.toString())
    .set('sort_by', sortBy);

  const endpoint = `/api/leaderboard/${activeTab}`;

  return this.http.get<LeaderboardResponse>(endpoint, { params }).pipe(
    map(response => {
      const items = activeTab === 'contributors' ? response.contributors : response.models;
      
      if (!items) {
        throw new Error(`No ${activeTab} data found in response`);
      }

      return {
        data: items.map((item, index) => ({
          ...item,
          rank: (currentPage - 1) * itemsPerPage + index + 1
        })),
        totalCount: response.total_count
      };
    }),
    tap(({ data, totalCount }) => {
      this.updateState({
        data,
        totalCount,
        isLoading: false,
        error: undefined
      });
    }),
    catchError(error => {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to load leaderboard data';
        
      this.updateState({
        error: errorMessage,
        isLoading: false,
        data: [],
        totalCount: 0
      });
      
      return throwError(() => error);
    })
  );
}

  // Direct Data Fetching Methods
  getContributors(page: number, limit: number, sortBy: string): Observable<{ results: ContributorStats[]; total: number }> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('sort_by', sortBy);

    return this.http.get<any>(`${environment.apiUrl}/leaderboard/contributors`, { params }).pipe(
      map(response => ({
        results: response.contributors.map((item: any, index: number) => ({
          ...item,
          rank: (page - 1) * limit + index + 1
        })),
        total: response.total_count
      }))
    );
  }

  getModels(page: number, limit: number, sortBy: string): Observable<{ results: ModelStats[]; total: number }> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('sort_by', sortBy);

    return this.http.get<any>('/api/leaderboard/models', { params }).pipe(
      map(response => ({
        results: response.models.map((item: any, index: number) => ({
          ...item,
          rank: (page - 1) * limit + index + 1
        })),
        total: response.total_count
      }))
    );
  }

  // Helper Methods
  private updateState(patch: Partial<LeaderboardState>): void {
    this.state.next({
      ...this.currentState,
      ...patch
    });
  }

  refresh(): void {
    this.refreshTrigger.next();
  }
}
