import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Organization } from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class OrganizationService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/organizations';

  listAll(): Observable<Organization[]> {
    return this.http.get<Organization[]>(this.apiUrl);
  }

  findById(id: number): Observable<Organization> {
    return this.http.get<Organization>(`${this.apiUrl}/${id}`);
  }

  create(organization: Partial<Organization>): Observable<Organization> {
    return this.http.post<Organization>(this.apiUrl, organization);
  }

  update(id: number, organization: Partial<Organization>): Observable<Organization> {
    // Usando PATCH conforme solicitado
    return this.http.patch<Organization>(`${this.apiUrl}/${id}`, organization);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
