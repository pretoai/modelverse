import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@/environments/environment';
import { Activity, ActivityResponse, ActivityCreateRequest } from '../interfaces/activity.interface';
import { PaginatedResponse } from '../interfaces/common.interface';

@Injectable({
  providedIn: 'root'
})
export class ActivityService {
  private apiUrl = `${environment.apiUrl}/activities`;

  constructor(private http: HttpClient) {}

  getActivityFeed(page: number = 1, pageSize: number = 10): Observable<PaginatedResponse<Activity>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    return this.http.get<PaginatedResponse<Activity>>(`${this.apiUrl}/feed`, { params });
  }

  getUserActivities(userId: string, page: number = 1, pageSize: number = 10): Observable<PaginatedResponse<Activity>> {
    const params = new HttpParams()
      .set('user_id', userId)
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    return this.http.get<PaginatedResponse<Activity>>(`${this.apiUrl}/user_activities`, { params });
  }

  getActivity(activityId: string): Observable<Activity> {
    return this.http.get<Activity>(`${this.apiUrl}/${activityId}`);
  }

  createActivity(activity: ActivityCreateRequest): Observable<Activity> {
    return this.http.post<Activity>(this.apiUrl, activity);
  }

  hideActivity(activityId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${activityId}/hide`, {});
  }

  reportActivity(activityId: string, reason: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${activityId}/report`, { reason });
  }

  getFilteredActivities(
    type?: string,
    visibility?: string,
    startDate?: Date,
    endDate?: Date,
    page: number = 1,
    pageSize: number = 10
  ): Observable<PaginatedResponse<Activity>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('page_size', pageSize.toString());

    if (type) params = params.set('type', type);
    if (visibility) params = params.set('visibility', visibility);
    if (startDate) params = params.set('start_date', startDate.toISOString());
    if (endDate) params = params.set('end_date', endDate.toISOString());

    return this.http.get<PaginatedResponse<Activity>>(this.apiUrl, { params });
  }
}
