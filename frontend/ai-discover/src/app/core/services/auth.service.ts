import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { map, tap, catchError, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  UserProfile,
  SocialAuthResponse 
} from '../interfaces/api.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<UserProfile | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();

  private userUrl = environment.userUrl;
  // private apiUrl = environment.userUrl;

  constructor(private http: HttpClient) {
    this.initializeUserFromStorage();
  }

  private initializeUserFromStorage() {
    const storedUser = localStorage.getItem('user_profile');
    const token = this.getAccessToken();
    const refreshToken = this.getRefreshToken();
    
    if (storedUser && token && refreshToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        this.currentUserSubject.next(parsedUser);
        this.isLoggedInSubject.next(true);
        
        // Validate token silently
        this.validateToken().pipe(
          catchError(() => of(false))
        ).subscribe(isValid => {
          if (!isValid) {
            this.refreshToken().pipe(
              catchError(() => {
                this.clearSession();
                return of(null);
              })
            ).subscribe(newToken => {
              if (!newToken) {
                this.clearSession();
              } else {
                this.isLoggedInSubject.next(true);
              }
            });
          }
        });
      } catch (error) {
        this.clearSession();
      }
    } else {
      this.clearSession();
    }
  }

  login(credentials: LoginRequest): Observable<UserProfile> {
    return this.http.post<AuthResponse>(`${this.userUrl}/auth/login/`, credentials).pipe(
      tap(response => this.setSession(response)),
      map(response => response.user)
    );
  }

  register(userData: RegisterRequest): Observable<UserProfile> {
    return this.http.post<AuthResponse>(`${this.userUrl}/auth/register/`, userData).pipe(
      tap(response => this.setSession(response)),
      map(response => response.user)
    );
  }

  loginWithGoogle(): Observable<UserProfile> {
    return this.http.get<{auth_url: string}>(`${this.userUrl}/auth/google/`).pipe(
      switchMap(response => {
        if (!response.auth_url) {
          return throwError(() => new Error('No auth URL provided'));
        }
        return this.handleSocialAuth(response.auth_url);
      })
    );
  }

  loginWithGithub(): Observable<UserProfile> {
    return this.http.get<{auth_url: string}>(`${this.userUrl}/auth/github/`).pipe(
      switchMap(response => {
        if (!response.auth_url) {
          return throwError(() => new Error('No auth URL provided'));
        }
        return this.handleSocialAuth(response.auth_url);
      })
    );
  }

  disconnectSocialProvider(provider: 'google' | 'github'): Observable<any> {
    return this.http.post(`${this.userUrl}/auth/${provider}/disconnect/`, {}).pipe(
      tap(() => {
        // Update user profile if needed
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          if (provider === 'google') {
            currentUser.google_id = null;
          } else if (provider === 'github') {
            currentUser.github_id = null;
          }
          this.currentUserSubject.next(currentUser);
          localStorage.setItem('user_profile', JSON.stringify(currentUser));
        }
      })
    );
  }

  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.userUrl}/auth/forgot-password/`, { email });
  }

  resetPassword(token: string, new_password: string): Observable<any> {
    return this.http.post(`${this.userUrl}/auth/reset-password/`, { 
      token, 
      new_password 
    });
  }

  private handleSocialAuth(authUrl: string): Observable<UserProfile> {
    const width = 600;
    const height = 700;
    const left = window.innerWidth / 2 - width / 2;
    const top = window.innerHeight / 2 - height / 2;
    
    const popup = window.open(
      authUrl,
      'Social Auth',
      `width=${width},height=${height},left=${left},top=${top}`
    );
    
    if (!popup) {
      return throwError(() => new Error('Popup blocked. Please allow popups for this site.'));
    }
    
    return new Observable(observer => {
      const messageHandler = (event: MessageEvent) => {
        // Only accept messages from our application
        if (event.origin !== window.location.origin) {
          return;
        }

        try {
          const data = event.data;
          
          if (data.type === 'social_auth_success') {
            const { access_token, refresh_token, user } = data;
            
            // Set the session
            this.setSession({
              access: access_token,
              refresh: refresh_token,
              user: user
            });
            
            observer.next(user);
            observer.complete();
          } else if (data.type === 'social_auth_error') {
            observer.error(new Error(data.error || 'Authentication failed'));
          }
        } catch (error) {
          observer.error(new Error('Invalid response received'));
        } finally {
          popup.close();
          window.removeEventListener('message', messageHandler);
        }
      };

      window.addEventListener('message', messageHandler);

      // Check if popup is closed
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', messageHandler);
          observer.error(new Error('Authentication cancelled'));
        }
      }, 1000);

      return () => {
        window.removeEventListener('message', messageHandler);
        clearInterval(checkClosed);
        popup.close();
      };
    });
  }

  logout(): Observable<void> {
    return this.http.post(`${this.userUrl}/auth/logout/`, {}).pipe(
      tap({
        complete: () => this.clearSession()
      }),
      map(() => void 0),
      catchError((error) => {
        this.clearSession();
        return of(void 0);
      })
    );
  }

  refreshToken(): Observable<string> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    return this.http.post<AuthResponse>(`${this.userUrl}/auth/token/refresh/`, { 
      refresh: refreshToken 
    }).pipe(
      tap(response => {
        if (response.access) {
          localStorage.setItem('access_token', response.access);
          if (response.refresh) {
            localStorage.setItem('refresh_token', response.refresh);
          }
          if (response.user) {
            localStorage.setItem('user_profile', JSON.stringify(response.user));
            this.currentUserSubject.next(response.user);
          }
        } else {
          throw new Error('No access token in refresh response');
        }
      }),
      map(response => response.access),
      catchError(error => {
        this.clearSession();
        return throwError(() => error);
      })
    );
  }

  validateToken(): Observable<boolean> {
    const token = this.getAccessToken();
    if (!token) {
      return of(false);
    }

    return this.http.post<{valid: boolean}>(`${this.userUrl}/auth/token/verify/`, { 
      token 
    }).pipe(
      map(response => response.valid),
      catchError(() => of(false))
    );
  }

  isLoggedIn(): boolean {
    return !!this.getAccessToken() && !!this.currentUserSubject.value;
  }

  getCurrentUser(): UserProfile | null {
    return this.currentUserSubject.value;
  }

  getAccessToken(): string | null {
    return localStorage.getItem('access_token');
  }

  private getRefreshToken(): string | null {
    return localStorage.getItem('refresh_token');
  }

  private setSession(authResponse: AuthResponse): void {
    if (authResponse.access) {
      localStorage.setItem('access_token', authResponse.access);
    }
    if (authResponse.refresh) {
      localStorage.setItem('refresh_token', authResponse.refresh);
    }
    if (authResponse.user) {
      localStorage.setItem('user_profile', JSON.stringify(authResponse.user));
      this.currentUserSubject.next(authResponse.user);
    }
    this.isLoggedInSubject.next(!!authResponse.access && !!authResponse.user);
  }

  private clearSession(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_profile');
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
  }
}
