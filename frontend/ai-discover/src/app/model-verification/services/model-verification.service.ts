import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface VerificationRequest {
  companyName: string;
  website: string;
  modelLink: string;
  justification: string;
}

export interface VerifiedModel {
  id: number;
  companyName: string;
  modelName: string;
  modelLink: string;
  website: string;
  verificationDate: string;
  capabilities: string[];
}

export interface PaginatedResponse<T> {
  results: T[];
  total: number;
  pages: number;
  current_page: number;
}

@Injectable({
  providedIn: 'root'
})
export class ModelVerificationService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  submitVerificationRequest(request: VerificationRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/model-verification`, request);
  }

  getVerifiedModels(): Observable<VerifiedModel[]> {
    return this.http.get<PaginatedResponse<VerifiedModel>>(`${this.apiUrl}/verified-models`)
      .pipe(
        map(response => response.results)
      );
  }

  // Admin methods
  approveVerification(requestId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/model-verification/${requestId}/approve`, {});
  }

  rejectVerification(requestId: number, reason: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/model-verification/${requestId}/reject`, { reason });
  }

  getPendingVerifications(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/model-verification/pending`);
  }
}
