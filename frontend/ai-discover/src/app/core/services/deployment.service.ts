import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';

import { environment } from '../../../environments/environment';
import { LoggingService } from './logging.service';
import { NotificationService } from './notification.service';

export interface DeploymentConfiguration {
  id?: string;
  model_id: string;
  model?: any;  // Full model details
  user?: any;   // User details
  
  name: string;
  description?: string;
  
  deployment_type: 'LOCAL' | 'CLOUD_AWS' | 'CLOUD_GCP' | 'CLOUD_AZURE' | 'EDGE' | 'SERVERLESS';
  cloud_provider?: 'AWS' | 'GCP' | 'AZURE';
  instance_type: 'CPU' | 'GPU' | 'TPU';
  
  status: 'PENDING' | 'IN_PROGRESS' | 'DEPLOYED' | 'FAILED' | 'TERMINATED';
  
  config_params?: Record<string, any>;
  
  cpu_allocation: number;
  memory_allocation_mb: number;
  gpu_count: number;
  
  public_endpoint?: string;
  api_key?: string;
  
  created_at?: Date;
  updated_at?: Date;
  deployed_at?: Date;
}

export interface DeploymentLog {
  id?: string;
  deployment: string;
  timestamp: Date;
  level: 'INFO' | 'WARNING' | 'ERROR' | 'DEBUG';
  message: string;
  context?: Record<string, any>;
}

export interface ModelInferenceRequest {
  id?: string;
  deployment: string;
  user?: any;
  
  input_data: Record<string, any>;
  output_data?: Record<string, any>;
  
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  
  processing_time_ms?: number;
  tokens_consumed?: number;
  
  created_at?: Date;
  completed_at?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class DeploymentService {
  private apiUrl = environment.apiUrl;
  
  private _deployments = new BehaviorSubject<DeploymentConfiguration[]>([]);
  private _inferenceRequests = new BehaviorSubject<ModelInferenceRequest[]>([]);
  
  deployments$ = this._deployments.asObservable();
  inferenceRequests$ = this._inferenceRequests.asObservable();

  constructor(
    private http: HttpClient,
    private loggingService: LoggingService,
    private notificationService: NotificationService
  ) {}

  // Deployment Configurations
  createDeployment(config: Partial<DeploymentConfiguration>): Observable<DeploymentConfiguration> {
    return this.http.post<DeploymentConfiguration>(`${this.apiUrl}/deployments/`, config)
      .pipe(
        tap(newDeployment => {
          const currentDeployments = this._deployments.value;
          this._deployments.next([...currentDeployments, newDeployment]);
          
          this.loggingService.logInfo({
            operation: 'CreateDeployment',
            message: `Deployment created for model ${newDeployment.model_id}`,
            details: newDeployment
          });
          
          this.notificationService.success(`Deployment ${newDeployment.name} created successfully`);
        }),
        catchError(this.handleDeploymentError('createDeployment'))
      );
  }

  getDeployments(params?: { model_id?: string, status?: string }): Observable<DeploymentConfiguration[]> {
    const queryParams = new URLSearchParams();
    if (params?.model_id) queryParams.append('model_id', params.model_id);
    if (params?.status) queryParams.append('status', params.status);

    return this.http.get<DeploymentConfiguration[]>(`${this.apiUrl}/deployments/?${queryParams}`)
      .pipe(
        tap(deployments => this._deployments.next(deployments)),
        catchError(this.handleDeploymentError('getDeployments', []))
      );
  }

  updateDeployment(deploymentId: string, config: Partial<DeploymentConfiguration>): Observable<DeploymentConfiguration> {
    return this.http.patch<DeploymentConfiguration>(`${this.apiUrl}/deployments/${deploymentId}/`, config)
      .pipe(
        tap(updatedDeployment => {
          const currentDeployments = this._deployments.value.map(d => 
            d.id === deploymentId ? updatedDeployment : d
          );
          this._deployments.next(currentDeployments);
          
          this.loggingService.logInfo({
            operation: 'UpdateDeployment',
            message: `Deployment updated: ${deploymentId}`,
            details: updatedDeployment
          });
          
          this.notificationService.success(`Deployment ${updatedDeployment.name} updated successfully`);
        }),
        catchError(this.handleDeploymentError('updateDeployment'))
      );
  }

  deleteDeployment(deploymentId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/deployments/${deploymentId}/`)
      .pipe(
        tap(() => {
          const currentDeployments = this._deployments.value.filter(d => d.id !== deploymentId);
          this._deployments.next(currentDeployments);
          
          this.loggingService.logInfo({
            operation: 'DeleteDeployment',
            message: `Deployment deleted: ${deploymentId}`
          });
          
          this.notificationService.success('Deployment deleted successfully');
        }),
        catchError(this.handleDeploymentError('deleteDeployment'))
      );
  }

  // Deployment Logs
  getDeploymentLogs(deploymentId: string): Observable<DeploymentLog[]> {
    return this.http.get<DeploymentLog[]>(`${this.apiUrl}/deployments/${deploymentId}/logs/`)
      .pipe(
        catchError(this.handleDeploymentError('getDeploymentLogs', []))
      );
  }

  // Deployment Status Management
  updateDeploymentStatus(deploymentId: string, status: string): Observable<DeploymentConfiguration> {
    return this.http.post<DeploymentConfiguration>(`${this.apiUrl}/deployments/${deploymentId}/update_status/`, { status })
      .pipe(
        tap(updatedDeployment => {
          const currentDeployments = this._deployments.value.map(d => 
            d.id === deploymentId ? updatedDeployment : d
          );
          this._deployments.next(currentDeployments);
          
          this.notificationService.success(`Deployment status updated to ${status}`);
        }),
        catchError(this.handleDeploymentError('updateDeploymentStatus'))
      );
  }

  // Inference Requests
  createInferenceRequest(deploymentId: string, inputData: Record<string, any>): Observable<ModelInferenceRequest> {
    return this.http.post<ModelInferenceRequest>(`${this.apiUrl}/deployments/${deploymentId}/inference-requests/`, { input_data: inputData })
      .pipe(
        tap(newRequest => {
          const currentRequests = this._inferenceRequests.value;
          this._inferenceRequests.next([...currentRequests, newRequest]);
          
          this.loggingService.logInfo({
            operation: 'CreateInferenceRequest',
            message: `Inference request created for deployment ${deploymentId}`,
            details: newRequest
          });
        }),
        catchError(this.handleDeploymentError('createInferenceRequest'))
      );
  }

  processInferenceRequest(requestId: string): Observable<ModelInferenceRequest> {
    return this.http.post<ModelInferenceRequest>(`${this.apiUrl}/deployments/inference-requests/${requestId}/process/`, {})
      .pipe(
        tap(processedRequest => {
          const currentRequests = this._inferenceRequests.value.map(r => 
            r.id === requestId ? processedRequest : r
          );
          this._inferenceRequests.next(currentRequests);
          
          this.notificationService.success('Inference request processed');
        }),
        catchError(this.handleDeploymentError('processInferenceRequest'))
      );
  }

  // Error Handling
  private handleDeploymentError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      // Log the error
      this.loggingService.logError({
        operation,
        message: `Deployment ${operation} failed`,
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
