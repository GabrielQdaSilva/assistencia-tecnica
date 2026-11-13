import { MaskTelPipe } from './mask.pipes';
import { MaskCpfCnpjPipe } from './mask.pipes';

describe('MaskTelPipe', () => {
  const pipe = new MaskTelPipe();

  it('deve mascarar telefone celular', () => {
    expect(pipe.transform('11999999999')).toBe('(11) 99999-9999');
  });

  it('deve mascarar telefone fixo', () => {
    expect(pipe.transform('1133334444')).toBe('(11) 3333-4444');
  });

  it('deve retornar vazio para string vazia', () => {
    expect(pipe.transform('')).toBe('');
  });

  it('deve retornar vazio para null', () => {
    expect(pipe.transform(null as unknown as string)).toBe('');
  });
});

describe('MaskCpfCnpjPipe', () => {
  const pipe = new MaskCpfCnpjPipe();

  it('deve mascarar CPF', () => {
    expect(pipe.transform('12345678901', 'PF')).toBe('123.456.789-01');
  });

  it('deve mascarar CNPJ', () => {
    expect(pipe.transform('12345678000190', 'PJ')).toBe('12.345.678/0001-90');
  });

  it('deve retornar vazio para string vazia', () => {
    expect(pipe.transform('', 'PF')).toBe('');
  });
});
