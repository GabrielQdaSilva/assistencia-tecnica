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
function validarCpfCnpj(v, tipo) {
  const d = String(v || '').replace(/\D/g, '');
  if (tipo === 'PF') return d.length === 11;
  if (tipo === 'PJ') return d.length === 14;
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

// 9) Router principal
server.use(router);

server.listen(PORT, () => {
  console.log(`>>> API rodando em http://localhost:${PORT}`);
  console.log(`>>> Recursos: /funcionarios, /clientes, /equipamentos, /ordens, /estoque, /mensagens, /chamados`);
  console.log(`>>> Relatórios: /relatorios/resumo`);
  console.log(`>>> Health: /health`);
});
