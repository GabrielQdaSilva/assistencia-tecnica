import { Component, OnInit, OnDestroy, ChangeDetectorRef, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { forkJoin, Subject, takeUntil } from 'rxjs';
import { OrdensService } from '../../core/services/ordens.service';
import { ClientesService } from '../../core/services/clientes.service';
import { FuncionariosService } from '../../core/services/funcionarios.service';
import { EquipamentosService } from '../../core/services/equipamentos.service';
import { AuthService } from '../../core/services/auth.service';
import { OrdemServico, Cliente, Funcionario, Equipamento, Chamado } from '../../core/types/api';
import { CreateOrdemRequest } from '../../core/types/api';
import { ClientesCrudComponent } from '../../components/crud/clientes-crud.component';
import { EquipamentosCrudComponent } from '../../components/crud/equipamentos-crud.component';
import { EstoqueCrudComponent } from '../../components/crud/estoque-crud.component';
import { FuncionariosCrudComponent } from '../../components/crud/funcionarios-crud.component';
import { ChamadosCrudComponent } from '../../components/crud/chamados-crud.component';
import { ChamadosService } from '../../core/services/chamados.service';

@Component({
  selector: 'app-area-tecnico',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ClientesCrudComponent, EquipamentosCrudComponent, EstoqueCrudComponent, FuncionariosCrudComponent, ChamadosCrudComponent],
  template: `
    <div class="dashboard">
      <header class="dash-header">
        <div class="dash-header-inner">
          <a class="dash-logo" routerLink="/">Prime <span class="accent">Assistência</span></a>
          <div class="dash-header-right">
            <span class="dash-badge">Área do Técnico</span>
            <a routerLink="/minha-conta-tecnico" class="dash-badge" style="background:var(--color-gray-100);color:var(--color-text-primary);">Minha Conta</a>
            @if (auth.getUser(); as user) {
              <div class="dash-user">
                <span class="dash-user-name">{{ user.nome }}</span>
                <button class="dash-logout" (click)="sair()" aria-label="Sair">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                </button>
              </div>
            }
          </div>
        </div>
      </header>

      <!-- Stats Dashboard -->
      <div class="dash-stats">
        <div class="dash-stats-inner">
          <div class="stat-card" (click)="filtroCampo='all'; filtroValor=''; consultar()">
            <div class="stat-card-icon stat-icon-all">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/></svg>
            </div>
            <div class="stat-card-info">
              <span class="stat-card-num">{{ stats.total }}</span>
              <span class="stat-card-label">Total</span>
            </div>
          </div>
          <div class="stat-card" (click)="filtroCampo='status'; filtroValor='Na Fila'; consultar()">
            <div class="stat-card-icon stat-icon-fila">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div class="stat-card-info">
              <span class="stat-card-num">{{ stats.fila }}</span>
              <span class="stat-card-label">Na Fila</span>
            </div>
          </div>
          <div class="stat-card" (click)="filtroCampo='status'; filtroValor='Em Análise'; consultar()">
            <div class="stat-card-icon stat-icon-analise">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </div>
            <div class="stat-card-info">
              <span class="stat-card-num">{{ stats.analise }}</span>
              <span class="stat-card-label">Em Análise</span>
            </div>
          </div>
          <div class="stat-card" (click)="filtroCampo='status'; filtroValor='Orçamento Aprovado'; consultar()">
            <div class="stat-card-icon stat-icon-aprovado">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
            </div>
            <div class="stat-card-info">
              <span class="stat-card-num">{{ stats.aprovado }}</span>
              <span class="stat-card-label">Orç. Aprovado</span>
            </div>
          </div>
          <div class="stat-card" (click)="filtroCampo='status'; filtroValor='Pronto'; consultar()">
            <div class="stat-card-icon stat-icon-pronto">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div class="stat-card-info">
              <span class="stat-card-num">{{ stats.pronto }}</span>
              <span class="stat-card-label">Pronto</span>
            </div>
          </div>
          <div class="stat-card" (click)="filtroCampo='status'; filtroValor='Entregue'; consultar()">
            <div class="stat-card-icon stat-icon-entregue">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div class="stat-card-info">
              <span class="stat-card-num">{{ stats.entregue }}</span>
              <span class="stat-card-label">Entregue</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Dashboard Analytics -->
      <div class="dash-analytics">
        <div class="dash-analytics-grid">
          <div class="analytics-card">
            <div class="analytics-card-header">
              <span class="analytics-label">Faturamento Total</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <span class="analytics-value">R$ {{ analytics.faturamentoTotal.toFixed(2) }}</span>
            <span class="analytics-sub">{{ analytics.ordensFechadas }} OS finalizadas</span>
          </div>
          <div class="analytics-card">
            <div class="analytics-card-header">
              <span class="analytics-label">Ticket Médio</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/></svg>
            </div>
            <span class="analytics-value">R$ {{ analytics.ticketMedio.toFixed(2) }}</span>
            <span class="analytics-sub">por OS</span>
          </div>
          <div class="analytics-card">
            <div class="analytics-card-header">
              <span class="analytics-label">Taxa Aprovação</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </div>
            <span class="analytics-value">{{ analytics.taxaAprovacao }}%</span>
            <span class="analytics-sub">orçamentos aprovados</span>
          </div>
          <div class="analytics-card">
            <div class="analytics-card-header">
              <span class="analytics-label">Em Garantia</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <span class="analytics-value">{{ analytics.emGarantia }}</span>
            <span class="analytics-sub">OS com garantia ativa</span>
          </div>
        </div>
      </div>

      <!-- Toast -->
      @if (toast.show) {
        <div class="toast" [class]="'toast-' + toast.tipo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            @if (toast.tipo === 'success') {
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
            } @else {
              <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
            }
          </svg>
          <span>{{ toast.message }}</span>
        </div>
      }

      <!-- Confirm Modal -->
      @if (confirm.show) {
        <div class="modal-overlay" (click)="confirmFechar()">
          <div class="modal" (click)="$event.stopPropagation()">
            <div class="modal-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-error)" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            </div>
            <h3 class="modal-title">{{ confirm.title }}</h3>
            <p class="modal-text">{{ confirm.text }}</p>
            <div class="modal-actions">
              <button class="btn-sec" (click)="confirmFechar()">Cancelar</button>
              <button class="btn-danger" (click)="confirmConfirmar()">
                @if (confirm.loading) {
                  <span class="spinner-sm"></span> Excluindo...
                } @else {
                  Excluir
                }
              </button>
            </div>
          </div>
        </div>
      }

      <main class="dash-main">
        <div class="dash-heading">
          <h2>Ordens de Serviço</h2>
          <div class="dash-heading-actions">
            <div class="scope-buttons">
              <button class="scope-btn" [class.active]="filtroCampo === 'all'" (click)="filtroCampo='all'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">Todos</button>
              <button class="scope-btn" [class.active]="filtroCampo === 'id'" (click)="filtroCampo='id'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">ID</button>
              <button class="scope-btn" [class.active]="filtroCampo === 'clienteNome'" (click)="filtroCampo='clienteNome'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">Cliente</button>
              <button class="scope-btn" [class.active]="filtroCampo === 'tecnicoNome'" (click)="filtroCampo='tecnicoNome'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">Técnico</button>
              <button class="scope-btn" [class.active]="filtroCampo === 'aparelho'" (click)="filtroCampo='aparelho'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">Aparelho</button>
              <button class="scope-btn" [class.active]="filtroCampo === 'defeito'" (click)="filtroCampo='defeito'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">Defeito</button>
              <button class="scope-btn" [class.active]="filtroCampo === 'status'" (click)="filtroCampo='status'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">Status</button>
              <button class="scope-btn" [class.active]="filtroCampo === 'dataEntrada'" (click)="filtroCampo='dataEntrada'; filtroValor=''; filtroDia=''; filtroMes=''; filtroAno=''; consultar()">Data</button>
            </div>
            <ng-container *ngIf="filtroCampo !== 'dataEntrada'; else dataFiltro">
              <input [(ngModel)]="filtroValor" (input)="consultar()" placeholder="Buscar..." class="inp inp-sm"/>
            </ng-container>
            <ng-template #dataFiltro>
              <div class="date-filtro">
                <input (input)="onInputAno($event)" placeholder="yyyy" maxlength="4" class="inp inp-date" inputmode="numeric" pattern="\d*"/>
                <span class="date-sep">-</span>
                <input (input)="onInputMes($event)" placeholder="mm" maxlength="2" class="inp inp-date" inputmode="numeric" pattern="\d*"/>
                <span class="date-sep">-</span>
                <input (input)="onInputDia($event)" placeholder="dd" maxlength="2" class="inp inp-date" inputmode="numeric" pattern="\d*"/>
              </div>
            </ng-template>
            <button class="btn-sec btn-sm-icon" (click)="exportarCSV()" aria-label="Exportar CSV">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </button>
            <div class="view-toggle">
              <button class="view-btn" [class.active]="viewMode === 'table'" (click)="viewMode='table'" title="Visualizar tabela">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
              </button>
              <button class="view-btn" [class.active]="viewMode === 'kanban'" (click)="viewMode='kanban'" title="Visualizar kanban">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              </button>
            </div>
            <button class="btn-primary" (click)="toggleForm()">
              {{ showNewForm ? 'Cancelar' : '+ Nova Ordem' }}
            </button>
          </div>
        </div>

        @if (showNewForm) {
          <div class="form-card">
            <h3>Nova Ordem de Serviço</h3>
            <div class="form-grid">
              <label class="field">
                <span class="field-label">Técnico <span class="field-required">*</span></span>
                <input [(ngModel)]="tecnicoSearch" list="tecnicos" placeholder="Digite o nome do técnico..." class="inp" [class.inp-error]="formErrors['tecnicoId']" (input)="onTecnicoInput()"/>
                <datalist id="tecnicos">
                  @for (f of funcionarios; track f.id) {
                    <option [value]="fmtTecnico(f)"></option>
                  }
                </datalist>
                @if (formErrors['tecnicoId']) {
                  <span class="field-error">{{ formErrors['tecnicoId'] }}</span>
                }
              </label>
              <label class="field">
                <span class="field-label">Cliente <span class="field-required">*</span></span>
                <input [(ngModel)]="clienteSearch" list="clientes" placeholder="Digite o nome do cliente..." class="inp" [class.inp-error]="formErrors['clienteId']" (input)="onClienteInput()"/>
                <datalist id="clientes">
                  @for (c of clientes; track c.id) {
                    <option [value]="fmtCliente(c)"></option>
                  }
                </datalist>
                @if (formErrors['clienteId']) {
                  <span class="field-error">{{ formErrors['clienteId'] }}</span>
                }
              </label>
              <label class="field">
                <span class="field-label">Equipamento</span>
                <input [(ngModel)]="equipamentoSearch" list="equipamentos" placeholder="Digite marca, modelo ou cliente..." class="inp" (input)="onEquipamentoInput()"/>
                <datalist id="equipamentos">
                  @for (e of equipamentos; track e.id) {
                    <option [value]="fmtEquipamento(e)"></option>
                  }
                </datalist>
              </label>
              <label class="field">
                <span class="field-label">Aparelho</span>
                <input [(ngModel)]="form.aparelho" placeholder="ex: iPhone 12" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Tipo</span>
                <input [(ngModel)]="form.tipoAparelho" placeholder="ex: smartphone, notebook" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Prioridade</span>
                <select [(ngModel)]="form.prioridade" class="inp">
                  <option value="Normal">Normal</option>
                  <option value="Baixa">Baixa</option>
                  <option value="Alta">Alta</option>
                  <option value="Urgente">Urgente</option>
                </select>
              </label>
              <label class="field">
                <span class="field-label">Estado</span>
                <select [(ngModel)]="form.status" class="inp">
                  <option value="Na Fila">Na Fila</option>
                  <option value="Em Análise">Em Análise</option>
                  <option value="Orçamento Aprovado">Orçamento Aprovado</option>
                  <option value="Pronto">Pronto</option>
                  <option value="Entregue">Entregue</option>
                </select>
              </label>
              <label class="field">
                <span class="field-label">Prazo</span>
                <input [(ngModel)]="form.tempoEstimado" type="number" placeholder="dias" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Garantia</span>
                <input [(ngModel)]="form.garantiaDias" type="number" placeholder="dias" class="inp"/>
              </label>
            </div>
            <label class="field field-area">
              <span class="field-label">Defeito relatado</span>
              <textarea [(ngModel)]="form.defeito" placeholder="Descreva o problema relatado pelo cliente" class="inp inp-area" rows="2"></textarea>
            </label>
            <label class="field field-area">
              <span class="field-label">Diagnóstico técnico</span>
              <textarea [(ngModel)]="form.diagnosticos" placeholder="Resultado da análise técnica" class="inp inp-area" rows="2"></textarea>
            </label>
            <div class="form-grid form-grid-3">
              <label class="field">
                <span class="field-label">Mão de obra</span>
                <input [(ngModel)]="form.valorServico" type="number" placeholder="R$ 0,00" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Peças</span>
                <input [(ngModel)]="form.valorPecas" type="number" placeholder="R$ 0,00" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Total</span>
                <input [value]="(form.valorServico ?? 0) + (form.valorPecas ?? 0) || ''" type="text" placeholder="R$ 0,00" class="inp" readonly/>
              </label>
            </div>
            <label class="field field-area">
              <span class="field-label">Observações</span>
              <textarea [(ngModel)]="form.observacoes" placeholder="Informações adicionais" class="inp inp-area" rows="2"></textarea>
            </label>
            <div class="form-actions">
              <button class="btn-primary" [disabled]="saving" (click)="salvar()">
                @if (saving) { Salvando... } @else { Salvar }
              </button>
              <button class="btn-sec" (click)="cancelarForm()">Cancelar</button>
            </div>
            @if (hasErrors()) {
              <p class="err">Corrija os erros antes de salvar.</p>
            }
          </div>
        }

        @if (viewMode === 'kanban') {
          <div class="kanban-board">
            @for (col of colunasKanban; track col.key) {
              <div class="kanban-col" (drop)="onDrop($event, col.key)" (dragover)="onDragOver($event)">
                <div class="kanban-col-header" [class]="'kh-' + col.cls">
                  <span class="kanban-col-title">{{ col.label }}</span>
                  <span class="kanban-col-count">{{ col.itens.length }}</span>
                </div>
                <div class="kanban-col-body">
                  @for (o of col.itens; track o.id) {
                    <div class="kanban-card" [class]="'kc-prio-' + o.prioridade.toLowerCase()" (click)="editar(o)" draggable="true" (dragstart)="onDragStart($event, o)" (dragend)="onDragEnd($event)">
                      <div class="kc-top">
                        <span class="kc-id">#{{ o.id }}</span>
                        <span class="prio-badge" [class]="'prio-' + o.prioridade.toLowerCase()">{{ o.prioridade }}</span>
                      </div>
                      <strong class="kc-aparelho">{{ o.aparelho }}</strong>
                      <span class="kc-cliente">{{ o.clienteNome }}</span>
                      @if (o.tempoEstimado) {
                        <span class="kc-prazo">{{ o.tempoEstimado }}d</span>
                      }
                      @if (o.garantiaFim) {
                        <span class="kc-garantia" [class.garantia-ok]="garantiaAtiva(o)" [class.garantia-exp]="!garantiaAtiva(o)">
                          {{ garantiaAtiva(o) ? 'Gar. ' + o.garantiaFim : 'Gar. Expirada' }}
                        </span>
                      }
                      <div class="kc-footer">
                        <span class="kc-tecnico">{{ o.tecnicoNome }}</span>
                        <span class="kc-valor">{{ o.valorTotal ? 'R$ ' + o.valorTotal.toFixed(2) : '' }}</span>
                      </div>
                    </div>
                  }
                  @if (col.itens.length === 0) {
                    <div class="kanban-empty">Vazio</div>
                  }
                </div>
              </div>
            }
          </div>
        }

        @if (viewMode === 'table') {
          <div class="table-wrapper">
            @if (loading) {
              <table aria-label="Carregando ordens de serviço">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Prioridade</th>
                    <th>Técnico</th>
                    <th>Cliente</th>
                    <th>Aparelho</th>
                    <th>Status</th>
                    <th>Entrada</th>
                    <th>Prev.</th>
                    <th>Valor</th>
                    <th>Garantia</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  @for (i of [1,2,3,4,5]; track i) {
                    <tr>
                      <td><div class="skeleton" style="width:30px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:60px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:100px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:120px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:80px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:70px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:90px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:40px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:60px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:50px;height:16px"></div></td>
                      <td><div class="skeleton" style="width:80px;height:16px"></div></td>
                    </tr>
                  }
                </tbody>
              </table>
            } @else if (ordensFiltradas.length === 0) {
              <p class="empty">Nenhuma ordem de serviço encontrada.</p>
            } @else {
              <table>
                <thead>
                    <tr>
                      <th>ID</th>
                      <th>Prioridade</th>
                      <th>Técnico</th>
                      <th>Cliente</th>
                      <th>Aparelho</th>
                      <th>Status</th>
                      <th>Entrada</th>
                      <th>Prev.</th>
                      <th>Valor</th>
                      <th>Garantia</th>
                      <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    @for (o of ordensFiltradas; track o.id) {
                      <tr>
                        <td>{{ o.id }}</td>
                        <td>
                          <span class="prio-badge" [class]="'prio-' + o.prioridade.toLowerCase()">{{ o.prioridade }}</span>
                        </td>
                        <td>{{ o.tecnicoNome }}</td>
                        <td>{{ o.clienteNome }}</td>
                        <td>{{ o.aparelho }}</td>
                        <td>
                          <span class="status-badge" [class]="statusClass(o.status)">{{ o.status }}</span>
                        </td>
                        <td>{{ o.dataEntrada }}</td>
                        <td>{{ o.tempoEstimado ? o.tempoEstimado + 'd' : '-' }}</td>
                        <td>{{ o.valorTotal ? 'R$ ' + o.valorTotal.toFixed(2) : '-' }}</td>
                        <td>
                          @if (o.garantiaFim) {
                            <span class="garantia-badge" [class.garantia-ok]="garantiaAtiva(o)" [class.garantia-exp]="!garantiaAtiva(o)">
                              {{ garantiaAtiva(o) ? 'Até ' + o.garantiaFim : 'Expirada' }}
                            </span>
                          } @else { - }
                        </td>
                        <td class="actions">
                          <button class="btn-sm btn-blue" (click)="editar(o)">Editar</button>
                          <button class="btn-sm btn-red" (click)="excluir(o)">Excluir</button>
                        </td>
                      </tr>
                    }
                </tbody>
              </table>
            }
            </div>
          }

        @if (showEditForm) {
          <div class="form-card">
            <h3>Editar Ordem #{{ editId }}</h3>
            <div class="form-grid">
              <label class="field">
                <span class="field-label">Técnico <span class="field-required">*</span></span>
                <input [(ngModel)]="tecnicoSearch" list="tecnicos" placeholder="Digite o nome do técnico..." class="inp" [class.inp-error]="formErrors['tecnicoId']" (input)="onTecnicoInput()"/>
                <datalist id="tecnicos">
                  @for (f of funcionarios; track f.id) {
                    <option [value]="fmtTecnico(f)"></option>
                  }
                </datalist>
                @if (formErrors['tecnicoId']) {
                  <span class="field-error">{{ formErrors['tecnicoId'] }}</span>
                }
              </label>
              <label class="field">
                <span class="field-label">Cliente <span class="field-required">*</span></span>
                <input [(ngModel)]="clienteSearch" list="clientes" placeholder="Digite o nome do cliente..." class="inp" [class.inp-error]="formErrors['clienteId']" (input)="onClienteInput()"/>
                <datalist id="clientes">
                  @for (c of clientes; track c.id) {
                    <option [value]="fmtCliente(c)"></option>
                  }
                </datalist>
                @if (formErrors['clienteId']) {
                  <span class="field-error">{{ formErrors['clienteId'] }}</span>
                }
              </label>
              <label class="field">
                <span class="field-label">Equipamento</span>
                <input [(ngModel)]="equipamentoSearch" list="equipamentos" placeholder="Digite marca, modelo ou cliente..." class="inp" (input)="onEquipamentoInput()"/>
                <datalist id="equipamentos">
                  @for (e of equipamentos; track e.id) {
                    <option [value]="fmtEquipamento(e)"></option>
                  }
                </datalist>
              </label>
              <label class="field">
                <span class="field-label">Aparelho</span>
                <input [(ngModel)]="form.aparelho" placeholder="ex: iPhone 12" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Tipo</span>
                <input [(ngModel)]="form.tipoAparelho" placeholder="ex: smartphone, notebook" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Prioridade</span>
                <select [(ngModel)]="form.prioridade" class="inp">
                  <option value="Normal">Normal</option>
                  <option value="Baixa">Baixa</option>
                  <option value="Alta">Alta</option>
                  <option value="Urgente">Urgente</option>
                </select>
              </label>
              <label class="field">
                <span class="field-label">Estado</span>
                <select [(ngModel)]="form.status" class="inp">
                  <option value="Na Fila">Na Fila</option>
                  <option value="Em Análise">Em Análise</option>
                  <option value="Orçamento Aprovado">Orçamento Aprovado</option>
                  <option value="Pronto">Pronto</option>
                  <option value="Entregue">Entregue</option>
                </select>
              </label>
              <label class="field">
                <span class="field-label">Prazo</span>
                <input [(ngModel)]="form.tempoEstimado" type="number" placeholder="dias" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Garantia</span>
                <input [(ngModel)]="form.garantiaDias" type="number" placeholder="dias" class="inp"/>
              </label>
            </div>
            <label class="field field-area">
              <span class="field-label">Defeito relatado</span>
              <textarea [(ngModel)]="form.defeito" placeholder="Descreva o problema relatado pelo cliente" class="inp inp-area" rows="2"></textarea>
            </label>
            <label class="field field-area">
              <span class="field-label">Diagnóstico técnico</span>
              <textarea [(ngModel)]="form.diagnosticos" placeholder="Resultado da análise técnica" class="inp inp-area" rows="2"></textarea>
            </label>
            <div class="form-grid form-grid-3">
              <label class="field">
                <span class="field-label">Mão de obra</span>
                <input [(ngModel)]="form.valorServico" type="number" placeholder="R$ 0,00" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Peças</span>
                <input [(ngModel)]="form.valorPecas" type="number" placeholder="R$ 0,00" class="inp"/>
              </label>
              <label class="field">
                <span class="field-label">Total</span>
                <input [value]="(form.valorServico ?? 0) + (form.valorPecas ?? 0) || ''" type="text" placeholder="R$ 0,00" class="inp" readonly/>
              </label>
            </div>
            <label class="field field-area">
              <span class="field-label">Observações</span>
              <textarea [(ngModel)]="form.observacoes" placeholder="Informações adicionais" class="inp inp-area" rows="2"></textarea>
            </label>
              <div class="form-actions">
                <button class="btn-primary" [disabled]="saving" (click)="salvar()">
                  @if (saving) { Salvando... } @else { Salvar }
                </button>
                <button class="btn-sec" (click)="cancelarForm()">Cancelar</button>
                @if (editId && form.historico && form.historico.length > 0) {
                  <button class="btn-sec" (click)="showTimeline = !showTimeline">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    Histórico
                  </button>
                  <button class="btn-sec" (click)="imprimirOS()">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                    Imprimir
                  </button>
                }
              </div>
              @if (showTimeline && form.historico) {
                <div class="timeline">
                  <div class="timeline-title">Linha do Tempo</div>
                  @for (h of form.historico; track $index) {
                    <div class="timeline-item">
                      <div class="timeline-dot" [class]="'td-' + statusClass(h.status)"></div>
                      <div class="timeline-content">
                        <span class="timeline-status">{{ h.status }}</span>
                        <span class="timeline-data">{{ h.data }}</span>
                        <span class="timeline-resp">{{ h.responsavel }}</span>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
      </main>

      <!-- Abas de Gestão -->
      <div class="crud-section">
        <div class="crud-tabs">
          <button class="crud-tab" [class.active]="crudAba === 'clientes'" (click)="crudAba = 'clientes'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            Clientes
          </button>
          <button class="crud-tab" [class.active]="crudAba === 'equipamentos'" (click)="crudAba = 'equipamentos'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
            Equipamentos
          </button>
          <button class="crud-tab" [class.active]="crudAba === 'estoque'" (click)="crudAba = 'estoque'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
            Estoque
          </button>
          <button class="crud-tab" [class.active]="crudAba === 'funcionarios'" (click)="crudAba = 'funcionarios'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Funcionários
          </button>
          <button class="crud-tab" [class.active]="crudAba === 'chamados'" (click)="crudAba = 'chamados'">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            Chamados
          </button>
        </div>
        <div class="crud-content">
          @if (crudAba === 'clientes') { <app-clientes-crud/> }
          @if (crudAba === 'equipamentos') { <app-equipamentos-crud/> }
          @if (crudAba === 'estoque') { <app-estoque-crud/> }
          @if (crudAba === 'funcionarios') { <app-funcionarios-crud/> }
          @if (crudAba === 'chamados') { <app-chamados-crud/> }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { min-height: 100vh; background: var(--color-gray-50); }

    .dash-header {
      position: sticky; top: 0; z-index: var(--z-sticky);
      background: var(--color-white);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--color-surface-border);
      box-shadow: var(--shadow-sm);
    }
    .dash-header-inner {
      max-width: 1280px; margin: 0 auto; padding: 0 var(--space-6);
      height: 72px; display: flex; align-items: center; justify-content: space-between;
    }
    .dash-logo { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); text-decoration: none; display: flex; align-items: center; gap: var(--space-2); }
    .dash-logo .accent { color: var(--color-primary); }
    .dash-header-right { display: flex; align-items: center; gap: var(--space-3); }
    .dash-badge {
      font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); padding: var(--space-2) var(--space-4);
      background: var(--color-primary-light); color: var(--color-primary);
      border-radius: var(--radius-md); letter-spacing: 0.02em;
    }
    .dash-user { display: flex; align-items: center; gap: var(--space-3); }
    .dash-user-name { font-size: var(--font-size-sm); color: var(--color-text-secondary); font-weight: var(--font-weight-medium); }
    .dash-logout {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-tertiary); cursor: pointer;
      transition: all var(--transition-fast);
    }
    .dash-logout:hover { background: var(--color-error-light); color: var(--color-error); border-color: var(--color-error-light); }

    .dash-stats {
      background: var(--color-surface); border-bottom: 1px solid var(--color-surface-border);
      position: sticky; top: 72px; z-index: var(--z-fixed);
    }
    .dash-stats-inner {
      max-width: 1280px; margin: 0 auto; padding: var(--space-4) var(--space-6);
      display: grid; grid-template-columns: repeat(6, 1fr); gap: var(--space-4);
    }
    .stat-card {
      display: flex; align-items: center; gap: var(--space-3);
      padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg);
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      cursor: pointer; transition: all var(--transition-base);
    }
    .stat-card:hover { border-color: var(--color-primary); transform: translateY(-1px); box-shadow: var(--shadow-md); }
    .stat-card-icon {
      width: 40px; height: 40px; border-radius: var(--radius-md);
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .stat-icon-all { background: var(--color-primary-light); color: var(--color-primary); }
    .stat-icon-fila { background: var(--color-primary-light); color: var(--color-primary); }
    .stat-icon-analise { background: rgba(255, 159, 10, 0.1); color: var(--color-warning); }
    .stat-icon-aprovado { background: var(--color-primary-light); color: var(--color-primary); }
    .stat-icon-pronto { background: rgba(52, 199, 89, 0.1); color: var(--color-success); }
    .stat-icon-entregue { background: var(--color-gray-200); color: var(--color-gray-700); }
    .stat-card-info { display: flex; flex-direction: column; }
    .stat-card-num { font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); line-height: 1.2; }
    .stat-card-label { font-size: var(--font-size-xs); color: var(--color-text-tertiary); font-weight: var(--font-weight-medium); text-transform: uppercase; letter-spacing: 0.05em; }
    @media (max-width: 860px) { .dash-stats-inner { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 500px) { .dash-stats-inner { grid-template-columns: repeat(2, 1fr); } }

    .dash-analytics {
      max-width: 1280px; margin: 0 auto; padding: var(--space-6) var(--space-6) 0;
    }
    .dash-analytics-grid {
      display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4);
    }
    @media (max-width: 860px) { .dash-analytics-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 500px) { .dash-analytics-grid { grid-template-columns: 1fr; } }
    .analytics-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); padding: var(--space-4);
      box-shadow: var(--card-shadow);
    }
    .analytics-card-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: var(--space-3);
    }
    .analytics-label { font-size: var(--font-size-xs); color: var(--color-text-tertiary); font-weight: var(--font-weight-semibold); text-transform: uppercase; letter-spacing: 0.05em; }
    .analytics-value { font-size: var(--font-size-2xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); display: block; }
    .analytics-sub { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .btn-sm-icon {
      display: inline-flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; padding: 0;
    }

    .toast { position: fixed; top: var(--space-6); right: var(--space-6); z-index: var(--z-toast); display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4) var(--space-6); border-radius: var(--radius-lg); font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); box-shadow: var(--shadow-xl); animation: slide-up var(--transition-base) ease-out; }
    .toast-success { background-color: var(--color-success); color: #fff; }
    .toast-error { background-color: var(--color-error); color: #fff; }

    .dash-main { max-width: 1280px; margin: 0 auto; padding: var(--space-6) var(--space-6); }

    .dash-heading {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: var(--space-6); gap: var(--space-3); flex-wrap: wrap;
    }
    .dash-heading h2 { font-size: var(--font-size-2xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); }
    .dash-heading-actions { display: flex; gap: var(--space-3); align-items: center; flex-wrap: wrap; }
    .scope-buttons { display: flex; gap: var(--space-2); flex-wrap: wrap; }
    .scope-btn {
      padding: var(--space-2) var(--space-4); font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);
      background: var(--color-gray-100); color: var(--color-text-tertiary);
      border: 1px solid var(--color-gray-300); border-radius: var(--radius-full);
      cursor: pointer; transition: all var(--transition-fast); white-space: nowrap;
    }
    .scope-btn:hover { color: var(--color-text-primary); border-color: var(--color-gray-400); }
    .scope-btn.active { background: var(--color-primary); color: #fff; border-color: var(--color-primary); }
    .date-filtro { display: flex; gap: var(--space-2); align-items: center; }
    .date-sep { color: var(--color-text-tertiary); font-weight: var(--font-weight-semibold); }
    .inp-date { width: 80px; text-align: center; }
    .inp-sm { max-width: 200px; }

    .form-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6);
      border-left: 3px solid var(--color-primary);
      box-shadow: var(--card-shadow);
    }
    .form-card h3 { font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); margin-bottom: var(--space-4); color: var(--color-text-primary); }
    .form-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: var(--space-3); margin-bottom: var(--space-4);
    }
    .form-grid-3 { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
    .field { display: flex; flex-direction: column; gap: var(--space-2); }
    .field-area { margin-top: var(--space-3); }
    .field-label { font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.05em; }
    .form-actions { display: flex; gap: var(--space-3); margin-top: var(--space-4); }

    .cell-defeito { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .view-toggle { display: flex; gap: var(--space-2); background: var(--color-gray-100); border-radius: var(--radius-md); padding: var(--space-1); }
    .view-btn {
      display: flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; border-radius: var(--radius-sm); border: none;
      background: transparent; color: var(--color-text-tertiary); cursor: pointer; transition: all var(--transition-fast);
    }
    .view-btn:hover { color: var(--color-text-primary); background: var(--color-gray-200); }
    .view-btn.active { background: var(--color-primary); color: #fff; }

    .kanban-board {
      display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--space-3);
      margin-bottom: var(--space-6); min-height: 300px;
    }
    .table-wrapper { margin-bottom: var(--space-6); }
    @media (max-width: 1100px) { .kanban-board { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 700px) { .kanban-board { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 450px) { .kanban-board { grid-template-columns: 1fr; } }
    .kanban-col {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); display: flex; flex-direction: column;
      max-height: 600px; box-shadow: var(--card-shadow);
    }
    .kanban-col-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: var(--space-3); border-bottom: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg) var(--radius-lg) 0 0; font-size: var(--font-size-xs); font-weight: var(--font-weight-bold);
      text-transform: uppercase; letter-spacing: 0.05em;
    }
    .kh-fila { background: var(--color-primary-light); color: var(--color-primary); }
    .kh-analise { background: rgba(255, 159, 10, 0.1); color: var(--color-warning); }
    .kh-aprovado { background: var(--color-primary-light); color: var(--color-primary); }
    .kh-pronto { background: rgba(52, 199, 89, 0.1); color: var(--color-success); }
    .kh-entregue { background: var(--color-gray-200); color: var(--color-gray-700); }
    .kanban-col-title { font-size: var(--font-size-xs); }
    .kanban-col-count {
      font-size: var(--font-size-xs); width: 24px; height: 24px; display: flex;
      align-items: center; justify-content: center; border-radius: var(--radius-sm);
      background: rgba(0,0,0,0.05);
    }
    .kanban-col-body {
      flex: 1; overflow-y: auto; padding: var(--space-2);
      display: flex; flex-direction: column; gap: var(--space-2);
    }
    .kanban-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-md); padding: var(--space-3); cursor: pointer;
      transition: all var(--transition-base); display: flex; flex-direction: column; gap: var(--space-2);
      border-left: 3px solid transparent;
    }
    .kanban-card:hover { border-color: var(--color-primary); transform: translateY(-1px); box-shadow: var(--shadow-md); }
    .kc-prio-urgente { border-left-color: var(--color-error); }
    .kc-prio-alta { border-left-color: var(--color-warning); }
    .kc-prio-normal { border-left-color: var(--color-primary); }
    .kc-prio-baixa { border-left-color: var(--color-gray-400); }
    .kc-top { display: flex; align-items: center; justify-content: space-between; }
    .kc-id { font-weight: var(--font-weight-bold); font-size: var(--font-size-xs); color: var(--color-text-primary); }
    .kc-aparelho { font-size: var(--font-size-sm); font-weight: var(--font-weight-medium); color: var(--color-text-primary); }
    .kc-cliente { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .kc-prazo { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .kc-footer { display: flex; justify-content: space-between; align-items: center; margin-top: var(--space-1); font-size: var(--font-size-xs); }
    .kc-tecnico { color: var(--color-text-tertiary); }
    .kc-valor { font-weight: var(--font-weight-bold); color: var(--color-primary); }
    .kc-garantia { font-size: var(--font-size-xs); font-weight: var(--font-weight-medium); }
    .kc-garantia.garantia-ok { color: var(--color-success); }
    .kc-garantia.garantia-exp { color: var(--color-error); }
    .garantia-badge {
      display: inline-block; padding: 0.125rem 0.5rem; border-radius: var(--radius-sm);
      font-size: var(--font-size-xs); font-weight: var(--font-weight-medium); white-space: nowrap;
    }
    .garantia-badge.garantia-ok { background: var(--color-success-light); color: var(--color-success); }
    .garantia-badge.garantia-exp { background: var(--color-error-light); color: var(--color-error); }
    .kanban-empty { text-align: center; padding: var(--space-6); color: var(--color-text-tertiary); font-size: var(--font-size-xs); }

    .timeline {
      margin-top: var(--space-5); padding-top: var(--space-4); border-top: 1px solid var(--color-surface-border);
    }
    .timeline-title { font-size: var(--font-size-xs); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-3); text-transform: uppercase; letter-spacing: 0.05em; }
    .timeline-item {
      display: flex; gap: var(--space-3); padding-bottom: var(--space-4);
      position: relative;
    }
    .timeline-item:not(:last-child)::after {
      content: ''; position: absolute; left: 6px; top: 18px; bottom: 0;
      width: 2px; background: var(--color-gray-200);
    }
    .timeline-dot {
      width: 14px; height: 14px; border-radius: var(--radius-full); flex-shrink: 0; margin-top: var(--space-1);
    }
    .td-na-fila { background: var(--color-primary); }
    .td-em-análise { background: var(--color-warning); }
    .td-orçamento-aprovado { background: var(--color-secondary); }
    .td-pronto { background: var(--color-success); }
    .td-entregue { background: var(--color-gray-500); }
    .timeline-content { display: flex; flex-direction: column; gap: 2px; }
    .timeline-status { font-size: var(--font-size-xs); font-weight: var(--font-weight-medium); color: var(--color-text-primary); }
    .timeline-data { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .timeline-resp { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }

    .crud-section {
      max-width: 1280px; margin: 0 auto; padding: 0 var(--space-6) var(--space-10);
    }
    .crud-tabs {
      display: flex; gap: 0; margin-bottom: var(--space-6);
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); padding: var(--space-1); overflow-x: auto;
      box-shadow: var(--card-shadow);
    }
    .crud-tab {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: var(--space-2);
      padding: var(--space-3) var(--space-4); background: transparent; color: var(--color-text-tertiary);
      border: none; cursor: pointer; font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);
      border-radius: var(--radius-md); transition: all var(--transition-fast); white-space: nowrap;
    }
    .crud-tab:hover { color: var(--color-text-primary); background: var(--color-gray-100); }
    .crud-tab.active { color: #fff; background: var(--color-primary); }
    .crud-tab svg { flex-shrink: 0; }
    .crud-content {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6);
      box-shadow: var(--card-shadow);
    }

    .inp-error { border-color: var(--color-error); }
    .inp-error:focus { box-shadow: 0 0 0 3px rgba(255, 59, 48, 0.1); }
    .field-required { color: var(--color-error); margin-left: var(--space-1); }
    .field-error { display: block; color: var(--color-error); font-size: var(--font-size-xs); margin-top: var(--space-1); }
  `]
})
export class AreaTecnicoComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  constructor(
    private ordensService: OrdensService,
    private clientesService: ClientesService,
    private funcionariosService: FuncionariosService,
    private equipamentosService: EquipamentosService,
    private router: Router,
    public auth: AuthService,
    private cdr: ChangeDetectorRef,
    private el: ElementRef
  ) {}

  funcionarios: Funcionario[] = [];
  clientes: Cliente[] = [];
  equipamentos: Equipamento[] = [];
  ordens: OrdemServico[] = [];
  ordensFiltradas: OrdemServico[] = [];
  filtroCampo = 'all';
  filtroValor = '';
  filtroDia = '';
  filtroMes = '';
  filtroAno = '';

  private diasNoMes(mes: number, ano: number): number {
    if (mes < 1 || mes > 12 || !ano) return 31;
    return new Date(ano, mes, 0).getDate();
  }

  onInputAno(e: Event) {
    const el = e.target as HTMLInputElement;
    this.filtroAno = el.value.replace(/\D/g, '');
    el.value = this.filtroAno;
    this.onMesAnoChange();
  }

  onInputMes(e: Event) {
    const el = e.target as HTMLInputElement;
    this.filtroMes = el.value.replace(/\D/g, '');
    el.value = this.filtroMes;
    this.onMesAnoChange();
  }

  onInputDia(e: Event) {
    const el = e.target as HTMLInputElement;
    this.filtroDia = el.value.replace(/\D/g, '');
    el.value = this.filtroDia;
    const m = parseInt(this.filtroMes, 10);
    const a = parseInt(this.filtroAno, 10);
    const max = this.diasNoMes(m, a);
    const d = parseInt(this.filtroDia, 10);
    if (d < 1) this.filtroDia = '1';
    else if (d > max) this.filtroDia = String(max);
    this.consultar();
  }

  private onMesAnoChange() {
    const m = parseInt(this.filtroMes, 10);
    const a = parseInt(this.filtroAno, 10);
    const max = this.diasNoMes(m, a);
    const d = parseInt(this.filtroDia, 10);
    if (d > max) this.filtroDia = String(max);
    this.consultar();
  }

  tecnicoSearch = '';
  clienteSearch = '';
  equipamentoSearch = '';

  fmtTecnico(f: Funcionario) { return `${f.nome} (${f.cargo})`; }
  fmtCliente(c: Cliente) { return c.nome; }
  fmtEquipamento(e: Equipamento) { return `${e.marca} ${e.modelo} - ${e.clienteNome}`; }

  onTecnicoInput() {
    const match = this.funcionarios.find(f => this.fmtTecnico(f) === this.tecnicoSearch);
    this.form.tecnicoId = match ? match.id : undefined;
  }
  onClienteInput() {
    const match = this.clientes.find(c => this.fmtCliente(c) === this.clienteSearch);
    this.form.clienteId = match ? match.id : undefined;
  }
  onEquipamentoInput() {
    const match = this.equipamentos.find(e => this.fmtEquipamento(e) === this.equipamentoSearch);
    this.form.equipamentoId = match ? match.id : undefined;
  }

  showNewForm = false;
  showEditForm = false;
  editId: number | null = null;
  form: Partial<OrdemServico> = {};
  formErrors: Record<string, string> = {};
  saving = false;
  loading = false;

  viewMode: 'table' | 'kanban' = 'table';
  showTimeline = false;
  crudAba: 'clientes' | 'equipamentos' | 'estoque' | 'funcionarios' | 'chamados' = 'clientes';

  toast = { show: false, message: '', tipo: 'success' as 'success' | 'error' };
  confirm = { show: false, title: '', text: '', loading: false, item: null as OrdemServico | null };

  stats = { total: 0, fila: 0, analise: 0, aprovado: 0, pronto: 0, entregue: 0 };
  analytics = { faturamentoTotal: 0, ticketMedio: 0, taxaAprovacao: 0, ordensFechadas: 0, emGarantia: 0 };

  get colunasKanban() {
    const colunas = [
      { key: 'Na Fila', label: 'Na Fila', cls: 'fila', itens: this.ordensFiltradas.filter(o => o.status === 'Na Fila') },
      { key: 'Em Análise', label: 'Em Análise', cls: 'analise', itens: this.ordensFiltradas.filter(o => o.status === 'Em Análise') },
      { key: 'Orçamento Aprovado', label: 'Orç. Aprovado', cls: 'aprovado', itens: this.ordensFiltradas.filter(o => o.status === 'Orçamento Aprovado') },
      { key: 'Pronto', label: 'Pronto', cls: 'pronto', itens: this.ordensFiltradas.filter(o => o.status === 'Pronto') },
      { key: 'Entregue', label: 'Entregue', cls: 'entregue', itens: this.ordensFiltradas.filter(o => o.status === 'Entregue') }
    ];
    return colunas;
  }

  ngOnInit() {
    this.carregarDados();
  }

  private mostrarToast(message: string, tipo: 'success' | 'error' = 'success') {
    this.toast = { show: true, message, tipo };
    setTimeout(() => this.toast.show = false, 3500);
  }

  carregarDados() {
    this.loading = true;
    forkJoin({
      funcionarios: this.funcionariosService.listar(),
      clientes: this.clientesService.listar(),
      equipamentos: this.equipamentosService.listar(),
      ordens: this.ordensService.listar()
    }).pipe(takeUntil(this.destroy$)).subscribe({
      next: (r) => {
        this.funcionarios = r.funcionarios.data || [];
        this.clientes = r.clientes.data || [];
        this.equipamentos = r.equipamentos.data || [];
        this.ordens = r.ordens.data || [];
        this.consultar();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; this.mostrarToast('Erro ao carregar dados.', 'error'); this.cdr.detectChanges(); }
    });
  }

  private n(v: string): string {
    return v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  consultar() {
    let base = [...this.ordens];
    if (this.filtroCampo !== 'all') {
      if (this.filtroCampo === 'dataEntrada') {
        const diaRaw = this.filtroDia;
        const mesRaw = this.filtroMes;
        const anoRaw = this.filtroAno;
        if (diaRaw || mesRaw || anoRaw) {
          base = base.filter(o => {
            const dt = String(o.dataEntrada ?? '');
            if (anoRaw && dt.slice(0, anoRaw.length) !== anoRaw) return false;
            if (mesRaw) {
              const mPrefix = dt.slice(5, 5 + mesRaw.length);
              if (mPrefix !== mesRaw && dt.slice(5, 7) !== mesRaw.padStart(2, '0')) return false;
            }
            if (diaRaw) {
              const dPrefix = dt.slice(8, 8 + diaRaw.length);
              if (dPrefix !== diaRaw && dt.slice(8, 10) !== diaRaw.padStart(2, '0')) return false;
            }
            return true;
          });
        }
      } else if (this.filtroValor) {
        const val = this.n(this.filtroValor);
        base = base.filter(o => {
          const campo = String(o[this.filtroCampo as keyof OrdemServico] ?? '');
          return this.n(campo).includes(val);
        });
      }
    }

    this.ordensFiltradas = base;

    this.stats.total = this.ordens.length;
    this.stats.fila = this.ordens.filter(o => o.status === 'Na Fila').length;
    this.stats.analise = this.ordens.filter(o => o.status === 'Em Análise').length;
    this.stats.aprovado = this.ordens.filter(o => o.status === 'Orçamento Aprovado').length;
    this.stats.pronto = this.ordens.filter(o => o.status === 'Pronto').length;
    this.stats.entregue = this.ordens.filter(o => o.status === 'Entregue').length;

    this.calcularAnalytics();
  }

  private calcularAnalytics() {
    const fechadas = this.ordens.filter(o => o.status === 'Pronto' || o.status === 'Entregue');
    const aprovadas = this.ordens.filter(o => o.status === 'Orçamento Aprovado' || o.status === 'Pronto' || o.status === 'Entregue');
    const totalOrcamentos = this.ordens.filter(o => o.status !== 'Na Fila').length;

    this.analytics.ordensFechadas = fechadas.length;
    this.analytics.faturamentoTotal = fechadas.reduce((s, o) => s + (o.valorTotal ?? 0), 0);
    this.analytics.ticketMedio = fechadas.length ? this.analytics.faturamentoTotal / fechadas.length : 0;
    this.analytics.taxaAprovacao = totalOrcamentos ? Math.round((aprovadas.length / totalOrcamentos) * 100) : 0;
    this.analytics.emGarantia = this.ordens.filter(o => o.garantiaFim && new Date(o.garantiaFim) > new Date()).length;
  }

  hasErrors(): boolean {
    return Object.keys(this.formErrors).length > 0;
  }

  toggleForm() {
    this.showNewForm = !this.showNewForm;
    this.showEditForm = false;
    if (this.showNewForm) {
      this.editId = null;
      this.form = { prioridade: 'Normal', status: 'Na Fila' };
      this.showTimeline = false;
      this.formErrors = {};
      this.tecnicoSearch = '';
      this.clienteSearch = '';
      this.equipamentoSearch = '';
      this.scrollToForm();
    }
  }

  private scrollToForm() {
    setTimeout(() => {
      const el = this.el.nativeElement.querySelector('.form-card');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (el.querySelector('input, select, textarea') as HTMLElement)?.focus();
      }
    }, 100);
  }

  cancelarForm() {
    this.showNewForm = false;
    this.showEditForm = false;
    this.editId = null;
    this.form = { prioridade: 'Normal', status: 'Na Fila' };
    this.formErrors = {};
    this.showTimeline = false;
    this.tecnicoSearch = '';
    this.clienteSearch = '';
    this.equipamentoSearch = '';
  }

  salvar() {
    this.formErrors = {};
    if (!this.form.tecnicoId) { this.formErrors['tecnicoId'] = 'Selecione um técnico.'; }
    if (!this.form.clienteId) { this.formErrors['clienteId'] = 'Selecione um cliente.'; }
    if (Object.keys(this.formErrors).length) { this.saving = false; return; }
    this.saving = true;
    const tecnico = this.funcionarios.find(f => f.id === this.form.tecnicoId);
    const cliente = this.clientes.find(c => c.id === this.form.clienteId);
    const equip = this.equipamentos.find(e => e.id === this.form.equipamentoId);
    const user = this.auth.getUser();
    const novoStatus = (this.form.status as OrdemServico['status']) ?? 'Na Fila';
    const editando = !!this.editId;

    let historico = this.form.historico ? [...this.form.historico] : [];
    if (!editando) {
      historico.push({ status: novoStatus, data: new Date().toISOString().replace('T', ' ').slice(0, 16), responsavel: user?.nome ?? 'Sistema' });
    } else if (this.form.historico && this.form.historico[this.form.historico.length - 1]?.status !== novoStatus) {
      historico.push({ status: novoStatus, data: new Date().toISOString().replace('T', ' ').slice(0, 16), responsavel: user?.nome ?? 'Sistema' });
    }

    const payload: any = {
      tecnicoId: this.form.tecnicoId ?? 0,
      tecnicoNome: tecnico?.nome ?? '',
      clienteId: this.form.clienteId ?? 0,
      clienteNome: cliente?.nome ?? '',
      equipamentoId: this.form.equipamentoId ?? 0,
      equipamentoNome: equip ? `${equip.marca} ${equip.modelo}` : undefined,
      aparelho: this.form.aparelho ?? '',
      tipoAparelho: this.form.tipoAparelho ?? '',
      defeito: this.form.defeito ?? '',
      status: novoStatus,
      prioridade: (this.form.prioridade as OrdemServico['prioridade']) ?? 'Normal',
      dataEntrada: editando ? (this.form.dataEntrada ?? new Date().toISOString().split('T')[0]) : new Date().toISOString().split('T')[0],
      tempoEstimado: this.form.tempoEstimado ? Number(this.form.tempoEstimado) : undefined,
      garantiaDias: this.form.garantiaDias ? Number(this.form.garantiaDias) : undefined,
      garantiaFim: this.form.garantiaDias ? new Date(Date.now() + Number(this.form.garantiaDias) * 86400000).toISOString().split('T')[0] : undefined,
      valorServico: this.form.valorServico ? Number(this.form.valorServico) : undefined,
      valorPecas: this.form.valorPecas ? Number(this.form.valorPecas) : 0,
      valorTotal: ((this.form.valorServico ? Number(this.form.valorServico) : 0) + (this.form.valorPecas ? Number(this.form.valorPecas) : 0)),
      diagnosticos: this.form.diagnosticos,
      observacoes: this.form.observacoes,
      historico
    };

    const op = editando
      ? this.ordensService.editar(this.editId!, { ...payload })
      : this.ordensService.incluir(payload as CreateOrdemRequest);

    op.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.saving = false;
        this.cancelarForm();
        this.mostrarToast(this.editId ? 'Ordem atualizada com sucesso.' : 'Ordem criada com sucesso.');
        this.carregarDados();
      },
      error: () => { this.mostrarToast('Erro ao salvar ordem.', 'error'); this.saving = false; }
    });
  }

  editar(o: OrdemServico) {
    this.editId = o.id ?? null;
    this.form = { ...o };
    this.showNewForm = false;
    this.showEditForm = true;
    this.formErrors = {};
    const t = this.funcionarios.find(f => f.id === o.tecnicoId);
    this.tecnicoSearch = t ? this.fmtTecnico(t) : '';
    const c = this.clientes.find(cl => cl.id === o.clienteId);
    this.clienteSearch = c ? this.fmtCliente(c) : '';
    const eq = this.equipamentos.find(e => e.id === o.equipamentoId);
    this.equipamentoSearch = eq ? this.fmtEquipamento(eq) : '';
    this.scrollToForm();
  }

  statusClass(s: string): string {
    return 'status-' + s.toLowerCase().replace(/\s+/g, '-');
  }

  garantiaAtiva(o: OrdemServico): boolean {
    return !!o.garantiaFim && new Date(o.garantiaFim) > new Date();
  }

  dragItem: OrdemServico | null = null;

  onDragStart(e: DragEvent, o: OrdemServico) {
    this.dragItem = o;
    e.dataTransfer?.setData('text/plain', String(o.id));
    if (e.target instanceof HTMLElement) {
      e.target.style.opacity = '0.5';
    }
  }

  onDragOver(e: DragEvent) {
    e.preventDefault();
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.background = 'rgba(6,182,212,.05)';
    }
  }

  onDragEnd(e: DragEvent) {
    if (e.target instanceof HTMLElement) {
      e.target.style.opacity = '';
    }
  }

  onDrop(e: DragEvent, novoStatus: string) {
    e.preventDefault();
    if (e.currentTarget instanceof HTMLElement) {
      e.currentTarget.style.background = '';
    }
    const o = this.dragItem;
    this.dragItem = null;
    if (!o || o.status === novoStatus || !o.id) return;

    const user = this.auth.getUser();
    const historico = o.historico ? [...o.historico] : [];
    historico.push({ status: novoStatus, data: new Date().toISOString().replace('T', ' ').slice(0, 16), responsavel: user?.nome ?? 'Sistema' });

    this.ordensService.editar(o.id!, { ...o, status: novoStatus as string }).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.mostrarToast(`Ordem #${o.id} movida para "${novoStatus}"`);
        this.carregarDados();
      },
      error: () => this.mostrarToast('Erro ao mover ordem.', 'error')
    });
  }

  excluir(o: OrdemServico) {
    this.confirm = {
      show: true,
      title: 'Excluir Ordem',
      text: `Tem certeza que deseja excluir a ordem #${o.id} de ${o.clienteNome}?`,
      loading: false,
      item: o
    };
  }

  confirmFechar() {
    this.confirm.show = false;
    this.confirm.loading = false;
    this.confirm.item = null;
  }

  confirmConfirmar() {
    const item = this.confirm.item;
    if (!item?.id) return;
    this.confirm.loading = true;
    this.ordensService.excluir(item.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.confirmFechar();
        this.mostrarToast('Ordem excluída com sucesso.');
        this.carregarDados();
      },
      error: () => {
        this.confirm.loading = false;
        this.confirm.show = false;
        this.mostrarToast('Erro ao excluir ordem.', 'error');
      }
    });
  }

  private escapar(s: unknown): string {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  imprimirOS() {
    const id = this.editId;
    const o = this.ordens.find(x => x.id === id);
    if (!o) return;
    const w = window.open('', '_blank');
    if (!w) return;
    const e = (v: unknown) => this.escapar(v);
    w.document.write([
      '<html><head><title>OS #', e(o.id), ' - Prime Assistência</title>',
      '<style>',
      'body { font-family: \'Courier New\', monospace; font-size: 12px; padding: 20px; color: #000; background: #fff; }',
      'h1 { font-size: 18px; text-align: center; margin-bottom: 4px; }',
      'h2 { font-size: 13px; text-align: center; color: #555; margin-bottom: 20px; font-weight: normal; }',
      'table { width: 100%; border-collapse: collapse; margin: 12px 0; }',
      'th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: left; font-size: 11px; }',
      'th { background: #f0f0f0; font-weight: 700; }',
      '.total { font-size: 14px; font-weight: 700; text-align: right; margin-top: 8px; }',
      '.footer { text-align: center; margin-top: 24px; font-size: 10px; color: #888; border-top: 1px dashed #ccc; padding-top: 12px; }',
      '</style></head><body>',
      '<h1>Prime Assistência</h1>',
      '<h2>Ordem de Serviço #', e(o.id), '</h2>',
      '<table><tr><th>Cliente</th><td>', e(o.clienteNome), '</td></tr>',
      '<tr><th>Aparelho</th><td>', e(o.aparelho), '</td></tr>',
      '<tr><th>Tipo</th><td>', e(o.tipoAparelho), '</td></tr>',
      '<tr><th>Defeito</th><td>', e(o.defeito), '</td></tr>',
      '<tr><th>Diagnóstico</th><td>', e(o.diagnosticos || '—'), '</td></tr>',
      '<tr><th>Status</th><td>', e(o.status), '</td></tr>',
      '<tr><th>Prioridade</th><td>', e(o.prioridade), '</td></tr>',
      '<tr><th>Técnico</th><td>', e(o.tecnicoNome), '</td></tr>',
      '<tr><th>Entrada</th><td>', e(o.dataEntrada), '</td></tr>',
      o.tempoEstimado ? '<tr><th>Prazo</th><td>' + e(o.tempoEstimado) + ' dias</td></tr>' : '',
      o.garantiaDias ? '<tr><th>Garantia</th><td>' + e(o.garantiaDias) + ' dias (até ' + e(o.garantiaFim) + ')</td></tr>' : '',
      o.valorServico ? '<tr><th>Mão de obra</th><td>R$ ' + e(o.valorServico.toFixed(2)) + '</td></tr>' : '',
      o.valorPecas ? '<tr><th>Peças</th><td>R$ ' + e(o.valorPecas.toFixed(2)) + '</td></tr>' : '',
      o.valorTotal ? '<tr><th>Total</th><td>R$ ' + e(o.valorTotal.toFixed(2)) + '</td></tr>' : '',
      '</table>',
      o.observacoes ? '<p><strong>Observações:</strong> ' + e(o.observacoes) + '</p>' : '',
      '<div class="footer">Documento gerado em ', e(new Date().toLocaleString('pt-BR')), ' - Prime Assistência</div>',
      '<script>window.print();window.close();<\/script>',
      '</body></html>'
    ].join(''));
    w.document.close();
  }

  private csvEscape(val: unknown): string {
    const s = String(val ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s;
  }

  exportarCSV() {
    const rows = this.ordensFiltradas.map(o => [
      this.csvEscape(o.id), this.csvEscape(o.clienteNome), this.csvEscape(o.aparelho),
      this.csvEscape(o.status), this.csvEscape(o.prioridade),
      this.csvEscape(o.tecnicoNome), this.csvEscape(o.dataEntrada), this.csvEscape(o.valorTotal?.toFixed(2) ?? '')
    ].join(','));
    const header = 'ID,Cliente,Aparelho,Status,Prioridade,Técnico,Entrada,Valor';
    const csv = [header, ...rows].join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ordens-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    this.mostrarToast('CSV exportado com sucesso.');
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
