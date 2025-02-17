import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';
import { PaginatedResponse } from '../interfaces/api.interface';
import { AIModel } from '@/app/shared/models/ai-model.model';

@Injectable({
  providedIn: 'root'
})
export class ModelService {
  private apiUrl = `${environment.modelUrl}`;

  constructor(private http: HttpClient) {}

  getModels(params: {
    page?: number;
    pageSize?: number;
    search?: string;
    ordering?: string;
    framework?: string[];
    category?: string;
    tags?: string[];
    min_rating?: number;
    max_rating?: number;
    min_downloads?: number;
    max_downloads?: number;
  }): Observable<PaginatedResponse<AIModel>> {
    let httpParams = new HttpParams()
      .set('page', params.page?.toString() || '1')
      .set('page_size', params.pageSize?.toString() || '12');

    if (params.search) {
      httpParams = httpParams.set('search', params.search);
    }

    if (params.ordering) {
      httpParams = httpParams.set('ordering', params.ordering);
    }

    if (params.framework?.length) {
      params.framework.forEach(f => {
        httpParams = httpParams.append('framework', f);
      });
    }

    if (params.category) {
      httpParams = httpParams.set('category', params.category);
    }

    if (params.tags?.length) {
      params.tags.forEach(tag => {
        httpParams = httpParams.append('tags', tag);
      });
    }

    if (params.min_rating) {
      httpParams = httpParams.set('min_rating', params.min_rating.toString());
    }

    if (params.max_rating) {
      httpParams = httpParams.set('max_rating', params.max_rating.toString());
    }

    if (params.min_downloads) {
      httpParams = httpParams.set('min_downloads', params.min_downloads.toString());
    }

    if (params.max_downloads) {
      httpParams = httpParams.set('max_downloads', params.max_downloads.toString());
    }

    return this.http.get<PaginatedResponse<AIModel>>(this.apiUrl, { params: httpParams });
  }

  getTrendingModels(): Observable<AIModel[]> {
    return this.http.get<AIModel[]>(`${this.apiUrl}/trending`);
  }

  getModelById(id: string): Observable<AIModel> {
    return this.http.get<AIModel>(`${this.apiUrl}/${id}`);
  }
}
