import { ThemeService } from './theme.service';

// Mock de localStorage para ambiente Node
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
Object.defineProperty(document, 'documentElement', { value: { setAttribute: () => {}, removeAttribute: () => {} } });

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorageMock.clear();
    service = new ThemeService();
  });

  it('deve iniciar com tema escuro por padrão', () => {
    expect(service.getTema()).toBe('escuro');
  });

  it('deve alternar entre escuro e claro', () => {
    const t1 = service.alternarTema();
    expect(t1).toBe('claro');
    expect(service.getTema()).toBe('claro');

    const t2 = service.alternarTema();
    expect(t2).toBe('escuro');
    expect(service.getTema()).toBe('escuro');
  });

  it('deve definir tema específico', () => {
    service.definirTema('claro');
    expect(service.getTema()).toBe('claro');
    service.definirTema('escuro');
    expect(service.getTema()).toBe('escuro');
  });
});
