import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';
import {
  VerificationRequest,
  VerificationSubmission,
  VerificationReview,
  VerificationCriteria,
  VerificationComment,
  VerificationStats,
  ReviewerMetrics
} from '../interfaces/verification.interface';
import { PaginatedResponse } from '../interfaces/common.interface';

@Injectable({
  providedIn: 'root'
})
export class VerificationService {
  private apiUrl = `${environment.apiUrl}/verifications`;

  constructor(private http: HttpClient) {}

  // Request Management
  getVerificationRequests(
    status?: string,
    modelId?: string
  ): Observable<PaginatedResponse<VerificationRequest>> {
    let url = this.apiUrl;
    const params: Record<string, string> = {};
    if (status) params['status'] = status;
    if (modelId) params['model_id'] = modelId;
    return this.http.get<PaginatedResponse<VerificationRequest>>(url, { params });
  }

  getVerificationRequest(id: string): Observable<VerificationRequest> {
    return this.http.get<VerificationRequest>(`${this.apiUrl}/${id}`);
  }

  submitVerificationRequest(
    submission: VerificationSubmission
  ): Observable<VerificationRequest> {
    return this.http.post<VerificationRequest>(this.apiUrl, submission);
  }

  updateVerificationRequest(
    id: string,
    submission: Partial<VerificationSubmission>
  ): Observable<VerificationRequest> {
    return this.http.patch<VerificationRequest>(`${this.apiUrl}/${id}`, submission);
  }

  withdrawVerificationRequest(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Review Management
  assignReviewer(requestId: string, reviewerId: string): Observable<VerificationRequest> {
    return this.http.post<VerificationRequest>(
      `${this.apiUrl}/${requestId}/assign`,
      { reviewer_id: reviewerId }
    );
  }

  submitReview(
    requestId: string,
    review: VerificationReview
  ): Observable<VerificationRequest> {
    return this.http.post<VerificationRequest>(
      `${this.apiUrl}/${requestId}/review`,
      review
    );
  }

  // Criteria Management
  getVerificationCriteria(): Observable<VerificationCriteria[]> {
    return this.http.get<VerificationCriteria[]>(`${this.apiUrl}/criteria`);
  }

  // Comments
  getComments(requestId: string): Observable<VerificationComment[]> {
    return this.http.get<VerificationComment[]>(
      `${this.apiUrl}/${requestId}/comments`
    );
  }

  addComment(
    requestId: string,
    comment: Partial<VerificationComment>
  ): Observable<VerificationComment> {
    return this.http.post<VerificationComment>(
      `${this.apiUrl}/${requestId}/comments`,
      comment
    );
  }

  // Statistics and Metrics
  getVerificationStats(): Observable<VerificationStats> {
    return this.http.get<VerificationStats>(`${this.apiUrl}/stats`);
  }

  getReviewerMetrics(reviewerId?: string): Observable<ReviewerMetrics> {
    let url = `${this.apiUrl}/reviewer-metrics`;
    if (reviewerId) {
      url += `?reviewer_id=${reviewerId}`;
    }
    return this.http.get<ReviewerMetrics>(url);
  }

  // Test Results
  uploadTestResults(
    requestId: string,
    results: FormData
  ): Observable<VerificationRequest> {
    return this.http.post<VerificationRequest>(
      `${this.apiUrl}/${requestId}/test-results`,
      results
    );
  }

  // Documentation
  uploadDocumentation(
    requestId: string,
    documentation: FormData
  ): Observable<VerificationRequest> {
    return this.http.post<VerificationRequest>(
      `${this.apiUrl}/${requestId}/documentation`,
      documentation
    );
  }
}
