import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';

export interface SearchFilters {
  category?: string[];
  tag?: string[];
  contributor?: string;
  size?: string;
  framework?: string[];
  license?: string[];
}

export interface SearchResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: any[];
}

export interface TypeaheadSuggestions {
  models: string[];
  tags: string[];
  contributors: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ModelSearchService {
  private apiUrl = `${environment.apiUrl}/api/models`;

  constructor(private http: HttpClient) {}

  search(query: string, filters?: SearchFilters, page: number = 1): Observable<SearchResponse> {
    let params = new HttpParams()
      .set('query', query)
      .set('page', page.toString());

    if (filters) {
      if (filters.category?.length) {
        filters.category.forEach(cat => params = params.append('category', cat));
      }
      if (filters.tag?.length) {
        filters.tag.forEach(tag => params = params.append('tag', tag));
      }
      if (filters.contributor) {
        params = params.set('contributor', filters.contributor);
      }
      if (filters.size) {
        params = params.set('size', filters.size);
      }
      if (filters.framework?.length) {
        filters.framework.forEach(fw => params = params.append('framework', fw));
      }
      if (filters.license?.length) {
        filters.license.forEach(lic => params = params.append('license', lic));
      }
    }

    return this.http.get<SearchResponse>(`${this.apiUrl}/search`, { params });
  }

  getTypeaheadSuggestions(query: string): Observable<TypeaheadSuggestions> {
    const params = new HttpParams().set('query', query);
    return this.http.get<TypeaheadSuggestions>(`${this.apiUrl}/search/typeahead`, { params });
  }
}
