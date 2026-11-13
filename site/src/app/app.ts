import { Component, inject, HostListener, OnInit } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  router = inject(Router);
  theme = inject(ThemeService);
  tema$ = this.theme.tema$;

  get isHome() { return this.router.url === '/'; }
  get isLogin() { return this.router.url === '/login'; }
  get isDashboard() { return ['/area-tecnico', '/area-gerente', '/minha-conta', 'minha-conta-tecnico'].includes(this.router.url); }

  ngOnInit() {
    // Atalho global: tecla "/" foca a busca (quando existir) ou abre login
    // Atalho: "Esc" fecha modais/filtros
    // Atalho: "Ctrl + K" abre busca global (placeholder)
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === 'k') {
      event.preventDefault();
      this.abrirBuscaGlobal();
    }
    if (event.key === 'Escape') {
      this.fecharModais();
    }
  }

  private abrirBuscaGlobal() {
    // Placeholder para busca global (implementada na barra de busca)
    console.log('Busca global ativada (Ctrl+K)');
  }

  private fecharModais() {
    // Fecha modais abertos via document
    const overlay = document.querySelector('.modal-overlay');
    if (overlay) overlay.remove();
  }

  alternarTema() {
    this.theme.alternarTema();
  }
}
