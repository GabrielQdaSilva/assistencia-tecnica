import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Notificacao {
  id: number;
  titulo: string;
  texto: string;
  tipo: 'info' | 'sucesso' | 'aviso' | 'erro';
  lida: boolean;
  data: string;
}

const NOTIFICACOES_KEY = 'assistencia-tecnica-notificacoes';

@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private notificacoesSubject = new BehaviorSubject<Notificacao[]>(this.carregar());
  notificacoes$ = this.notificacoesSubject.asObservable();

  private carregar(): Notificacao[] {
    try {
      const salvo = localStorage.getItem(NOTIFICACOES_KEY);
      return salvo ? JSON.parse(salvo) : [];
    } catch { return []; }
  }

  private salvar(lista: Notificacao[]) {
    try { localStorage.setItem(NOTIFICACOES_KEY, JSON.stringify(lista)); } catch { /* ignora */ }
    this.notificacoesSubject.next(lista);
  }

  getNaoLidas(): number {
    return this.notificacoesSubject.value.filter(n => !n.lida).length;
  }

  adicionar(titulo: string, texto: string, tipo: Notificacao['tipo'] = 'info') {
    const lista = this.notificacoesSubject.value;
    const nova: Notificacao = {
      id: Date.now(),
      titulo,
      texto,
      tipo,
      lida: false,
      data: new Date().toISOString()
    };
    this.salvar([nova, ...lista]);
  }

  marcarLida(id: number) {
    const lista = this.notificacoesSubject.value.map(n => n.id === id ? { ...n, lida: true } : n);
    this.salvar(lista);
  }

  marcarTodasLidas() {
    const lista = this.notificacoesSubject.value.map(n => ({ ...n, lida: true }));
    this.salvar(lista);
  }

  limpar() {
    this.salvar([]);
  }
}
