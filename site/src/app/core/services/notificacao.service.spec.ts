import { NotificacaoService } from './notificacao.service';

const localStorageMock = (() => {
  const store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { Object.keys(store).forEach(k => delete store[k]); }
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('NotificacaoService', () => {
  let service: NotificacaoService;

  beforeEach(() => {
    localStorageMock.clear();
    service = new NotificacaoService();
  });

  it('deve iniciar sem notificações', () => {
    expect(service.getNaoLidas()).toBe(0);
  });

  it('deve adicionar notificação e contar não lidas', () => {
    service.adicionar('Nova OS', 'Ordem #123 criada', 'info');
    expect(service.getNaoLidas()).toBe(1);
  });

  it('deve marcar notificação como lida', () => {
    service.adicionar('Aviso', 'Estoque baixo', 'aviso');
    const lista = (service as any).notificacoesSubject.value;
    service.marcarLida(lista[0].id);
    expect(service.getNaoLidas()).toBe(0);
  });

  it('deve marcar todas como lidas', () => {
    service.adicionar('N1', 't1', 'info');
    service.adicionar('N2', 't2', 'erro');
    expect(service.getNaoLidas()).toBe(2);
    service.marcarTodasLidas();
    expect(service.getNaoLidas()).toBe(0);
  });

  it('deve limpar todas as notificações', () => {
    service.adicionar('N1', 't1', 'info');
    service.limpar();
    expect(service.getNaoLidas()).toBe(0);
  });
});
