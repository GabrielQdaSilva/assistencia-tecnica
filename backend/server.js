const path = require('path');
const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

const PORT = process.env.PORT || 3000;

// Lista de recursos que exigem autenticação para escrita (POST/PUT/PATCH/DELETE)
const RECURSOS_GRAVACAO = ['funcionarios', 'clientes', 'equipamentos', 'ordens', 'estoque', 'mensagens', 'chamados'];

// 1) Middlewares padrão do json-server (CORS, logger, no-cache)
server.use(middlewares);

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

// 5) Endpoint de relatório agregado (estatísticas do dashboard)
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

// 6) Router principal
server.use(router);

server.listen(PORT, () => {
  console.log(`>>> API rodando em http://localhost:${PORT}`);
  console.log(`>>> Recursos: /funcionarios, /clientes, /equipamentos, /ordens, /estoque, /mensagens, /chamados`);
  console.log(`>>> Relatórios: /relatorios/resumo`);
  console.log(`>>> Health: /health`);
});
