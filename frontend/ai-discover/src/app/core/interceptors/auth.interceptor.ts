import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

export const AuthInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Skip auth header for refresh token request
  if (req.url.includes('refresh-token') || req.url.includes('login')) {
    return next(req);
  }

  const token = authService.getAccessToken();
  if (token) {
    req = addTokenToRequest(req, token);
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('refresh-token')) {
        // Token expired or invalid, attempt to refresh
        return handleUnauthorizedError(req, next, authService, router);
      }
      return throwError(() => error);
    })
  );
};

function addTokenToRequest(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({
    setHeaders: {
      Authorization: 'Bearer ' + token
    }
  });
}

function handleUnauthorizedError(
  request: HttpRequest<unknown>, 
  next: HttpHandlerFn, 
  authService: AuthService, 
  router: Router
): Observable<HttpEvent<unknown>> {
  return authService.refreshToken().pipe(
    switchMap((newToken) => {
      if (!newToken) {
        throw new Error('Failed to refresh token');
      }
      // Retry the original request with new token
      const newRequest = addTokenToRequest(request, newToken);
      return next(newRequest);
    }),
    catchError((refreshError) => {
      // If refresh fails, redirect to login
      authService.logout().subscribe(() => {
        router.navigate(['/auth/login'], { 
          queryParams: { 
            returnUrl: router.url 
          }
        });
      });
      return throwError(() => refreshError);
    })
  );
}