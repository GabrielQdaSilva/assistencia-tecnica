import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

const TEMA_KEY = 'assistencia-tecnica-tema';

export type Tema = 'claro' | 'escuro';

/** Gerencia o tema visual da aplicação (claro/escuro) com persistência em localStorage. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly temaSubject = new BehaviorSubject<Tema>(this.carregarTemaSalvo());
  tema$ = this.temaSubject.asObservable();

  constructor() {
    this.aplicarTema(this.temaSubject.value);
  }

  private carregarTemaSalvo(): Tema {
    try {
      const salvo = localStorage.getItem(TEMA_KEY) as Tema;
      if (salvo === 'claro' || salvo === 'escuro') return salvo;
    } catch { /* ignora */ }
    return 'escuro';
  }

  private aplicarTema(tema: Tema) {
    if (typeof document === 'undefined') return;
    if (tema === 'escuro') {
      document.documentElement.setAttribute('data-theme', 'escuro');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  getTema(): Tema {
    return this.temaSubject.value;
  }

  isEscuro(): boolean {
    return this.temaSubject.value === 'escuro';
  }

  alternarTema(): Tema {
    const novo: Tema = this.temaSubject.value === 'escuro' ? 'claro' : 'escuro';
    this.temaSubject.next(novo);
    this.aplicarTema(novo);
    try { localStorage.setItem(TEMA_KEY, novo); } catch { /* ignora */ }
    return novo;
  }

  definirTema(tema: Tema) {
    this.temaSubject.next(tema);
    this.aplicarTema(tema);
    try { localStorage.setItem(TEMA_KEY, tema); } catch { /* ignora */ }
  }
}
