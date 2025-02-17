import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';
import {
  Connection,
  ConnectionRequest,
  BlockedUser,
  ConnectionSuggestion,
  ConnectionStats
} from '../interfaces/connection.interface';
import { PaginatedResponse } from '../interfaces/common.interface';

@Injectable({
  providedIn: 'root'
})
export class ConnectionService {
  private apiUrl = `${environment.apiUrl}/connections`;
  private requestsUrl = `${environment.apiUrl}/connection-requests`;
  private blockedUrl = `${environment.apiUrl}/blocked-users`;

  constructor(private http: HttpClient) {}

  // Connection endpoints
  getConnections(): Observable<PaginatedResponse<Connection>> {
    return this.http.get<PaginatedResponse<Connection>>(this.apiUrl);
  }

  getFollowing(): Observable<PaginatedResponse<Connection>> {
    return this.http.get<PaginatedResponse<Connection>>(`${this.apiUrl}/following`);
  }

  getFollowers(): Observable<PaginatedResponse<Connection>> {
    return this.http.get<PaginatedResponse<Connection>>(`${this.apiUrl}/followers`);
  }

  getSuggestions(): Observable<ConnectionSuggestion[]> {
    return this.http.get<ConnectionSuggestion[]>(`${this.apiUrl}/suggestions`);
  }

  getStats(): Observable<ConnectionStats> {
    return this.http.get<ConnectionStats>(`${this.apiUrl}/stats`);
  }

  removeConnection(connectionId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${connectionId}`);
  }

  // Connection request endpoints
  sendConnectionRequest(userId: string, message?: string): Observable<ConnectionRequest> {
    return this.http.post<ConnectionRequest>(this.requestsUrl, {
      receiver_id: userId,
      message
    });
  }

  getPendingRequests(): Observable<PaginatedResponse<ConnectionRequest>> {
    return this.http.get<PaginatedResponse<ConnectionRequest>>(this.requestsUrl);
  }

  acceptRequest(requestId: string): Observable<void> {
    return this.http.post<void>(
      `${this.requestsUrl}/${requestId}/accept`,
      {}
    );
  }

  rejectRequest(requestId: string): Observable<void> {
    return this.http.post<void>(
      `${this.requestsUrl}/${requestId}/reject`,
      {}
    );
  }

  cancelRequest(requestId: string): Observable<void> {
    return this.http.delete<void>(`${this.requestsUrl}/${requestId}`);
  }

  // Blocked users endpoints
  getBlockedUsers(): Observable<PaginatedResponse<BlockedUser>> {
    return this.http.get<PaginatedResponse<BlockedUser>>(this.blockedUrl);
  }

  blockUser(userId: string, reason?: string): Observable<BlockedUser> {
    return this.http.post<BlockedUser>(this.blockedUrl, {
      blocked_user_id: userId,
      reason
    });
  }

  unblockUser(blockedId: string): Observable<void> {
    return this.http.post<void>(
      `${this.blockedUrl}/${blockedId}/unblock`,
      {}
    );
  }
}
