import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError } from 'rxjs';
import { environment } from '@/environments/environment';
import { PlaygroundStateService } from './playground-state.service';
import {
  ModelMetadata,
  InferenceResult,
  TestHistoryItem
} from '../models/playground.models';

@Injectable({
  providedIn: 'root'
})
export class PlaygroundService {
  private apiUrl = `${environment.apiUrl}/playground`;

  constructor(
    private http: HttpClient,
    private stateService: PlaygroundStateService
  ) {}

  getAvailableModels(): Observable<ModelMetadata[]> {
    return this.http.get<ModelMetadata[]>(`${this.apiUrl}/models`).pipe(
      catchError(error => {
        this.stateService.setError('Failed to load models');
        throw error;
      })
    );
  }

  getModelById(modelId: string): Observable<ModelMetadata> {
    return this.http.get<ModelMetadata>(`${this.apiUrl}/models/${modelId}`).pipe(
      tap(model => this.stateService.setSelectedModel(model)),
      catchError(error => {
        this.stateService.setError('Failed to load model');
        throw error;
      })
    );
  }

  runInference(modelId: string, input: any): Observable<InferenceResult> {
    this.stateService.setLoading(true);
    
    return this.http.post<InferenceResult>(
      `${this.apiUrl}/models/${modelId}/inference`,
      { input }
    ).pipe(
      tap(result => {
        this.stateService.setInferenceResult(result);
        // Add to history
        const historyItem: TestHistoryItem = {
          id: crypto.randomUUID(),
          modelId,
          timestamp: new Date().toISOString(),
          input,
          output: result.output,
          metrics: result.metrics
        };
        this.stateService.addHistoryItem(historyItem);
      }),
      catchError(error => {
        this.stateService.setError('Failed to run inference');
        throw error;
      })
    );
  }

  getTestHistory(modelId?: string): Observable<TestHistoryItem[]> {
    const url = modelId 
      ? `${this.apiUrl}/history/${modelId}`
      : `${this.apiUrl}/history`;

    return this.http.get<TestHistoryItem[]>(url).pipe(
      tap(history => this.stateService.updateHistory(history)),
      catchError(error => {
        this.stateService.setError('Failed to load history');
        throw error;
      })
    );
  }

  deleteHistoryItem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/history/${id}`).pipe(
      tap(() => this.stateService.removeHistoryItem(id)),
      catchError(error => {
        this.stateService.setError('Failed to delete history item');
        throw error;
      })
    );
  }
}
