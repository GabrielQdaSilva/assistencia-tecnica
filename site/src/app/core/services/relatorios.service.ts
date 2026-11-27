import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ResumoRelatorio,
  GarantiaRelatorio,
  FaturamentoPeriodo,
  TecnicoPerformance,
  ListQueryParams
} from '../types/api';

@Injectable({ providedIn: 'root' })
export class RelatoriosService {
  private readonly baseUrl = `${environment.apiUrl}/api/relatorios`;

  constructor(private http: HttpClient) {}

  getResumo(): Observable<ResumoRelatorio> {
    return this.http.get<ResumoRelatorio>(`${this.baseUrl}/resumo`);
  }

  getGarantiaVencendo(): Observable<GarantiaRelatorio> {
    return this.http.get<GarantiaRelatorio>(`${this.baseUrl}/garantia-vencendo`);
  }

  getFaturamentoPeriodo(params: { inicio?: string; fim?: string } = {}): Observable<FaturamentoPeriodo> {
    let httpParams = new HttpParams();
    if (params.inicio) httpParams = httpParams.set('inicio', params.inicio);
    if (params.fim) httpParams = httpParams.set('fim', params.fim);
    return this.http.get<FaturamentoPeriodo>(`${this.baseUrl}/faturamento-por-periodo`, { params: httpParams });
  }

  getTecnicoPerformance(): Observable<TecnicoPerformance[]> {
    return this.http.get<TecnicoPerformance[]>(`${this.baseUrl}/tecnico-performance`);
  }
}
