import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { environment } from '@/environments/environment';
import { FollowResponse } from '../models/follow-response.model';
import { LikeResponse } from '../models/like-response.model';
import { PlaygroundConfig } from '../models/playground-config.model';
import { PlaygroundResult } from '../models/playground-result.model';

@Injectable({
  providedIn: 'root'
})
export class ModelVersionService {
  private readonly apiUrl = environment.apiUrl;
  private playgroundStatus = new BehaviorSubject<'idle' | 'initializing' | 'ready' | 'error'>('idle');

  constructor(private http: HttpClient) {}

  // Version Management
  getVersionDetails(modelId: string, version: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/models/${modelId}/versions/${version}`).pipe(
      catchError(error => {
        console.error('Error fetching version details:', error);
        throw new Error('Failed to fetch version details');
      })
    );
  }

  compareVersions(modelId: string, version1: string, version2: string): Observable<any> {
    const params = new HttpParams()
      .set('v1', version1)
      .set('v2', version2);

    return this.http.get(`${this.apiUrl}/models/${modelId}/compare-versions`, { params }).pipe(
      catchError(error => {
        console.error('Error comparing versions:', error);
        throw new Error('Failed to compare versions');
      })
    );
  }

  // Playground Management
  initializePlayground(modelId: string): Observable<PlaygroundConfig> {
    this.playgroundStatus.next('initializing');

    return this.http.post<PlaygroundConfig>(`${this.apiUrl}/models/${modelId}/playground/initialize`, {}).pipe(
      tap(() => this.playgroundStatus.next('ready')),
      catchError(error => {
        this.playgroundStatus.next('error');
        console.error('Error initializing playground:', error);
        throw new Error('Failed to initialize playground');
      })
    );
  }

  runPlayground(modelId: string, input: any): Observable<PlaygroundResult> {
    if (this.playgroundStatus.value !== 'ready') {
      throw new Error('Playground not initialized');
    }

    return this.http.post<PlaygroundResult>(`${this.apiUrl}/models/${modelId}/playground/run`, {
      input,
      timestamp: new Date().toISOString()
    }).pipe(
      catchError(error => {
        console.error('Error running playground:', error);
        throw new Error('Failed to run playground');
      })
    );
  }

  getPlaygroundStatus(): Observable<'idle' | 'initializing' | 'ready' | 'error'> {
    return this.playgroundStatus.asObservable();
  }

  resetPlayground(modelId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/models/${modelId}/playground/reset`, {}).pipe(
      tap(() => this.playgroundStatus.next('idle')),
      catchError(error => {
        console.error('Error resetting playground:', error);
        throw new Error('Failed to reset playground');
      })
    );
  }

  // Model Interaction
  toggleModelLike(modelId: string): Observable<LikeResponse> {
    return this.http.post<LikeResponse>(`${this.apiUrl}/models/${modelId}/toggle-like`, {}).pipe(
      catchError(error => {
        console.error('Error toggling model like:', error);
        throw new Error('Failed to toggle like status');
      })
    );
  }

  toggleCreatorFollow(creatorId: string): Observable<FollowResponse> {
    return this.http.post<FollowResponse>(`${this.apiUrl}/creators/${creatorId}/toggle-follow`, {}).pipe(
      catchError(error => {
        console.error('Error toggling creator follow:', error);
        throw new Error('Failed to toggle follow status');
      })
    );
  }

  // Model Training
  startTraining(modelId: string, config: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/models/${modelId}/train`, config).pipe(
      catchError(error => {
        console.error('Error starting training:', error);
        throw new Error('Failed to start training');
      })
    );
  }

  getTrainingStatus(modelId: string, trainingId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/models/${modelId}/training/${trainingId}/status`).pipe(
      catchError(error => {
        console.error('Error fetching training status:', error);
        throw new Error('Failed to fetch training status');
      })
    );
  }

  stopTraining(modelId: string, trainingId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/models/${modelId}/training/${trainingId}/stop`, {}).pipe(
      catchError(error => {
        console.error('Error stopping training:', error);
        throw new Error('Failed to stop training');
      })
    );
  }

  // Model Deployment
  deployModel(modelId: string, config: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/models/${modelId}/deploy`, config).pipe(
      catchError(error => {
        console.error('Error deploying model:', error);
        throw new Error('Failed to deploy model');
      })
    );
  }

  getDeploymentStatus(modelId: string, deploymentId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/models/${modelId}/deployments/${deploymentId}/status`).pipe(
      catchError(error => {
        console.error('Error fetching deployment status:', error);
        throw new Error('Failed to fetch deployment status');
      })
    );
  }

  stopDeployment(modelId: string, deploymentId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/models/${modelId}/deployments/${deploymentId}/stop`, {}).pipe(
      catchError(error => {
        console.error('Error stopping deployment:', error);
        throw new Error('Failed to stop deployment');
      })
    );
  }

  // Model Metrics
  getModelMetrics(modelId: string, timeRange: string): Observable<any> {
    const params = new HttpParams().set('timeRange', timeRange);

    return this.http.get(`${this.apiUrl}/models/${modelId}/metrics`, { params }).pipe(
      catchError(error => {
        console.error('Error fetching model metrics:', error);
        throw new Error('Failed to fetch model metrics');
      })
    );
  }

  // Model Documentation
  getModelDocumentation(modelId: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/models/${modelId}/documentation`).pipe(
      catchError(error => {
        console.error('Error fetching model documentation:', error);
        throw new Error('Failed to fetch model documentation');
      })
    );
  }

  updateModelDocumentation(modelId: string, documentation: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/models/${modelId}/documentation`, documentation).pipe(
      catchError(error => {
        console.error('Error updating model documentation:', error);
        throw new Error('Failed to update model documentation');
      })
    );
  }

  // Code Samples
  getCodeSamples(modelId: string, language: string): Observable<any> {
    const params = new HttpParams().set('language', language);

    return this.http.get(`${this.apiUrl}/models/${modelId}/code-samples`, { params }).pipe(
      catchError(error => {
        console.error('Error fetching code samples:', error);
        throw new Error('Failed to fetch code samples');
      })
    );
  }
}