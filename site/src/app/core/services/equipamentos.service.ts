import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Equipamento,
  CreateEquipamentoRequest,
  UpdateEquipamentoRequest,
  PaginatedResponse,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class EquipamentosService {
  private readonly baseUrl = `${environment.apiUrl}/api/equipamentos`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<Equipamento>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<Equipamento>>(this.baseUrl, { params: httpParams });
  }

  listByCliente(clienteId: number): Observable<Equipamento[]> {
    return this.http.get<Equipamento[]>(`${this.baseUrl}?clienteId=${clienteId}`);
  }

  getById(id: number): Observable<Equipamento> {
    return this.http.get<Equipamento>(`${this.baseUrl}/${id}`);
  }

  create(data: CreateEquipamentoRequest): Observable<Equipamento> {
    return this.http.post<Equipamento>(this.baseUrl, data);
  }

  update(id: number, data: UpdateEquipamentoRequest): Observable<Equipamento> {
    return this.http.patch<Equipamento>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  /* === Aliases em português (compatível com páginas existentes) === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<Equipamento>> {
    return this.list(params);
  }

  listarPorCliente(clienteId: number): Observable<Equipamento[]> {
    return this.listByCliente(clienteId);
  }

  buscarPorId(id: number): Observable<Equipamento> {
    return this.getById(id);
  }

  incluir(data: CreateEquipamentoRequest): Observable<Equipamento> {
    return this.create(data);
  }

  editar(id: number, data: UpdateEquipamentoRequest): Observable<Equipamento> {
    return this.update(id, data);
  }

  excluir(id: number): Observable<{ message: string }> {
    return this.delete(id);
  }
}