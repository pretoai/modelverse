import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TrendingModelsService {
  private apiUrl = `${environment.modelUrl}/trending`;

  constructor(private http: HttpClient) {}

  getTrendingModels(days: number = 7, page: number = 1): Observable<any> {
    const params = {
      days: days.toString(),
      page: page.toString()
    };

    return this.http.get(this.apiUrl, { params });
  }
}
