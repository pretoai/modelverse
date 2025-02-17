import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AIModelDetails } from '../models/ai-model-details.model';
import { environment } from '@/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ModelService {
  private apiUrl = `${environment.modelUrl}`;

  constructor(private http: HttpClient) {}

  getModelDetails(id: string): Observable<AIModelDetails> {
    return this.http.get<AIModelDetails>(`${this.apiUrl}/${id}`);
  }

  likeModel(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${id}/like`, {});
  }

  followCreator(creatorId: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/users/${creatorId}/follow`, {});
  }

  getModelDiscussions(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${id}/discussions`);
  }

  createDiscussion(id: string, data: { title: string; content: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${id}/discussions`, data);
  }

  getModelFiles(id: string, branch: string = 'main'): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${id}/files`, {
      params: { branch }
    });
  }

  downloadModel(id: string, version?: string): Observable<Blob> {
    let params = new HttpParams();
    if (version) {
        params = params.set('version', version);
    }
    
    return this.http.get(`${this.apiUrl}/${id}/download`, {
        params,
        responseType: 'blob'
    });
}

  deployModel(id: string, options: {
    type: 'api' | 'docker' | 'cloud';
    config: any;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/deploy`, options);
  }

  trainModel(id: string, options: {
    type: 'fine-tune' | 'train';
    config: any;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/train`, options);
  }
}
