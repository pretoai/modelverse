import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpEvent, HttpResponse, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { LoggingService } from './logging.service';

type ResponseType = 'json' | 'blob' | 'text' | 'arraybuffer';

export interface BaseRequestOptions {
  headers?: HttpHeaders;
  params?: Record<string, string | number | boolean | undefined>;
  reportProgress?: boolean;
  withCredentials?: boolean;
}

export interface JsonRequestOptions<T> extends BaseRequestOptions {
  observe?: 'body';
  responseType?: 'json';
}

export interface EventsRequestOptions extends BaseRequestOptions {
  observe: 'events';
  responseType?: ResponseType;
}

export interface ResponseRequestOptions extends BaseRequestOptions {
  observe: 'response';
  responseType?: ResponseType;
}

export type RequestOptions<T> = JsonRequestOptions<T> | EventsRequestOptions | ResponseRequestOptions;

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly apiUrl = environment.apiUrl;
  private readonly defaultHeaders = new HttpHeaders({
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  });

  constructor(
    private http: HttpClient,
    private loggingService: LoggingService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('access_token');
    return token ? 
      this.defaultHeaders.set('Authorization', `Bearer ${token}`) :
      this.defaultHeaders;
  }

  private handleError<T>(operation = 'operation', retries = 2) {
    return (error: HttpErrorResponse): Observable<T> => {
      const errorMessage = error.error instanceof ErrorEvent 
        ? `Client-side error: ${error.error.message}` 
        : `Server-side error: ${error.status} - ${error.message}`;

      this.loggingService.logError({
        level: 'ERROR',
        operation,
        message: errorMessage,
        details: error.error,
        context: {
          url: error.url || '',
          status: error.status.toString(),
          timestamp: new Date().toISOString()
        }
      });

      return throwError(() => new Error(errorMessage));
    };
  }

  private createHttpParams(params?: Record<string, any>): HttpParams {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value != null) {
          httpParams = httpParams.append(key, value.toString());
        }
      });
    }
    
    return httpParams;
  }

  get<T>(endpoint: string, options?: RequestOptions<T>): Observable<T> | Observable<HttpEvent<T>> | Observable<HttpResponse<T>> {
    return this.http.get<T>(`${this.apiUrl}/${endpoint}`, {
      headers: options?.headers || this.getHeaders(),
      params: this.createHttpParams(options?.params),
      responseType: (options as any)?.responseType || 'json',
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      retry(2),
      catchError(this.handleError<T>('GET'))
    );
  }

  post<T>(endpoint: string, body: any, options?: RequestOptions<T>): Observable<T> | Observable<HttpEvent<T>> | Observable<HttpResponse<T>> {
    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, body, {
      headers: options?.headers || this.getHeaders(),
      responseType: (options as any)?.responseType || 'json',
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      retry(2),
      catchError(this.handleError<T>('POST'))
    );
  }

  put<T>(endpoint: string, body: any, options?: RequestOptions<T>): Observable<T> | Observable<HttpEvent<T>> | Observable<HttpResponse<T>> {
    return this.http.put<T>(`${this.apiUrl}/${endpoint}`, body, {
      headers: options?.headers || this.getHeaders(),
      responseType: (options as any)?.responseType || 'json',
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      retry(2),
      catchError(this.handleError<T>('PUT'))
    );
  }

  delete<T>(endpoint: string, options?: RequestOptions<T>): Observable<T> | Observable<HttpEvent<T>> | Observable<HttpResponse<T>> {
    return this.http.delete<T>(`${this.apiUrl}/${endpoint}`, {
      headers: options?.headers || this.getHeaders(),
      responseType: (options as any)?.responseType || 'json',
      reportProgress: options?.reportProgress,
      withCredentials: options?.withCredentials
    }).pipe(
      retry(2),
      catchError(this.handleError<T>('DELETE'))
    );
  }

  upload<T>(endpoint: string, formData: FormData, options?: RequestOptions<T>): Observable<T> | Observable<HttpEvent<T>> | Observable<HttpResponse<T>> {
    const headers = new HttpHeaders({
      'Accept': 'application/json'
    });

    return this.http.post<T>(`${this.apiUrl}/${endpoint}`, formData, {
      headers: headers,
      responseType: (options as any)?.responseType || 'json',
      reportProgress: options?.reportProgress ?? true,
      withCredentials: options?.withCredentials
    }).pipe(
      catchError(this.handleError<T>('UPLOAD'))
    );
  }
}