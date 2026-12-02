import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  EstoqueItem,
  CreateEstoqueRequest,
  UpdateEstoqueRequest,
  PaginatedResponse,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class EstoqueService {
  private readonly baseUrl = `${environment.apiUrl}/api/estoque`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<EstoqueItem>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<EstoqueItem>>(this.baseUrl, { params: httpParams });
  }

  getLowStock(): Observable<EstoqueItem[]> {
    return this.http.get<EstoqueItem[]>(`${this.baseUrl}/baixo-estoque`);
  }

  getById(id: number): Observable<EstoqueItem> {
    return this.http.get<EstoqueItem>(`${this.baseUrl}/${id}`);
  }

  create(data: CreateEstoqueRequest): Observable<EstoqueItem> {
    return this.http.post<EstoqueItem>(this.baseUrl, data);
  }

  update(id: number, data: UpdateEstoqueRequest): Observable<EstoqueItem> {
    return this.http.patch<EstoqueItem>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  /* === Aliases em português === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<EstoqueItem>> {
    return this.list(params);
  }

  buscarPorId(id: number): Observable<EstoqueItem> {
    return this.getById(id);
  }

  incluir(data: CreateEstoqueRequest): Observable<EstoqueItem> {
    return this.create(data);
  }

  editar(id: number, data: UpdateEstoqueRequest): Observable<EstoqueItem> {
    return this.update(id, data);
  }

  excluir(id: number): Observable<{ message: string }> {
    return this.delete(id);
  }
}