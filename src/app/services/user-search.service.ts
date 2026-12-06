import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Paginated } from '../models/paginated.model';
import { UserSearchResult } from '../models/app-user.model';

@Injectable({ providedIn: 'root' })
export class UserSearchService {
  private readonly base = `${environment.apiUrl}v1/users`;

  constructor(private http: HttpClient) {}

  search(query: string, page = 1, perPage = 15): Observable<Paginated<UserSearchResult>> {
    let p = new HttpParams()
      .set('page', page.toString())
      .set('per_page', perPage.toString());
    if (query.trim()) p = p.set('search', query.trim());
    return this.http.get<Paginated<UserSearchResult>>(this.base, { params: p });
  }
}