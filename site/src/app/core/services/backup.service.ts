import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly baseUrl = `${environment.apiUrl}/api/backup`;

  constructor(private http: HttpClient) {}

  exportar(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/exportar`, { responseType: 'blob' });
  }

  importar(file: File): Observable<{ message: string }> {
    const formData = new FormData();
    formData.append('dados', file);
    return this.http.post<{ message: string }>(`${this.baseUrl}/importar`, formData);
  }
}
