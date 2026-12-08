import { Component, inject, HostListener, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { ThemeService } from './core/services/theme.service';
import { AuthService } from './core/services/auth.service';
import { NotificacaoService } from './core/services/notificacao.service';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  router = inject(Router);
  theme = inject(ThemeService);
  auth = inject(AuthService);
  notificacao = inject(NotificacaoService);

  tema$ = this.theme.tema$;
  private destroy$ = new Subject<void>();

  // Layout state
  sidebarOpen = false;
  userMenuOpen = false;
  mostrarNotificacoes = false;
  naoLidas = 0;
  notificacoes: any[] = [];
  currentRoute = '';

  // Route flags
  get isHome() { return this.router.url === '/'; }
  get isLogin() { return this.router.url === '/login'; }
  get isCadastro() { return this.router.url === '/cadastro'; }
  get isDashboard() {
    return this.router.url.startsWith('/area-tecnico') ||
           this.router.url.startsWith('/area-gerente') ||
           this.router.url.startsWith('/minha-conta');
  }

  get user() {
    return this.auth.getUser();
  }

  ngOnInit() {
    // Subscribe to notifications
    this.notificacao.notificacoes$.pipe(takeUntil(this.destroy$)).subscribe(n => {
      this.notificacoes = n;
      this.naoLidas = n.filter(x => !x.lida).length;
    });

    // Track current route for breadcrumb
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((e: NavigationEnd) => {
      this.currentRoute = this.getRouteLabel(e.url);
    });
    this.currentRoute = this.getRouteLabel(this.router.url);

    // Keyboard shortcuts
    document.addEventListener('keydown', this.onKeydown.bind(this));
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    document.removeEventListener('keydown', this.onKeydown.bind(this));
  }

  private getRouteLabel(url: string): string {
    const routes: Record<string, string> = {
      '/area-gerente': 'Visão geral',
      '/area-gerente/clientes': 'Clientes',
      '/area-gerente/funcionarios': 'Funcionários',
      '/area-gerente/servicos': 'Serviços',
      '/area-gerente/estoque': 'Estoque',
      '/area-gerente/ordens': 'Ordens de serviço',
      '/area-gerente/chamados': 'Chamados',
      '/area-tecnico': 'Minhas OS',
      '/minha-conta': 'Minha conta',
      '/minha-conta-gerente': 'Minha conta',
      '/minha-conta-tecnico': 'Minha conta',
      '/nova-ordem': 'Nova ordem',
      '/detalhes-ordem': 'Detalhes da ordem',
    };
    for (const [path, label] of Object.entries(routes)) {
      if (this.router.url.startsWith(path)) return label;
    }
    return '';
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === 'k') {
      event.preventDefault();
      this.abrirBuscaGlobal();
    }
    if (event.key === 'Escape') {
      this.fecharModais();
      this.closeSidebar();
      this.userMenuOpen = false;
      this.mostrarNotificacoes = false;
    }
  }

  private fecharModais() {
    const overlay = document.querySelector('.modal-overlay');
    if (overlay) overlay.remove();
  }

  // Sidebar methods
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar() {
    this.sidebarOpen = false;
  }

  // User menu
  toggleUserMenu() {
    this.userMenuOpen = !this.userMenuOpen;
  }

  // Notifications
  toggleNotificacoes() {
    this.mostrarNotificacoes = !this.mostrarNotificacoes;
  }

  marcarLida(id: number, event: Event) {
    event.stopPropagation();
    this.notificacao.marcarLida(id);
  }

  marcarTodasLidas(event: Event) {
    event.stopPropagation();
    this.notificacao.marcarTodasLidas();
    this.mostrarNotificacoes = false;
  }

  // Auth
  sair() {
    this.auth.logout();
    this.userMenuOpen = false;
  }

  // Theme
  alternarTema() {
    this.theme.alternarTema();
  }

  // Search
  abrirBuscaGlobal() {
    this.router.navigate(['/busca']);
  }

  // Navigation helpers
  isActive(route: string): boolean {
    return this.router.url === route || this.router.url.startsWith(route + '/');
  }
}