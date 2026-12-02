import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  OrdemServico,
  CreateOrdemRequest,
  UpdateOrdemRequest,
  PaginatedResponse,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class OrdensService {
  private readonly baseUrl = `${environment.apiUrl}/api/ordens`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<OrdemServico>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<OrdemServico>>(this.baseUrl, { params: httpParams });
  }

  listByCliente(clienteId: number): Observable<OrdemServico[]> {
    return this.http.get<OrdemServico[]>(`${this.baseUrl}?clienteId=${clienteId}`);
  }

  getById(id: number): Observable<OrdemServico> {
    return this.http.get<OrdemServico>(`${this.baseUrl}/${id}`);
  }

  create(data: CreateOrdemRequest): Observable<OrdemServico> {
    return this.http.post<OrdemServico>(this.baseUrl, data);
  }

  update(id: number, data: UpdateOrdemRequest): Observable<OrdemServico> {
    return this.http.patch<OrdemServico>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  /* === Aliases em português (compatível com páginas existentes) === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<OrdemServico>> {
    return this.list(params);
  }

  listarPorCliente(clienteId: number): Observable<OrdemServico[]> {
    return this.listByCliente(clienteId);
  }

  buscarPorId(id: number): Observable<OrdemServico> {
    return this.getById(id);
  }

  incluir(data: CreateOrdemRequest): Observable<OrdemServico> {
    return this.create(data);
  }

  editar(id: number, data: UpdateOrdemRequest): Observable<OrdemServico> {
    return this.update(id, data);
  }

  excluir(id: number): Observable<{ message: string }> {
    return this.delete(id);
  }
}