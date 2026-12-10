import { Component, OnInit, OnDestroy, ChangeDetectorRef, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { forkJoin, Subject, takeUntil } from 'rxjs';
import { OrdensService } from '../../core/services/ordens.service';
import { ClientesService } from '../../core/services/clientes.service';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { EstoqueService } from '../../core/services/estoque.service';
import { ChamadosService } from '../../core/services/chamados.service';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { OrdemServico, Cliente, Funcionario, EstoqueItem, Chamado } from '../../core/types/api';
import { ChamadosCrudComponent } from '../../components/crud/chamados-crud.component';
import { FuncionariosCrudComponent } from '../../components/crud/funcionarios-crud.component';
import { ClientesCrudComponent } from '../../components/crud/clientes-crud.component';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-area-gerente',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ChamadosCrudComponent, FuncionariosCrudComponent, ClientesCrudComponent],
  template: `
    <div class="dashboard">
      <header class="dash-header">
        <div class="dash-header-inner">
          <a class="dash-logo" routerLink="/">Prime <span class="accent">Assistência</span></a>
          <div class="dash-header-right">
            <span class="dash-badge dash-badge-gerente">Gerente</span>
            <a routerLink="/minha-conta-gerente" class="dash-badge" style="background:var(--color-gray-100);color:var(--color-text-primary);">Minha Conta</a>
            <button class="dash-theme" (click)="alternarTema()" title="Alternar tema" aria-label="Alternar tema claro/escuro">
              @if (theme.getTema() === 'escuro') {
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              } @else {
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              }
            </button>
            @if (auth.getUser(); as user) {
              <div class="dash-user">
                <span class="dash-user-name">{{ user.nome }}</span>
                <button class="dash-logout" (click)="sair()" title="Sair">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                </button>
              </div>
            }
          </div>
        </div>
      </header>

      <!-- Tabs -->
      <div class="gerente-tabs">
        <button class="gerente-tab" [class.active]="aba === 'dashboard'" (click)="aba = 'dashboard'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
          Dashboard
        </button>
        <button class="gerente-tab" [class.active]="aba === 'ordens'" (click)="aba = 'ordens'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
          Ordens
        </button>
        <button class="gerente-tab" [class.active]="aba === 'usuarios'" (click)="aba = 'usuarios'">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Usuários
        </button>
          <button class="gerente-tab" [class.active]="aba === 'faturamento'" (click)="aba = 'faturamento'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            Faturamento
          </button>
          <button class="gerente-tab" [class.active]="aba === 'chamados'" (click)="aba = 'chamados'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            Chamados
          </button>
        <button class="gerente-tab" (click)="sair()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Sair
        </button>
      </div>

      <main class="dash-main">
        @if (loading) {
          <!-- Skeleton de carregamento -->
          <div class="kpi-grid">
            @for (i of [1,2,3,4,5,6,7,8]; track i) {
              <div class="kpi-card kpi-skeleton">
                <div class="skeleton" style="width:36px;height:36px;border-radius:10px;"></div>
                <div style="flex:1;display:flex;flex-direction:column;gap:8px;">
                  <div class="skeleton skeleton-line" style="width:60%;height:10px;"></div>
                  <div class="skeleton skeleton-line kpi"></div>
                </div>
              </div>
            }
          </div>
          <div class="dash-row">
            <div class="skeleton" style="height:260px;"></div>
            <div class="skeleton" style="height:260px;"></div>
          </div>
        } @else if (aba === 'dashboard') {
          <!-- KPIs Globais -->
          <div class="kpi-grid animate-fade-in">
            @for (c of kpiCards; track c.label) {
              <div class="kpi-card" [class]="'kpi-card tone-' + c.tone">
                <div class="kpi-icon" [innerHTML]="c.icon"></div>
                <div class="kpi-body">
                  <span class="kpi-label">{{ c.label }}</span>
                  <span class="kpi-value num" [style.color]="c.alert && c.value !== '0' ? 'var(--color-error)' : ''">{{ c.value }}</span>
                </div>
              </div>
            }
          </div>

          <!-- Linha: alertas + distribuição -->
          <div class="dash-row">
            <!-- Alertas de OS Urgentes -->
            @if (ordensUrgentes.length > 0) {
              <div class="dash-col">
                <div class="alert-card alert-urgent">
                  <div class="alert-header">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                    <span>OS Urgentes ({{ ordensUrgentes.length }})</span>
                  </div>
                  <div class="alert-list">
                    @for (o of ordensUrgentes; track o.id) {
                      <div class="alert-item">
                        <span class="alert-id">#{{ o.id }}</span>
                        <span class="alert-text">{{ o.clienteNome }} — {{ o.aparelho }}</span>
                      </div>
                    }
                  </div>
                </div>
              </div>
            }

            <!-- Estoque Baixo -->
            @if (estoqueAlertas.length > 0) {
              <div class="dash-col">
                <div class="alert-card alert-estoque">
                  <div class="alert-header">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                    <span>Estoque Baixo ({{ estoqueAlertas.length }})</span>
                  </div>
                  <div class="alert-list">
                    @for (e of estoqueAlertas; track e.id) {
                      <div class="alert-item">
                        <span class="alert-id">{{ e.nome }}</span>
                        <span class="alert-text">{{ e.quantidade }} / {{ e.estoqueMinimo }} min</span>
                      </div>
                    }
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- Gráficos -->
          <div class="dash-row">
            <div class="dash-col">
              <div class="section">
                <h3>OS por Status</h3>
                <div style="position: relative; height: 260px;">
                  <canvas #graficoPizza></canvas>
                </div>
              </div>
            </div>
            <div class="dash-col">
              <div class="section">
                <h3>Faturamento por Mês</h3>
                <div style="position: relative; height: 260px;">
                  <canvas #graficoBarras></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- Distribuição de Status + Últimas OS -->
          <div class="dash-row">
            <div class="dash-col">
              <div class="section">
                <h3>OS por Status</h3>
                <div class="status-dist">
                  @for (s of statusCounts; track s.label) {
                    <div class="status-bar-row">
                      <span class="status-bar-label">{{ s.label }}</span>
                      <div class="status-bar-track">
                        <div class="status-bar-fill" [style.width.%]="s.count / ordens.length * 100" [style.background]="s.color"></div>
                      </div>
                      <span class="status-bar-count">{{ s.count }}</span>
                    </div>
                  }
                </div>
              </div>
            </div>
            <div class="dash-col">
              <div class="section">
                <h3>Últimas OS</h3>
                <div class="ultimas-os">
                  @for (o of ultimasOS; track o.id) {
                    <div class="ultima-os-item" [style.border-left-color]="corStatus(o.status)">
                      <div class="ultima-os-top">
                        <span class="ultima-os-id">#{{ o.id }}</span>
                        <span class="ultima-os-cliente">{{ o.clienteNome }}</span>
                        <span class="status-badge" [class]="'status-badge status-' + o.status.toLowerCase().replace(/\s+/g, '-')">{{ o.status }}</span>
                      </div>
                      <div class="ultima-os-bottom">
                        <span>{{ o.aparelho }}</span>
                        <span>{{ o.dataEntrada }}</span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Performance por técnico -->
          <div class="section">
            <h3>Ranking de Técnicos</h3>
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Técnico</th>
                    <th>Total OS</th>
                    <th>Concluídas</th>
                    <th>Em Andamento</th>
                    <th>Faturamento</th>
                  </tr>
                </thead>
                <tbody>
                  @for (t of performanceTecnicos; track t.id; let i = $index) {
                    <tr>
                      <td>
                        @if (i < 3) {
                          <span class="rank rank-{{ i + 1 }}">{{ i + 1 }}</span>
                        } @else {
                          <span class="rank">{{ i + 1 }}</span>
                        }
                      </td>
                      <td>{{ t.nome }}</td>
                      <td>{{ t.total }}</td>
                      <td>{{ t.concluidas }}</td>
                      <td>{{ t.andamento }}</td>
                      <td>R$ {{ t.faturamento.toFixed(2) }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (aba === 'ordens') {
          <div class="section">
            <h3>Todas as Ordens de Serviço</h3>
            <div class="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Técnico</th>
                    <th>Cliente</th>
                    <th>Aparelho</th>
                    <th>Status</th>
                    <th>Prioridade</th>
                    <th>Entrada</th>
                    <th>Valor</th>
                  </tr>
                </thead>
                <tbody>
                  @for (o of ordens; track o.id) {
                    <tr>
                      <td>{{ o.id }}</td>
                      <td>{{ o.tecnicoNome }}</td>
                      <td>{{ o.clienteNome }}</td>
                      <td>{{ o.aparelho }}</td>
                      <td><span class="status-badge" [class]="statusClass(o.status)">{{ o.status }}</span></td>
                      <td><span class="prio-badge" [class]="'prio-' + o.prioridade.toLowerCase()">{{ o.prioridade }}</span></td>
                      <td>{{ o.dataEntrada }}</td>
                      <td>{{ o.valorTotal ? 'R$ ' + o.valorTotal.toFixed(2) : '-' }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        @if (aba === 'usuarios') {
          <div class="section">
            <h3>Funcionários</h3>
            <app-funcionarios-crud/>
          </div>
          <div class="section">
            <h3>Clientes</h3>
            <app-clientes-crud/>
          </div>
        }

        @if (aba === 'faturamento') {
          <div class="section">
            <h3>Calculadora de Preços</h3>
            <div class="calc-card">
              <div class="calc-grid">
                <div class="field">
                  <label>Valor Mão de Obra (R$)</label>
                  <input [(ngModel)]="calc.maoObra" type="number" class="inp" placeholder="0,00"/>
                </div>
                <div class="field">
                  <label>Valor Peças (R$)</label>
                  <input [(ngModel)]="calc.pecas" type="number" class="inp" placeholder="0,00"/>
                </div>
                <div class="field">
                  <label>Desconto (%)</label>
                  <input [(ngModel)]="calc.desconto" type="number" class="inp" placeholder="0"/>
                </div>
                <div class="field">
                  <label>Garantia (dias)</label>
                  <input [(ngModel)]="calc.garantiaDias" type="number" class="inp" placeholder="90"/>
                </div>
              </div>
              <div class="calc-result">
                <div class="calc-row">
                  <span>Subtotal:</span>
                  <span>R$ {{ (calc.maoObra + calc.pecas).toFixed(2) }}</span>
                </div>
                <div class="calc-row">
                  <span>Desconto ({{ calc.desconto }}%):</span>
                  <span>-R$ {{ ((calc.maoObra + calc.pecas) * calc.desconto / 100).toFixed(2) }}</span>
                </div>
                <div class="calc-row calc-total">
                  <span>Total:</span>
                  <span>R$ {{ ((calc.maoObra + calc.pecas) * (1 - calc.desconto / 100)).toFixed(2) }}</span>
                </div>
              </div>
            </div>

            <h3 style="margin-top:32px">Faturamento por Período</h3>
            <div class="period-filter">
              <input [(ngModel)]="periodoInicio" type="date" class="inp inp-sm" (change)="filtrarFaturamento()"/>
              <input [(ngModel)]="periodoFim" type="date" class="inp inp-sm" (change)="filtrarFaturamento()"/>
            </div>
            <div class="table-wrapper" style="margin-top:12px">
              <table>
                <thead>
                  <tr><th>OS</th><th>Cliente</th><th>Data</th><th>Mão de Obra</th><th>Peças</th><th>Total</th><th>Status</th></tr>
                </thead>
                <tbody>
                  @for (o of ordensFaturamento; track o.id) {
                    <tr>
                      <td>#{{ o.id }}</td>
                      <td>{{ o.clienteNome }}</td>
                      <td>{{ o.dataEntrada }}</td>
                      <td>R$ {{ (o.valorServico ?? 0).toFixed(2) }}</td>
                      <td>R$ {{ o.valorPecas.toFixed(2) }}</td>
                      <td><strong>R$ {{ o.valorTotal.toFixed(2) }}</strong></td>
                      <td><span class="status-badge" [class]="statusClass(o.status)">{{ o.status }}</span></td>
                    </tr>
                  }
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="5"><strong>Total do período</strong></td>
                    <td><strong>R$ {{ totalPeriodo.toFixed(2) }}</strong></td>
                    <td></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        }

        @if (aba === 'chamados') {
          <div class="section">
            <app-chamados-crud/>
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .dashboard { min-height: 100vh; background: var(--color-gray-50); }

    .dash-header {
      position: sticky; top: 0; z-index: var(--z-sticky);
      background: var(--header-bg);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--color-surface-border);
      box-shadow: var(--shadow-sm);
      transition: background var(--transition-base), border-color var(--transition-base);
    }
    .dash-header-inner { max-width: 1280px; margin: 0 auto; padding: 0 var(--space-6); height: 72px; display: flex; align-items: center; justify-content: space-between; }
    .dash-logo { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); text-decoration: none; }
    .dash-logo .accent { color: var(--color-primary); }
    .dash-header-right { display: flex; align-items: center; gap: var(--space-3); }
    .dash-badge { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); padding: var(--space-2) var(--space-4); border-radius: var(--radius-md); letter-spacing: 0.02em; }
    .dash-badge-gerente { background: var(--color-secondary-light); color: var(--color-secondary); }
    .dash-user { display: flex; align-items: center; gap: var(--space-3); }
    .dash-user-name { font-size: var(--font-size-sm); color: var(--color-text-secondary); font-weight: var(--font-weight-medium); }
    .dash-logout {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-tertiary); cursor: pointer; transition: all var(--transition-fast);
    }
    .dash-logout:hover { background: var(--color-error-light); color: var(--color-error); border-color: var(--color-error-light); }
    .dash-theme {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-secondary); cursor: pointer; transition: all var(--transition-fast);
    }
    .dash-theme:hover { background: var(--color-gray-200); color: var(--color-primary); border-color: var(--color-primary-light); }

    .gerente-tabs {
      display: flex; gap: 0; max-width: 1280px; margin: 0 auto; padding: 0 var(--space-6);
      background: var(--color-surface); border: 1px solid var(--color-surface-border);
      border-top: none; border-radius: var(--radius-lg); overflow-x: auto;
      box-shadow: var(--card-shadow);
    }
    .gerente-tab {
      display: flex; align-items: center; gap: var(--space-2);
      padding: var(--space-3) var(--space-4); background: transparent; color: var(--color-text-tertiary);
      border: none; cursor: pointer; font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);
      white-space: nowrap; border-bottom: 2px solid transparent; transition: all var(--transition-fast);
    }
    .gerente-tab:hover { color: var(--color-text-primary); background: var(--color-gray-100); }
    .gerente-tab.active {
      color: var(--color-primary); border-bottom-color: var(--color-primary);
      background: var(--color-primary-light); font-weight: var(--font-weight-semibold);
    }
    .gerente-tab svg { flex-shrink: 0; }

    .dash-main { max-width: 1280px; margin: 0 auto; padding: var(--space-6) var(--space-6); }

    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-3); margin-bottom: var(--space-6); }
    @media (max-width: 1100px) { .kpi-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 700px) { .kpi-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 450px) { .kpi-grid { grid-template-columns: 1fr; } }
    .kpi-card {
      display: flex; align-items: center; gap: var(--space-3);
      background: var(--card-bg); border: 1px solid var(--card-border);
      border-radius: var(--radius-lg); padding: var(--space-4);
      box-shadow: var(--card-shadow);
      transition: transform var(--transition-base), box-shadow var(--transition-base), border-color var(--transition-base);
    }
    .kpi-card:hover { transform: translateY(-2px); box-shadow: var(--card-hover-shadow); border-color: var(--kpi-accent, var(--color-primary-light)); }
    .kpi-icon {
      width: 38px; height: 38px; border-radius: var(--radius-md); flex-shrink: 0;
      display: flex; align-items: center; justify-content: center;
      background: var(--kpi-accent-bg, var(--color-primary-light));
      color: var(--kpi-accent, var(--color-primary));
    }
    .kpi-body { min-width: 0; }
    .kpi-label { font-size: var(--font-size-xs); color: var(--color-text-tertiary); font-weight: var(--font-weight-semibold); text-transform: uppercase; letter-spacing: 0.05em; display: block; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .kpi-value { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    /* Tons semânticos por KPI */
    .tone-primary .kpi-icon { --kpi-accent: var(--color-primary); --kpi-accent-bg: var(--color-primary-light); }
    .tone-secondary .kpi-icon { --kpi-accent: var(--color-secondary); --kpi-accent-bg: var(--color-secondary-light); }
    .tone-success .kpi-icon { --kpi-accent: var(--color-success); --kpi-accent-bg: var(--color-success-light); }
    .tone-info .kpi-icon { --kpi-accent: var(--color-info); --kpi-accent-bg: var(--color-info-light); }
    .tone-warning .kpi-icon { --kpi-accent: var(--color-warning-text); --kpi-accent-bg: var(--color-warning-light); }
    .tone-error .kpi-icon { --kpi-accent: var(--color-error); --kpi-accent-bg: var(--color-error-light); }
    .tone-neutral .kpi-icon { --kpi-accent: var(--color-text-secondary); --kpi-accent-bg: var(--color-gray-100); }
    .kpi-skeleton { gap: var(--space-3); }

    .dash-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); margin-bottom: var(--space-4); }
    @media (max-width: 700px) { .dash-row { grid-template-columns: 1fr; } }

    .alert-card {
      background: var(--card-bg); border: 1px solid var(--card-border);
      border-radius: var(--radius-lg); padding: var(--space-4); box-shadow: var(--card-shadow);
      transition: box-shadow var(--transition-base), transform var(--transition-base);
    }
    .alert-card:hover { box-shadow: var(--card-hover-shadow); transform: translateY(-1px); }
    .alert-urgent { border-left: 3px solid var(--color-error); }
    .alert-estoque { border-left: 3px solid var(--color-warning); }
    .alert-header {
      display: flex; align-items: center; gap: var(--space-2);
      font-weight: var(--font-weight-bold); font-size: var(--font-size-sm);
      color: var(--color-text-primary); margin-bottom: var(--space-3);
    }
    .alert-list { display: flex; flex-direction: column; gap: var(--space-2); }
    .alert-item { display: flex; gap: var(--space-2); font-size: var(--font-size-xs); color: var(--color-text-tertiary); align-items: center; }
    .alert-id { font-weight: var(--font-weight-medium); color: var(--color-text-primary); white-space: nowrap; }
    .alert-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .status-dist { display: flex; flex-direction: column; gap: var(--space-2); }
    .status-bar-row { display: flex; align-items: center; gap: var(--space-2); }
    .status-bar-label { width: 150px; font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); flex-shrink: 0; }
    .status-bar-track { flex: 1; height: 22px; background: var(--color-gray-100); border-radius: var(--radius-sm); overflow: hidden; }
    .status-bar-fill { height: 100%; border-radius: var(--radius-sm); transition: width .4s ease; min-width: 4px; }
    .status-bar-count { width: 36px; text-align: right; font-size: var(--font-size-xs); font-weight: var(--font-weight-bold); color: var(--color-text-primary); }

    .ultimas-os { display: flex; flex-direction: column; gap: var(--space-2); }
    .ultima-os-item {
      background: var(--card-bg); border: 1px solid var(--card-border);
      border-radius: var(--radius-md); padding: var(--space-3); border-left: 3px solid var(--color-primary);
      box-shadow: var(--card-shadow);
      transition: transform var(--transition-base), box-shadow var(--transition-base);
    }
    .ultima-os-item:hover { transform: translateX(2px); box-shadow: var(--card-hover-shadow); }
    .ultima-os-top { display: flex; align-items: center; gap: var(--space-2); margin-bottom: var(--space-1); flex-wrap: wrap; }
    .ultima-os-id { font-weight: var(--font-weight-bold); font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .ultima-os-cliente { font-weight: var(--font-weight-medium); font-size: var(--font-size-sm); color: var(--color-text-primary); }
    .ultima-os-bottom { display: flex; justify-content: space-between; font-size: var(--font-size-xs); color: var(--color-text-tertiary); }

    .rank {
      display: inline-flex; align-items: center; justify-content: center;
      width: 24px; height: 24px; border-radius: var(--radius-sm);
      font-size: var(--font-size-xs); font-weight: var(--font-weight-bold);
      background: var(--color-gray-100); color: var(--color-text-tertiary);
    }
    .rank-1 { background: var(--color-warning-light); color: var(--color-warning); }
    .rank-2 { background: var(--color-gray-200); color: var(--color-gray-500); }
    .rank-3 { background: rgba(180,83,9,0.15); color: #b45309; }

    .section { margin-bottom: var(--space-6); }
    .section h3 { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-3); }
    .section h4 { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); margin-bottom: var(--space-2); text-transform: uppercase; letter-spacing: 0.05em; }

    tfoot td { font-weight: var(--font-weight-semibold); color: var(--color-text-primary); border-top: 2px solid var(--color-primary); }

    .calc-card {
      background: var(--card-bg); border: 1px solid var(--card-border);
      border-radius: var(--radius-lg); padding: var(--space-6); border-left: 3px solid var(--color-primary);
      box-shadow: var(--card-shadow);
    }
    .calc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-4); }
    .field { display: flex; flex-direction: column; gap: var(--space-2); }
    .field label { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; }
    .calc-result { background: var(--color-gray-50); border-radius: var(--radius-md); padding: var(--space-4); }
    .calc-row { display: flex; justify-content: space-between; padding: var(--space-1) 0; font-size: var(--font-size-sm); color: var(--color-text-tertiary); }
    .calc-total { border-top: 1px solid var(--color-surface-border); margin-top: var(--space-2); padding-top: var(--space-3); font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); }
    .period-filter { display: flex; gap: var(--space-2); }
    .loading-text { text-align: center; padding: var(--space-16) var(--space-4); color: var(--color-text-tertiary); font-size: var(--font-size-base); }
  `]
})
export class AreaGerenteComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  aba: 'dashboard' | 'ordens' | 'usuarios' | 'faturamento' | 'chamados' = 'dashboard';

  @ViewChild('graficoPizza') graficoPizzaRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('graficoBarras') graficoBarrasRef!: ElementRef<HTMLCanvasElement>;
  private graficoPizza: any = null;
  private graficoBarras: any = null;

  ordens: OrdemServico[] = [];
  funcionarios: Funcionario[] = [];
  clientes: Cliente[] = [];
  estoque: EstoqueItem[] = [];
  chamados: Chamado[] = [];

  kpi = { faturamentoTotal: 0, ordensFechadas: 0, ticketMedio: 0, totalFuncionarios: 0, totalClientes: 0, ordensAbertas: 0, taxaConversao: 0, faturamentoMes: 0, valorEmAberto: 0, chamadosAbertos: 0, estoqueBaixo: 0 };
  performanceTecnicos: { id: number; nome: string; total: number; concluidas: number; andamento: number; faturamento: number }[] = [];

  /** Paleta de status única — gráficos, barras e bordas usam as mesmas cores. */
  private readonly statusColors: Record<string, string> = {
    'Na Fila': '#9E9E9E',
    'Em Análise': '#E65100',
    'Orçamento Aprovado': '#0F5C63',
    'Pronto': '#1E7D32',
    'Entregue': '#146C73'
  };

  corStatus(status: string): string {
    return this.statusColors[status] || '#9E9E9E';
  }

  /** Cards de KPI com ícone e tom semântico. */
  kpiCards: { label: string; value: string; tone: string; alert?: boolean; icon: SafeHtml }[] = [];

  private kpiIcon(paths: string): SafeHtml {
    // SVGs estáticos definidos no próprio componente (sem input do usuário) — seguros para bypass.
    const svg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }

  private montarKpiCards() {
    const fmt = (v: number) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    this.kpiCards = [
      { label: 'Faturamento Total', value: fmt(this.kpi.faturamentoTotal), tone: 'primary', icon: this.kpiIcon('<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>') },
      { label: 'Ticket Médio', value: fmt(this.kpi.ticketMedio), tone: 'secondary', icon: this.kpiIcon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>') },
      { label: 'OS Concluídas', value: String(this.kpi.ordensFechadas), tone: 'success', icon: this.kpiIcon('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>') },
      { label: 'Taxa de Conversão', value: this.kpi.taxaConversao + '%', tone: 'info', icon: this.kpiIcon('<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>') },
      { label: 'Faturamento do Mês', value: fmt(this.kpi.faturamentoMes), tone: 'primary', icon: this.kpiIcon('<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>') },
      { label: 'Valor em Aberto', value: fmt(this.kpi.valorEmAberto), tone: 'warning', icon: this.kpiIcon('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>') },
      { label: 'OS em Aberto', value: String(this.kpi.ordensAbertas), tone: 'info', icon: this.kpiIcon('<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>') },
      { label: 'Equipe', value: String(this.kpi.totalFuncionarios), tone: 'neutral', icon: this.kpiIcon('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>') },
      { label: 'Clientes', value: String(this.kpi.totalClientes), tone: 'neutral', icon: this.kpiIcon('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>') },
      { label: 'Chamados Abertos', value: String(this.kpi.chamadosAbertos), tone: 'warning', alert: true, icon: this.kpiIcon('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>') },
      { label: 'Estoque Baixo', value: String(this.kpi.estoqueBaixo), tone: 'error', alert: true, icon: this.kpiIcon('<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/>') }
    ];
  }

  statusCounts: { label: string; count: number; color: string }[] = [];
  ultimasOS: OrdemServico[] = [];
  ordensUrgentes: OrdemServico[] = [];
  estoqueAlertas: EstoqueItem[] = [];

  loading = false;
  calc = { maoObra: 0, pecas: 0, desconto: 0, garantiaDias: 90 };
  periodoInicio = '';
  periodoFim = '';
  ordensFaturamento: OrdemServico[] = [];
  totalPeriodo = 0;

  constructor(
    private ordensService: OrdensService,
    private clientesService: ClientesService,
    private funcionariosService: FuncionariosService,
    private estoqueService: EstoqueService,
    private chamadosService: ChamadosService,
    private router: Router,
    public auth: AuthService,
    public theme: ThemeService,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {}

  alternarTema() {
    this.theme.alternarTema();
    // Re-renderiza gráficos com as cores do novo tema
    if (!this.loading) this.renderGraficos();
  }

  ngOnInit() {
    this.carregarDados();
  }

  statusClass(s: string): string {
    return 'status-' + s.toLowerCase().replace(/\s+/g, '-');
  }

  carregarDados() {
    this.loading = true;
    forkJoin({
      ordens: this.ordensService.listar(),
      funcionarios: this.funcionariosService.listar(),
      clientes: this.clientesService.listar(),
      estoque: this.estoqueService.listar(),
      chamados: this.chamadosService.listar()
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (r) => {
        this.ordens = r.ordens.data || [];
        this.funcionarios = r.funcionarios.data || [];
        this.clientes = r.clientes.data || [];
        this.estoque = r.estoque.data || [];
        this.chamados = r.chamados.data || [];
        this.calcularKPIs();
        this.renderGraficos();
        this.filtrarFaturamento();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  private calcularKPIs() {
    const entregues = this.ordens.filter(o => o.status === 'Pronto' || o.status === 'Entregue');
    const abertas = this.ordens.filter(o => o.status !== 'Pronto' && o.status !== 'Entregue');
    this.kpi.ordensFechadas = entregues.length;
    this.kpi.faturamentoTotal = entregues.reduce((s, o) => s + (o.valorTotal ?? 0), 0);
    this.kpi.ticketMedio = entregues.length ? this.kpi.faturamentoTotal / entregues.length : 0;
    this.kpi.totalFuncionarios = this.funcionarios.length;
    this.kpi.totalClientes = this.clientes.length;
    this.kpi.ordensAbertas = abertas.length;
    this.kpi.taxaConversao = this.ordens.length ? Math.round(entregues.length / this.ordens.length * 100) : 0;
    this.kpi.valorEmAberto = abertas.reduce((s, o) => s + (o.valorTotal ?? 0), 0);

    const mesAtual = new Date().toISOString().slice(0, 7);
    const ordensMes = this.ordens.filter(o => o.dataEntrada?.startsWith(mesAtual));
    this.kpi.faturamentoMes = ordensMes.reduce((s, o) => s + (o.valorTotal ?? 0), 0);

    this.kpi.chamadosAbertos = this.chamados.filter(c => c.status !== 'Resolvido' && c.status !== 'Fechado').length;
    this.kpi.estoqueBaixo = this.estoque.filter(e => (e.quantidade ?? 0) <= (e.estoqueMinimo ?? 0)).length;
    this.montarKpiCards();

    this.performanceTecnicos = this.funcionarios.map(f => {
      const ordensDoTecnico = this.ordens.filter(o => o.tecnicoId === f.id);
      return {
        id: Number(f.id ?? 0),
        nome: f.nome,
        total: ordensDoTecnico.length,
        concluidas: ordensDoTecnico.filter(o => o.status === 'Entregue').length,
        andamento: ordensDoTecnico.filter(o => o.status !== 'Entregue').length,
        faturamento: ordensDoTecnico.reduce((s, o) => s + (o.valorTotal ?? 0), 0)
      };
    });

    const contagem: Record<string, number> = {};
    for (const o of this.ordens) contagem[o.status] = (contagem[o.status] || 0) + 1;
    this.statusCounts = Object.entries(contagem).map(([label, count]) => ({ label, count, color: this.corStatus(label) }));

    this.ultimasOS = [...this.ordens].sort((a, b) => (b.dataEntrada || '').localeCompare(a.dataEntrada || '')).slice(0, 5);

    this.ordensUrgentes = this.ordens.filter(o => o.prioridade === 'Urgente' && o.status !== 'Pronto' && o.status !== 'Entregue');

    this.estoqueAlertas = this.estoque.filter(e => (e.quantidade ?? 0) <= (e.estoqueMinimo ?? 0)).slice(0, 5);
  }

  private renderGraficos() {
    // Cores temáticas lidas dos tokens no momento da renderização
    const css = getComputedStyle(document.documentElement);
    const token = (nome: string, fallback: string) => (css.getPropertyValue(nome) || '').trim() || fallback;
    const corTexto = token('--color-text-secondary', '#757575');
    const corBorda = token('--color-surface-border', '#E0E0E0');
    const corSuperficie = token('--color-surface', '#F5F5F5');
    const corPrimary = token('--color-primary', '#0F5C63');
    const corPrimaryHover = token('--color-primary-hover', '#0C4A50');
    Chart.defaults.font.family = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Roboto, sans-serif";

    // Doughnut: OS por status (mesma paleta das barras de distribuição)
    const contagem: Record<string, number> = {};
    for (const o of this.ordens) contagem[o.status] = (contagem[o.status] || 0) + 1;
    const labels = Object.keys(contagem);
    const dados = Object.values(contagem);
    const cores = labels.map(l => this.corStatus(l));
    const totalOS = dados.reduce((s, v) => s + v, 0);

    if (this.graficoPizzaRef?.nativeElement) {
      if (this.graficoPizza) this.graficoPizza.destroy();
      this.graficoPizza = new Chart(this.graficoPizzaRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: dados,
            backgroundColor: cores,
            borderColor: corSuperficie,
            borderWidth: 2,
            hoverOffset: 8,
            borderRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '62%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, boxHeight: 8, padding: 14, color: corTexto }
            },
            tooltip: {
              backgroundColor: corSuperficie,
              titleColor: token('--color-text-primary', '#212121'),
              bodyColor: corTexto,
              borderColor: corBorda,
              borderWidth: 1,
              padding: 10,
              cornerRadius: 8,
              displayColors: true,
              callbacks: {
                label: (ctx: any) => {
                  const total = totalOS || 1;
                  const pct = Math.round((ctx.parsed / total) * 100);
                  return ` ${ctx.label}: ${ctx.parsed} (${pct}%)`;
                }
              }
            }
          }
        }
      });
    }

    // Barras: faturamento por mês (últimos 6 meses)
    const meses: string[] = [];
    const valores: number[] = [];
    const hoje = new Date();
    for (let i = 5; i >= 0; i--) {
      const m = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const chave = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`;
      meses.push(chave);
      const total = this.ordens
        .filter(o => o.dataEntrada?.startsWith(chave) && (o.status === 'Pronto' || o.status === 'Entregue'))
        .reduce((s, o) => s + (o.valorTotal ?? 0), 0);
      valores.push(total);
    }
    const nomesMeses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const labelsMes = meses.map(chave => nomesMeses[Number(chave.slice(5)) - 1]);

    if (this.graficoBarrasRef?.nativeElement) {
      if (this.graficoBarras) this.graficoBarras.destroy();
      this.graficoBarras = new Chart(this.graficoBarrasRef.nativeElement, {
        type: 'bar',
        data: {
          labels: labelsMes,
          datasets: [{
            label: 'Faturamento (R$)',
            data: valores,
            backgroundColor: corPrimary,
            hoverBackgroundColor: corPrimaryHover,
            borderRadius: 6,
            borderSkipped: false,
            maxBarThickness: 28
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: corSuperficie,
              titleColor: token('--color-text-primary', '#212121'),
              bodyColor: corTexto,
              borderColor: corBorda,
              borderWidth: 1,
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: (ctx: any) => ' R$ ' + Number(ctx.parsed.y).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              }
            }
          },
          scales: {
            x: { grid: { display: false }, border: { color: corBorda }, ticks: { color: corTexto } },
            y: {
              beginAtZero: true,
              grid: { color: corBorda, drawTicks: false },
              border: { display: false },
              ticks: { color: corTexto, padding: 6, callback: (v: any) => 'R$ ' + Number(v).toLocaleString('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }) }
            }
          }
        }
      });
    }
  }

  filtrarFaturamento() {
    let lista = [...this.ordens];
    if (this.periodoInicio) lista = lista.filter(o => o.dataEntrada >= this.periodoInicio);
    if (this.periodoFim) lista = lista.filter(o => o.dataEntrada <= this.periodoFim);
    this.ordensFaturamento = lista;
    this.totalPeriodo = lista.reduce((s, o) => s + (o.valorTotal ?? 0), 0);
  }

  sair() {
    this.auth.logout();
    this.router.navigate(['/']);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
