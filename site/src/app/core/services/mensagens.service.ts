import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Mensagem,
  CreateMensagemRequest,
  PaginatedResponse,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class MensagensService {
  private readonly baseUrl = `${environment.apiUrl}/api/mensagens`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<Mensagem>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<Mensagem>>(this.baseUrl, { params: httpParams });
  }

  listByOrdem(ordemId: number): Observable<Mensagem[]> {
    return this.http.get<Mensagem[]>(`${this.baseUrl}?ordemId=${ordemId}`);
  }

  create(data: CreateMensagemRequest): Observable<Mensagem> {
    return this.http.post<Mensagem>(this.baseUrl, data);
  }

  markAsRead(id: number): Observable<Mensagem> {
    return this.http.patch<Mensagem>(`${this.baseUrl}/${id}/lida`, {});
  }

  /* === Aliases em português === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<Mensagem>> {
    return this.list(params);
  }

  listarPorOrdem(ordemId: number): Observable<Mensagem[]> {
    return this.listByOrdem(ordemId);
  }

  incluir(data: CreateMensagemRequest): Observable<Mensagem> {
    return this.create(data);
  }
}
