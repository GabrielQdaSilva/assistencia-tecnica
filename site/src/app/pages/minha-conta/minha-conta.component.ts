import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, switchMap, takeUntil } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { OrdensService } from '../../core/services/ordens.service';
import { MensagensService } from '../../core/services/mensagens.service';
import { ChamadosService } from '../../core/services/chamados.service';
import { ChamadoMensagensService } from '../../core/services/chamado-mensagens.service';
import { EquipamentosService } from '../../core/services/equipamentos.service';
import { OrdemServico, Mensagem, Chamado, ChamadoMensagem, Equipamento, CreateChamadoRequest, CreateMensagemRequest } from '../../core/types/api';

@Component({
  selector: 'app-minha-conta',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="cliente-page">
      <header class="cliente-header">
        <div class="cliente-header-inner">
          <a class="cliente-logo" routerLink="/">Prime <span class="accent">Assistência</span></a>
          <div class="cliente-header-right">
            <span class="cliente-badge">Minha Conta</span>
            @if (auth.getUser(); as user) {
              <button class="cliente-logout" (click)="sair()" title="Sair">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              </button>
            }
          </div>
        </div>
      </header>

      <main class="cliente-main">
        <div class="cliente-welcome">
          <h1>Olá, {{ auth.getUser()?.nome }}!</h1>
          <p>Aqui você pode acompanhar seus pedidos, conversar com a equipe e abrir chamados.</p>
        </div>

        <!-- Abas -->
        <div class="cliente-tabs">
          <button class="cliente-tab" [class.active]="aba === 'pedidos'" (click)="aba='pedidos'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
            Meus Pedidos
          </button>
          <button class="cliente-tab" [class.active]="aba === 'chat'" (click)="aba='chat'; carregarChat()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Conversar
          </button>
          <button class="cliente-tab" [class.active]="aba === 'chamados'" (click)="aba='chamados'">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
            Chamados
          </button>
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

        <!-- Pedidos -->
        @if (aba === 'pedidos') {
          <div class="section-card">
            <h2>Meus Pedidos</h2>
            @if (pedidos.length === 0) {
              <p class="empty-state">Nenhum pedido encontrado.</p>
            } @else {
              <div class="pedidos-grid">
                @for (p of pedidos; track p.id) {
                  <div class="pedido-card" [class]="'pedido-' + statusClass(p.status)">
                    <div class="pedido-top">
                      <span class="pedido-id">#{{ p.id }}</span>
                      <span class="pedido-status" [class]="'status-' + statusClass(p.status)">{{ p.status }}</span>
                    </div>
                    <div class="pedido-body">
                      <div class="pedido-info">
                        <strong>{{ p.aparelho }}</strong>
                        <span>{{ p.tipoAparelho }}</span>
                      </div>
                      <p class="pedido-defeito">{{ p.defeito }}</p>
                      @if (p.diagnosticos) {
                        <div class="pedido-diagnostico">
                          <strong>Diagnóstico:</strong> {{ p.diagnosticos }}
                        </div>
                      }
                    </div>
                    <div class="pedido-footer">
                      <span class="pedido-data">Entrada: {{ p.dataEntrada }}</span>
                      @if (p.valorTotal) {
                        <span class="pedido-valor">R$ {{ p.valorTotal.toFixed(2) }}</span>
                      }
                      @if (p.tempoEstimado) {
                        <span class="pedido-prazo">Prazo: {{ p.tempoEstimado }} dias</span>
                      }
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        }

        <!-- Chat -->
        @if (aba === 'chat') {
          <div class="section-card">
            <h2>Conversar com a Equipe</h2>

            @if (pedidos.length === 0) {
              <p class="empty-state">Você não possui pedidos para conversar.</p>
            } @else {
              <div class="chat-select">
                <label>Pedido:</label>
                <select [(ngModel)]="chatOrdemId" (change)="carregarChat()" class="inp">
                  <option [ngValue]="0" disabled>Selecione um pedido</option>
                  @for (p of pedidos; track p.id) {
                    <option [ngValue]="p.id">#{{ p.id }} — {{ p.aparelho }}</option>
                  }
                </select>
              </div>

              @if (chatOrdemId) {
                <div class="chat-box">
                  <div class="chat-msgs" #chatBox>
                    @if (mensagens.length === 0) {
                      <p class="chat-empty">Nenhuma mensagem ainda. Envie sua dúvida!</p>
                    }
                    @for (m of mensagens; track m.id) {
                      <div class="chat-msg" [class.chat-cliente]="m.remetente === 'cliente'" [class.chat-tecnico]="m.remetente === 'tecnico'">
                        <div class="chat-msg-header">
                          <strong>{{ m.remetenteNome }}</strong>
                          <span class="chat-msg-time">{{ m.data | slice:0:16 }}</span>
                        </div>
                        <p>{{ m.texto }}</p>
                      </div>
                    }
                  </div>
                  <div class="chat-input">
                    <input [(ngModel)]="chatTexto" placeholder="Digite sua mensagem..." class="inp" (keyup.enter)="enviarMsg()"/>
                    <button class="btn-primary" [disabled]="!chatTexto.trim()" (click)="enviarMsg()">Enviar</button>
                  </div>
                </div>
              }
            }
          </div>
        }

        <!-- Chamados -->
        @if (aba === 'chamados') {
          <div class="section-card">
            <div class="chamados-header">
              <h2>Meus Chamados ({{ meusChamados.length }})</h2>
              <button class="btn-primary" (click)="showChamadoForm = !showChamadoForm">
                {{ showChamadoForm ? 'Cancelar' : '+ Novo Chamado' }}
              </button>
            </div>

            @if (showChamadoForm) {
              <div class="chamado-form">
                <select [(ngModel)]="chamadoForm.equipamentoId" class="inp">
                  <option [ngValue]="0">Sem equipamento (opcional)</option>
                  @for (e of meusEquipamentos; track e.id) {
                    <option [ngValue]="e.id">{{ e.marca }} {{ e.modelo }} ({{ e.serial || e.imei || '—' }})</option>
                  }
                </select>
                <textarea [(ngModel)]="chamadoForm.descricao" placeholder="Descreva o problema em detalhes..." class="inp inp-area" rows="3"></textarea>
                <div class="form-actions">
                  <button class="btn-primary" [disabled]="!chamadoForm.descricao.trim()" (click)="abrirChamado()">Abrir Chamado</button>
                </div>
              </div>
            }

            @if (meusChamados.length === 0) {
              <p class="empty-state">Nenhum chamado aberto.</p>
            } @else {
              <div class="chamados-lista">
                @for (ch of meusChamados; track ch.id) {
                  <div class="chamado-card" [class.chamado-card-ativo]="chamadoAberto?.id === ch.id" (click)="abrirConversa(ch)">
                    <div class="chamado-top">
                      <span class="chamado-id">#{{ ch.id }}</span>
                      <span class="chamado-status" [class]="chamadoStatusClass(ch.status)">{{ ch.status }}</span>
                    </div>
                    <p class="chamado-desc">{{ ch.descricao }}</p>
                    <div class="chamado-footer">
                      @if (ch.equipamentoNome) {
                        <span class="chamado-equip">{{ ch.equipamentoNome }}</span>
                      }
                      <span class="chamado-data">{{ ch.data }}</span>
                      @if (chamadoMsgCount(ch.id) > 0) {
                        <span class="chamado-msgs">{{ chamadoMsgCount(ch.id) }} resp{{ chamadoMsgCount(ch.id) !== 1 ? 'ostas' : 'osta' }}</span>
                      }
                    </div>
                  </div>

                  <!-- Conversa do chamado selecionado -->
                  @if (chamadoAberto?.id === ch.id) {
                    <div class="conversa-thread" (click)="$event.stopPropagation()">
                      @if (conversaMensagens.length === 0) {
                        <p class="conversa-empty">Ainda não há respostas. A equipe irá responder em breve.</p>
                      }
                      @for (m of conversaMensagens; track m.id) {
                        <div class="conv-msg" [class.conv-cliente]="m.remetente === 'cliente'" [class.conv-equipe]="m.remetente !== 'cliente'">
                          <div class="conv-msg-header">
                            <strong>{{ m.remetenteNome }}</strong>
                            <span class="conv-role">
                              @if (m.remetente !== 'cliente') { Equipe } @else { Você }
                            </span>
                            <span class="conv-time">{{ m.data | slice:0:16 }}</span>
                          </div>
                          <p class="conv-text">{{ m.texto }}</p>
                        </div>
                      }
                      @if (ch.status !== 'Fechado') {
                        <div class="conv-reply">
                          <textarea [(ngModel)]="convReplyTexto" class="inp inp-area" rows="2" placeholder="Digite sua resposta..." (keydown.enter)="onReplyKeydown($event)"></textarea>
                          <div class="conv-reply-bar">
                            <span class="conv-hint">Enter para enviar · Shift+Enter para nova linha</span>
                            <button class="btn-primary" [disabled]="!convReplyTexto.trim() || sendingReply" (click)="enviarResposta()">
                              @if (sendingReply) { Enviando... } @else { Responder }
                            </button>
                          </div>
                        </div>
                      } @else {
                        <p class="conv-fechado">Este chamado está fechado.</p>
                      }
                    </div>
                  }
                }
              </div>
            }
          </div>
        }
      </main>
    </div>
  `,
  styles: [`
    .cliente-page { min-height: 100vh; background: var(--color-gray-50); }

    .cliente-header {
      position: sticky; top: 0; z-index: var(--z-sticky);
      background: var(--color-white);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--color-surface-border);
      box-shadow: var(--shadow-sm);
    }
    .cliente-header-inner {
      max-width: 980px; margin: 0 auto; padding: 0 var(--space-6);
      height: 72px; display: flex; align-items: center; justify-content: space-between;
    }
    .cliente-logo { font-size: var(--font-size-lg); font-weight: var(--font-weight-bold); color: var(--color-text-primary); text-decoration: none; }
    .cliente-logo .accent { color: var(--color-primary); }
    .cliente-header-right { display: flex; align-items: center; gap: var(--space-3); }
    .cliente-badge {
      font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); padding: var(--space-2) var(--space-4);
      background: var(--color-primary-light); color: var(--color-primary);
      border-radius: var(--radius-md);
    }
    .cliente-logout {
      display: flex; align-items: center; justify-content: center;
      width: 40px; height: 40px; border-radius: var(--radius-md);
      background: var(--color-gray-100); border: 1px solid var(--color-gray-200);
      color: var(--color-text-tertiary); cursor: pointer; transition: all var(--transition-fast);
    }
    .cliente-logout:hover { background: var(--color-error-light); color: var(--color-error); border-color: var(--color-error-light); }

    .cliente-main { max-width: 980px; margin: 0 auto; padding: var(--space-6) var(--space-6); }
    .cliente-welcome { margin-bottom: var(--space-5); }
    .cliente-welcome h1 { font-size: var(--font-size-3xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-1); }
    .cliente-welcome p { color: var(--color-text-tertiary); font-size: var(--font-size-sm); }

    .cliente-tabs {
      display: flex; gap: 0; margin-bottom: var(--space-4);
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); padding: var(--space-1); box-shadow: var(--card-shadow);
    }
    .cliente-tab {
      flex: 1; display: flex; align-items: center; justify-content: center; gap: var(--space-2);
      padding: var(--space-3) var(--space-4); background: transparent; color: var(--color-text-tertiary);
      border: none; cursor: pointer; font-size: var(--font-size-sm); font-weight: var(--font-weight-medium);
      border-radius: var(--radius-md); transition: all var(--transition-fast);
    }
    .cliente-tab:hover { color: var(--color-text-primary); background: var(--color-gray-100); }
    .cliente-tab.active { color: #fff; background: var(--color-primary); }
    .cliente-tab svg { flex-shrink: 0; }

    .section-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-xl); padding: var(--space-6); box-shadow: var(--card-shadow);
    }
    .section-card h2 { font-size: var(--font-size-xl); font-weight: var(--font-weight-bold); color: var(--color-text-primary); margin-bottom: var(--space-4); }
    .empty-state { text-align: center; padding: var(--space-8); color: var(--color-text-tertiary); }

    .pedidos-grid { display: flex; flex-direction: column; gap: var(--space-3); }
    .pedido-card {
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); padding: var(--space-4); transition: all var(--transition-fast);
      box-shadow: var(--card-shadow);
    }
    .pedido-card:hover { border-color: var(--color-primary); }
    .pedido-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-3); }
    .pedido-id { font-weight: var(--font-weight-bold); color: var(--color-text-primary); font-size: var(--font-size-sm); }
    .pedido-status {
      display: inline-block; padding: var(--space-1) var(--space-3); border-radius: var(--radius-full);
      font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold);
    }
    .status-na-fila { background: var(--color-primary-light); color: var(--color-primary); }
    .status-em-análise { background: var(--color-warning-light); color: var(--color-warning); }
    .status-orçamento-aprovado { background: var(--color-primary-light); color: var(--color-primary); }
    .status-pronto { background: var(--color-success-light); color: var(--color-success); }
    .status-entregue { background: var(--color-gray-200); color: var(--color-gray-700); }
    .pedido-body { margin-bottom: var(--space-3); }
    .pedido-info { display: flex; align-items: baseline; gap: var(--space-2); margin-bottom: var(--space-1); }
    .pedido-info strong { font-size: var(--font-size-sm); color: var(--color-text-primary); }
    .pedido-info span { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .pedido-defeito { font-size: var(--font-size-xs); color: var(--color-text-tertiary); line-height: var(--line-height-relaxed); }
    .pedido-diagnostico {
      margin-top: var(--space-2); padding: var(--space-3);
      background: var(--color-primary-light); border-radius: var(--radius-md);
      font-size: var(--font-size-xs); color: var(--color-text-tertiary); line-height: var(--line-height-relaxed);
    }
    .pedido-diagnostico strong { color: var(--color-text-primary); }
    .pedido-footer { display: flex; gap: var(--space-4); font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .pedido-valor { font-weight: var(--font-weight-bold); color: var(--color-primary); }
    .pedido-prazo { color: var(--color-text-tertiary); }

    .chat-select { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-3); }
    .chat-select label { font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); font-size: var(--font-size-xs); white-space: nowrap; }
    .chat-box {
      border: 1px solid var(--color-surface-border); border-radius: var(--radius-lg); overflow: hidden;
      box-shadow: var(--card-shadow);
    }
    .chat-msgs {
      max-height: 360px; overflow-y: auto; padding: var(--space-4);
      display: flex; flex-direction: column; gap: var(--space-3);
    }
    .chat-empty { text-align: center; color: var(--color-text-tertiary); font-size: var(--font-size-xs); padding: var(--space-5); }
    .chat-msg {
      max-width: 80%; padding: var(--space-3); border-radius: var(--radius-md);
      font-size: var(--font-size-sm); line-height: var(--line-height-relaxed);
    }
    .chat-cliente {
      align-self: flex-end; background: var(--color-primary-light);
      border-bottom-right-radius: var(--radius-sm);
    }
    .chat-tecnico {
      align-self: flex-start; background: var(--color-gray-100);
      border: 1px solid var(--color-surface-border); border-bottom-left-radius: var(--radius-sm);
    }
    .chat-msg-header { display: flex; gap: var(--space-2); margin-bottom: var(--space-1); font-size: var(--font-size-xs); }
    .chat-msg-header strong { color: var(--color-text-primary); }
    .chat-msg-time { color: var(--color-text-tertiary); }
    .chat-msg p { color: var(--color-text-tertiary); margin: 0; }
    .chat-input {
      display: flex; gap: var(--space-2); padding: var(--space-3);
      border-top: 1px solid var(--color-surface-border); background: var(--color-gray-50);
    }

    .chamados-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-3); }
    .chamados-header h2 { margin-bottom: 0; }
    .chamado-form {
      display: flex; flex-direction: column; gap: var(--space-3);
      margin-bottom: var(--space-4); padding: var(--space-4);
      background: var(--color-white); border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-lg); box-shadow: var(--card-shadow);
    }
    .form-actions { display: flex; gap: var(--space-3); }
    .chamados-lista { display: flex; flex-direction: column; gap: var(--space-3); }
    .chamado-card {
      padding: var(--space-3) var(--space-4); background: var(--color-white);
      border: 1px solid var(--color-surface-border);
      border-radius: var(--radius-md); display: flex; flex-direction: column; gap: var(--space-2);
      box-shadow: var(--card-shadow);
    }
    .chamado-top { display: flex; align-items: center; justify-content: space-between; }
    .chamado-id { font-weight: var(--font-weight-bold); font-size: var(--font-size-sm); color: var(--color-text-primary); }
    .chamado-status {
      display: inline-block; padding: var(--space-1) var(--space-3); border-radius: var(--radius-md);
      font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold);
    }
    .ch-status-aberto { background: var(--color-primary-light); color: var(--color-primary); }
    .ch-status-em-andamento { background: var(--color-warning-light); color: var(--color-warning); }
    .ch-status-resolvido { background: var(--color-success-light); color: var(--color-success); }
    .ch-status-fechado { background: var(--color-gray-200); color: var(--color-gray-700); }
    .chamado-desc { font-size: var(--font-size-xs); color: var(--color-text-tertiary); line-height: var(--line-height-relaxed); }
    .chamado-equip { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .chamado-data { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .chamado-card { cursor: pointer; transition: all var(--transition-fast); }
    .chamado-card:hover { border-color: var(--color-primary); }
    .chamado-card-ativo { border-color: var(--color-primary); border-left: 3px solid var(--color-primary); }
    .chamado-footer { display: flex; gap: var(--space-4); align-items: center; flex-wrap: wrap; }
    .chamado-msgs { font-size: var(--font-size-xs); color: var(--color-primary); font-weight: var(--font-weight-semibold); margin-left: auto; }


    .conversa-thread {
      margin: -var(--space-1) 0 var(--space-1); padding: var(--space-4);
      background: var(--color-white); border: 1px solid var(--color-surface-border); border-top: none;
      border-radius: 0 0 var(--radius-md) var(--radius-md);
      display: flex; flex-direction: column; gap: var(--space-3);
      box-shadow: var(--card-shadow);
    }
    .conversa-empty { text-align: center; padding: var(--space-5); color: var(--color-text-tertiary); font-size: var(--font-size-xs); }
    .conv-msg { padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); border: 1px solid var(--color-surface-border); }
    .conv-cliente { background: var(--color-primary-light); margin-right: var(--space-6); }
    .conv-equipe { background: var(--color-gray-100); margin-left: var(--space-6); }
    .conv-msg-header { display: flex; gap: var(--space-2); align-items: center; margin-bottom: var(--space-1); flex-wrap: wrap; }
    .conv-msg-header strong { font-size: var(--font-size-xs); color: var(--color-text-primary); }
    .conv-role { font-size: var(--font-size-xs); color: var(--color-text-tertiary); font-weight: var(--font-weight-semibold); text-transform: uppercase; letter-spacing: 0.04em; }
    .conv-time { font-size: var(--font-size-xs); color: var(--color-text-tertiary); margin-left: auto; }
    .conv-text { font-size: var(--font-size-sm); color: var(--color-text-primary); line-height: var(--line-height-relaxed); margin: 0; white-space: pre-wrap; }
    .conv-reply { display: flex; flex-direction: column; gap: var(--space-2); margin-top: var(--space-1); }
    .conv-reply .inp-area { width: 100%; }
    .conv-reply-bar { display: flex; align-items: center; justify-content: space-between; }
    .conv-hint { font-size: var(--font-size-xs); color: var(--color-text-tertiary); }
    .conv-fechado { text-align: center; padding: var(--space-3); color: var(--color-text-tertiary); font-size: var(--font-size-xs); font-style: italic; }

  `]
})
export class MinhaContaComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  aba: 'pedidos' | 'chat' | 'chamados' = 'pedidos';

  pedidos: OrdemServico[] = [];
  meusChamados: Chamado[] = [];
  meusEquipamentos: Equipamento[] = [];

  chatOrdemId = 0;
  chatTexto = '';
  mensagens: Mensagem[] = [];

  showChamadoForm = false;
  chamadoForm = { equipamentoId: 0, descricao: '' };

  toast = { show: false, message: '', tipo: 'success' as 'success' | 'error' };

  chamadoAberto: Chamado | null = null;
  conversaMensagens: ChamadoMensagem[] = [];
  convReplyTexto = '';
  sendingReply = false;
  msgCountMap: Record<number, number> = {};

  constructor(
    public auth: AuthService,
    private ordensService: OrdensService,
    private mensagensService: MensagensService,
    private chamadosService: ChamadosService,
    private chamadoMsgService: ChamadoMensagensService,
    private equipamentosService: EquipamentosService,
    private router: Router
  ) {}

  ngOnInit() {
    const user = this.auth.getUser();
    if (!user) { this.router.navigate(['/login']); return; }
    this.carregarDados();
  }

  private mostrarToast(message: string, tipo: 'success' | 'error' = 'success') {
    this.toast = { show: true, message, tipo };
    setTimeout(() => this.toast.show = false, 3500);
  }

  private carregarDados() {
    const userId = this.auth.getUser()?.id;
    if (!userId) return;

    this.ordensService.listarPorCliente(userId).pipe(takeUntil(this.destroy$)).subscribe(d => this.pedidos = d as any);
    this.atualizarMsgCounts();
    this.chamadosService.listarPorCliente(userId).pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.meusChamados = (d as any).sort((a: any, b: any) => new Date(b.data).getTime() - new Date(a.data).getTime());
      this.atualizarMsgCounts();
    });
    this.equipamentosService.listarPorCliente(userId).pipe(takeUntil(this.destroy$)).subscribe(d => this.meusEquipamentos = d as any);
  }

  statusClass(s: string): string {
    return s.toLowerCase().replace(/\s+/g, '-');
  }

  chamadoStatusClass(s: string): string {
    return 'ch-status-' + s.toLowerCase().replace(/\s+/g, '-');
  }

  carregarChat() {
    if (!this.chatOrdemId) { this.mensagens = []; return; }
    this.mensagensService.listarPorOrdem(this.chatOrdemId).pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.mensagens = d;
      setTimeout(() => {
        const el = document.querySelector('.chat-msgs');
        if (el) el.scrollTop = el.scrollHeight;
      }, 50);
    });
  }

  enviarMsg() {
    const texto = this.chatTexto.trim();
    if (!texto || !this.chatOrdemId) return;
    const user = this.auth.getUser();
    if (!user) return;

    const msg: CreateMensagemRequest = {
      ordemId: this.chatOrdemId,
      remetente: 'cliente',
      remetenteNome: user.nome,
      texto,
    };

    this.mensagensService.incluir(msg).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.chatTexto = '';
        this.carregarChat();
      },
      error: () => this.mostrarToast('Erro ao enviar mensagem.', 'error')
    });
  }

  abrirChamado() {
    const user = this.auth.getUser();
    if (!user || !this.chamadoForm.descricao.trim()) return;

    const equip = this.meusEquipamentos.find(e => e.id === this.chamadoForm.equipamentoId);
    const chamado: any = {
      clienteId: user.id,
      clienteNome: user.nome,
      equipamentoId: this.chamadoForm.equipamentoId || 0,
      equipamentoNome: equip ? `${equip.marca} ${equip.modelo}` : undefined,
      descricao: this.chamadoForm.descricao,
      status: 'Aberto',
      data: new Date().toISOString().split('T')[0],
      observacoes: ''
    };

    this.chamadosService.incluir(chamado as CreateChamadoRequest).pipe(
      takeUntil(this.destroy$),
      switchMap((criado) => {
        this.showChamadoForm = false;
        this.chamadoForm = { equipamentoId: 0, descricao: '' };
        this.mostrarToast(`Chamado #${criado.id} aberto com sucesso! A equipe irá analisar em breve.`);
        return this.chamadosService.listarPorCliente(user.id);
      })
    ).subscribe({
      next: (d) => this.meusChamados = (d as any),
      error: () => this.mostrarToast('Erro ao abrir chamado.', 'error')
    });
  }

  chamadoMsgCount(chamadoId?: number): number {
    return chamadoId ? (this.msgCountMap[chamadoId] ?? 0) : 0;
  }

  onReplyKeydown(e: Event) {
    const ke = e as KeyboardEvent;
    if (ke.shiftKey) return;
    ke.preventDefault();
    this.enviarResposta();
  }

  abrirConversa(ch: Chamado) {
    if (this.chamadoAberto?.id === ch.id) {
      this.chamadoAberto = null;
      this.conversaMensagens = [];
      return;
    }
    this.chamadoAberto = ch;
    this.convReplyTexto = '';
    this.chamadoMsgService.listarPorChamado(ch.id!).pipe(takeUntil(this.destroy$)).subscribe(d => {
      this.conversaMensagens = d.sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
      setTimeout(() => {
        const el = document.querySelector('.conversa-thread');
        if (el) el.scrollTop = el.scrollHeight;
      }, 50);
    });
  }

  enviarResposta() {
    const texto = this.convReplyTexto.trim();
    if (!texto || !this.chamadoAberto?.id) return;
    const user = this.auth.getUser();
    if (!user) return;

    this.sendingReply = true;
    const msg: ChamadoMensagem = {
      id: 0,
      chamadoId: this.chamadoAberto.id,
      remetente: 'cliente',
      remetenteNome: user.nome,
      texto,
      data: new Date().toISOString()
    };

    this.chamadoMsgService.incluir(msg as any).pipe(
      takeUntil(this.destroy$),
      switchMap(() => {
        this.convReplyTexto = '';
        return this.chamadoMsgService.listarPorChamado(this.chamadoAberto!.id!);
      })
    ).subscribe({
      next: (d) => {
        this.sendingReply = false;
        this.conversaMensagens = d.sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
        this.atualizarMsgCounts();
        this.mostrarToast('Resposta enviada com sucesso.');
      },
      error: () => { this.sendingReply = false; this.mostrarToast('Erro ao enviar resposta.', 'error'); }
    });
  }

  private atualizarMsgCounts() {
    this.chamadoMsgService.listarTodas().pipe(takeUntil(this.destroy$)).subscribe(todas => {
      this.msgCountMap = {};
      for (const m of todas) {
        if (m.chamadoId) this.msgCountMap[m.chamadoId] = (this.msgCountMap[m.chamadoId] ?? 0) + 1;
      }
    });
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
