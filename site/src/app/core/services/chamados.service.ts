import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Chamado,
  CreateChamadoRequest,
  UpdateChamadoRequest,
  PaginatedResponse,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class ChamadosService {
  private readonly baseUrl = `${environment.apiUrl}/api/chamados`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<Chamado>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<Chamado>>(this.baseUrl, { params: httpParams });
  }

  listByCliente(clienteId: number): Observable<Chamado[]> {
    return this.http.get<Chamado[]>(`${this.baseUrl}?clienteId=${clienteId}`);
  }

  getById(id: number): Observable<Chamado> {
    return this.http.get<Chamado>(`${this.baseUrl}/${id}`);
  }

  create(data: CreateChamadoRequest): Observable<Chamado> {
    return this.http.post<Chamado>(this.baseUrl, data);
  }

  update(id: number, data: UpdateChamadoRequest): Observable<Chamado> {
    return this.http.patch<Chamado>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  /* === Aliases em português (compatível com páginas existentes) === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<Chamado>> {
    return this.list(params);
  }

  listarPorCliente(clienteId: number): Observable<Chamado[]> {
    return this.listByCliente(clienteId);
  }

  buscarPorId(id: number): Observable<Chamado> {
    return this.getById(id);
  }

  incluir(data: CreateChamadoRequest): Observable<Chamado> {
    return this.create(data);
  }

  editar(id: number, data: UpdateChamadoRequest): Observable<Chamado> {
    return this.update(id, data);
  }

  excluir(id: number): Observable<{ message: string }> {
    return this.delete(id);
  }

  /** Exporta todos os chamados para CSV (string) */
  exportarCSV(): Observable<string> {
    return this.http.get<Chamado[]>(this.baseUrl).pipe(
      map(list => {
        const header = 'ID,Cliente,Equipamento,Descricao,Status,Data';
        const rows = list.map(c => [
          c.id ?? '',
          c.cliente?.nome ?? '',
          c.equipamento ? `${c.equipamento.marca} ${c.equipamento.modelo}` : '',
          `"${String(c.descricao ?? '').replace(/\"/g, '""')}"`,
          c.status ?? '',
          c.data ?? ''
        ].join(','));
        return '\ufeff' + [header, ...rows].join('\n');
      })
    );
  }
}
