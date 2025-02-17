import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ModelService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getMyModels(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/models/my_models`);
  }

  toggleVisibility(modelId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/models/${modelId}/toggle_visibility`, {});
  }

  deleteModel(modelId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/models/${modelId}`);
  }

  createModel(modelData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/models`, modelData);
  }

  updateModel(modelId: number, modelData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/models/${modelId}`, modelData);
  }

  getModel(modelId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/models/${modelId}`);
  }

  getVerificationStatus(modelId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/models/${modelId}/verification_status`);
  }

  requestVerification(modelId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/models/${modelId}/request_verification`, {});
  }
}
