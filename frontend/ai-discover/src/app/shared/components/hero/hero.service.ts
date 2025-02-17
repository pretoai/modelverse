import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/environments/environment';

interface HeroStats {
  total_models: number;
  active_contributors: number;
  total_upvotes: number;
}

@Injectable({
  providedIn: 'root'
})
export class HeroService {
  private apiUrl = `${environment.apiUrl}/hero-stats`;

  constructor(private http: HttpClient) {}

  getStats(): Observable<HeroStats> {
    return this.http.get<HeroStats>(this.apiUrl);
  }
}
