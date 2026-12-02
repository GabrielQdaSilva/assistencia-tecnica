import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChamadoMensagem, CreateMensagemRequest, PaginatedResponse, ListQueryParams } from '../types/api';

@Injectable({ providedIn: 'root' })
export class ChamadoMensagensService {
  private readonly baseUrl = `${environment.apiUrl}/api/mensagens`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<ChamadoMensagem>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<ChamadoMensagem>>(this.baseUrl, { params: httpParams });
  }

  listByChamado(chamadoId: number): Observable<ChamadoMensagem[]> {
    return this.http.get<ChamadoMensagem[]>(`${this.baseUrl}?ordemId=${chamadoId}`);
  }

  create(data: CreateMensagemRequest): Observable<ChamadoMensagem> {
    return this.http.post<ChamadoMensagem>(this.baseUrl, data);
  }

  /* === Aliases em português === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<ChamadoMensagem>> {
    return this.list(params);
  }

  listarPorChamado(chamadoId: number): Observable<ChamadoMensagem[]> {
    return this.listByChamado(chamadoId);
  }

  listarTodas(): Observable<ChamadoMensagem[]> {
    return this.list().pipe(map(r => r.data || []));
  }

  incluir(data: CreateMensagemRequest): Observable<ChamadoMensagem> {
    return this.create(data);
  }
}
