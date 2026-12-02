import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Funcionario,
  CreateFuncionarioRequest,
  UpdateFuncionarioRequest,
  PaginatedResponse,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class FuncionariosService {
  private readonly baseUrl = `${environment.apiUrl}/api/funcionarios`;

  constructor(private http: HttpClient) {}

  list(params: ListQueryParams = {}): Observable<PaginatedResponse<Funcionario>> {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, String(value));
      }
    });
    return this.http.get<PaginatedResponse<Funcionario>>(this.baseUrl, { params: httpParams });
  }

  getById(id: number): Observable<Funcionario> {
    return this.http.get<Funcionario>(`${this.baseUrl}/${id}`);
  }

  create(data: CreateFuncionarioRequest): Observable<Funcionario> {
    return this.http.post<Funcionario>(this.baseUrl, data);
  }

  update(id: number, data: UpdateFuncionarioRequest): Observable<Funcionario> {
    return this.http.patch<Funcionario>(`${this.baseUrl}/${id}`, data);
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${id}`);
  }

  /* === Aliases em português (compatível com páginas existentes) === */
  listar(params: ListQueryParams = {}): Observable<PaginatedResponse<Funcionario>> {
    return this.list(params);
  }

  buscarPorId(id: number): Observable<Funcionario> {
    return this.getById(id);
  }

  incluir(data: CreateFuncionarioRequest): Observable<Funcionario> {
    return this.create(data);
  }

  editar(id: number, data: UpdateFuncionarioRequest): Observable<Funcionario> {
    return this.update(id, data);
  }

  excluir(id: number): Observable<{ message: string }> {
    return this.delete(id);
  }
}