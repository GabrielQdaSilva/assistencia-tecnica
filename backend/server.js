const path = require('path');
const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

const PORT = process.env.PORT || 3000;

// Lista de recursos que exigem autenticação para escrita (POST/PUT/PATCH/DELETE)
const RECURSOS_GRAVACAO = ['funcionarios', 'clientes', 'equipamentos', 'ordens', 'estoque', 'mensagens', 'chamados'];

// ---- Validadores de entrada ----
function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');
}
function validarCpf(d) {
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  let soma = 0, resto;
  for (let i = 0; i < 9; i++) soma += parseInt(d.charAt(i)) * (10 - i);
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== parseInt(d.charAt(9))) return false;
  soma = 0;
  for (let i = 0; i < 10; i++) soma += parseInt(d.charAt(i)) * (11 - i);
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  return resto === parseInt(d.charAt(10));
}
function validarCnpj(d) {
  if (d.length !== 14 || /^(\d)\1{13}$/.test(d)) return false;
  let tamanho = d.length - 2;
  let numeros = d.substring(0, tamanho);
  const digitos = d.substring(tamanho);
  let soma = 0, pos = tamanho - 7;
  for (let i = tamanho; i >= 1; i--) {
    soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
    if (pos < 2) pos = 9;
  }
  let resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
  if (resultado !== parseInt(digitos.charAt(0))) return false;
  tamanho = tamanho + 1;
  numeros = d.substring(0, tamanho);
  soma = 0;
  pos = tamanho - 7;
  for (let i = tamanho; i >= 1; i--) {
    soma += parseInt(numeros.charAt(tamanho - i)) * pos--;
    if (pos < 2) pos = 9;
  }
  resultado = soma % 11 < 2 ? 0 : 11 - soma % 11;
  return resultado === parseInt(digitos.charAt(1));
}
function validarCpfCnpj(v, tipo) {
  const d = String(v || '').replace(/\D/g, '');
  if (tipo === 'PF') return validarCpf(d);
  if (tipo === 'PJ') return validarCnpj(d);
  return true;
}
function validarTelefone(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.length >= 10 && d.length <= 11;
}
function validarCamposObrigatorios(obj, campos) {
  for (const c of campos) {
    if (obj[c] === undefined || obj[c] === null || obj[c] === '') {
      return c;
    }
  }
  return null;
}

// 1) Middlewares padrão do json-server (CORS, logger, no-cache)
server.use(middlewares);

// garante parse de JSON no corpo das requisições
server.use(jsonServer.bodyParser);

// 2) Health check
server.get('/health', (_req, res) => {
  res.json({ status: 'ok', servico: 'assistencia-tecnica-api', hora: new Date().toISOString() });
});

// 3) Middleware de autenticação simples por Bearer token para escritas
//    Em produção substitua por validação real contra um provedor de identidade.
server.use((req, res, next) => {
  const metodo = req.method;
  const caminho = req.url.split('?')[0].split('/').filter(Boolean);
  const recurso = caminho[0];

  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(metodo) && RECURSOS_GRAVACAO.includes(recurso)) {
    const auth = req.headers['authorization'];
    if (!auth || !auth.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Não autorizado. Informe Authorization: Bearer <token>.' });
    }
  }
  next();
});

// 4) Middleware para nunca expor senhas nas respostas GET de recursos sensíveis
server.use((req, res, next) => {
  const send = res.send;
  res.send = function (body) {
    try {
      if (req.method === 'GET') {
        const data = typeof body === 'string' ? JSON.parse(body) : body;
        const limpar = (item) => {
          if (Array.isArray(item)) return item.map(limpar);
          if (item && typeof item === 'object') {
            const { senha, ...rest } = item;
            return rest;
          }
          return item;
        };
        const limpo = limpar(data);
        return send.call(this, typeof body === 'string' ? JSON.stringify(limpo) : limpo);
      }
    } catch { /* ignora erros de parse */ }
    return send.call(this, body);
  };
  next();
});

// 5) Validação de escrita (POST/PUT/PATCH)
server.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(req.method) && RECURSOS_GRAVACAO.includes(req.url.split('?')[0].split('/')[1])) {
    const body = req.body || {};

    if (req.url.includes('/clientes')) {
      if (!body.nome) return res.status(400).json({ error: 'Nome é obrigatório.' });
      if (!body.email) return res.status(400).json({ error: 'E-mail é obrigatório.' });
      if (!validarEmail(body.email)) return res.status(400).json({ error: 'E-mail inválido.' });
      if (body.cpfCnpj && !validarCpfCnpj(body.cpfCnpj, body.tipo)) {
        return res.status(400).json({ error: 'CPF/CNPJ inválido.' });
      }
      if (body.telefone && !validarTelefone(body.telefone)) {
        return res.status(400).json({ error: 'Telefone inválido.' });
      }
    }
    if (req.url.includes('/funcionarios')) {
      if (!body.nome) return res.status(400).json({ error: 'Nome é obrigatório.' });
      if (!body.cargo) return res.status(400).json({ error: 'Cargo é obrigatório.' });
      if (body.email && !validarEmail(body.email)) return res.status(400).json({ error: 'E-mail inválido.' });
      if (body.telefone && !validarTelefone(body.telefone)) {
        return res.status(400).json({ error: 'Telefone inválido.' });
      }
    }
    if (req.url.includes('/ordens')) {
      const faltando = validarCamposObrigatorios(body, ['tecnicoId', 'clienteId', 'aparelho', 'tipoAparelho', 'defeito']);
      if (faltando) return res.status(400).json({ error: `Campo obrigatório: ${faltando}.` });
    }
    if (req.url.includes('/estoque')) {
      const faltando = validarCamposObrigatorios(body, ['nome', 'quantidade', 'estoqueMinimo', 'valorCusto', 'valorVenda', 'categoria']);
      if (faltando) return res.status(400).json({ error: `Campo obrigatório: ${faltando}.` });
    }
  }
  next();
});

// 6) Endpoint de relatório agregado (estatísticas do dashboard)
server.get('/relatorios/resumo', (_req, res) => {
  const db = router.db;
  const ordens = db.get('ordens').value() || [];
  const clientes = db.get('clientes').value() || [];
  const equipamentos = db.get('equipamentos').value() || [];

  const fechadas = ordens.filter(o => o.status === 'Pronto' || o.status === 'Entregue');
  const faturamentoTotal = fechadas.reduce((s, o) => s + (o.valorTotal ?? 0), 0);
  const ticketMedio = fechadas.length ? faturamentoTotal / fechadas.length : 0;

  res.json({
    totalOrdens: ordens.length,
    ordensNaFila: ordens.filter(o => o.status === 'Na Fila').length,
    ordensEmAnalise: ordens.filter(o => o.status === 'Em Análise').length,
    ordensPronto: ordens.filter(o => o.status === 'Pronto').length,
    ordensEntregue: ordens.filter(o => o.status === 'Entregue').length,
    clientesAtivos: clientes.filter(c => c.ativo !== false).length,
    equipamentos: equipamentos.length,
    faturamentoTotal,
    ticketMedio,
  });
});

// 7) Estoque abaixo do mínimo
server.get('/estoque/baixo-estoque', (_req, res) => {
  const estoque = router.db.get('estoque').value() || [];
  const baixo = estoque.filter(e => (e.quantidade ?? 0) <= (e.estoqueMinimo ?? 0));
  res.json(baixo);
});

// 8) Garantia vencendo (próximos 30 dias) ou já vencida
server.get('/relatorios/garantia-vencendo', (_req, res) => {
  const ordens = router.db.get('ordens').value() || [];
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  const limite = new Date(hoje);
  limite.setDate(limite.getDate() + 30);

  const vencendo = ordens.filter(o => {
    if (!o.garantiaFim) return false;
    const fim = new Date(o.garantiaFim);
    fim.setHours(0, 0, 0, 0);
    return fim >= hoje && fim <= limite;
  });
  const expiradas = ordens.filter(o => {
    if (!o.garantiaFim) return false;
    const fim = new Date(o.garantiaFim);
    fim.setHours(0, 0, 0, 0);
    return fim < hoje;
  });
  res.json({ vencendo, expiradas });
});

// 9) Soft delete: DELETE marca ativo:false em vez de remover
server.use((req, res, next) => {
  if (req.method === 'DELETE' && RECURSOS_GRAVACAO.includes(req.url.split('?')[0].split('/')[1])) {
    const caminho = req.url.split('?')[0].split('/').filter(Boolean);
    const recurso = caminho[0];
    const id = caminho[1];
    const colecao = router.db.get(recurso);
    const item = colecao.find({ id: Number(id) }).value();
    if (!item) return res.status(404).json({ error: 'Não encontrado.' });
    colecao.find({ id: Number(id) }).assign({ ativo: false, deletadoEm: new Date().toISOString() }).write();
    return res.status(200).json({ message: `${recurso} #${id} excluído (soft delete).` });
  }
  next();
});

// 10) Filtra registros soft-deletados nos GETs (ativa com ?includeDeleted=true)
server.use((req, res, next) => {
  if (req.method === 'GET' && RECURSOS_GRAVACAO.includes(req.url.split('?')[0].split('/')[1]) && !req.query.includeDeleted) {
    const send = res.send;
    res.send = function (body) {
      try {
        const data = typeof body === 'string' ? JSON.parse(body) : body;
        const filtrar = (item) => {
          if (Array.isArray(item)) return item.filter(i => i && i.ativo !== false).map(filtrar);
          if (item && typeof item === 'object') {
            const resultado = { ...item };
            delete resultado.deletadoEm;
            return resultado;
          }
          return item;
        };
        return send.call(this, typeof body === 'string' ? JSON.stringify(filtrar(data)) : filtrar(data));
      } catch { /* ignora parse errors */ }
      return send.call(this, body);
    };
  }
  next();
});

// 11) Backup / restaurar do banco
server.get('/backup/exportar', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="db-backup.json"');
  res.send(JSON.stringify(router.db.getState(), null, 2));
});

server.post('/backup/importar', (req, res) => {
  const auth = req.headers['authorization'];
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Não autorizado.' });
  }
  try {
    const novoEstado = req.body;
    if (!novoEstado || typeof novoEstado !== 'object') {
      return res.status(400).json({ error: 'Corpo inválido. Envie um JSON válido.' });
    }
    router.db.setState(novoEstado).write();
    res.json({ message: 'Banco restaurado com sucesso.' });
  } catch {
    res.status(400).json({ error: 'Falha ao restaurar backup.' });
  }
});

// 12) Router principal
server.use(router);

server.listen(PORT, () => {
  console.log(`>>> API rodando em http://localhost:${PORT}`);
  console.log(`>>> Recursos: /funcionarios, /clientes, /equipamentos, /ordens, /estoque, /mensagens, /chamados`);
  console.log(`>>> Relatórios: /relatorios/resumo`);
  console.log(`>>> Health: /health`);
});
