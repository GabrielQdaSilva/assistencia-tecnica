import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Cliente,
  CreateClienteRequest,
  UpdateClienteRequest,
  PaginatedResponse,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private readonly baseUrl = `${environment.apiUrl}/api/clientes`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<Cliente>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<Cliente>>(this.baseUrl, { params: httpParams });
  }

  getById(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.baseUrl}/${id}`);
  }

  create(data: CreateClienteRequest): Observable<Cliente> {
    return this.http.post<Cliente>(this.baseUrl, data);
  }

  update(id: number, data: UpdateClienteRequest): Observable<Cliente> {
    return this.http.patch<Cliente>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  /* === Aliases em português (compatível com páginas existentes) === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<Cliente>> {
    return this.list(params);
  }

  buscarPorId(id: number): Observable<Cliente> {
    return this.getById(id);
  }

  incluir(data: CreateClienteRequest): Observable<Cliente> {
    return this.create(data);
  }

  editar(id: number, data: UpdateClienteRequest): Observable<Cliente> {
    return this.update(id, data);
  }

  excluir(id: number): Observable<{ message: string }> {
    return this.delete(id);
  }
}