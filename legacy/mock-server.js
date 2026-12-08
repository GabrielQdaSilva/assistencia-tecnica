/**
 * Mock API Server for development/testing
 * Runs on http://localhost:3000
 */
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// Load mock data
const mockData = JSON.parse(fs.readFileSync(path.join(__dirname, 'mock-db.json'), 'utf8'));

// Helper to create paginated response
const paginated = (data, page = 1, limit = 10) => ({
  data,
  total: data.length,
  page,
  limit,
  totalPages: Math.ceil(data.length / limit)
});

// Clientes
app.get('/api/clientes', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  res.json(paginated(mockData.clientes, page, limit));
});

app.get('/api/clientes/:id', (req, res) => {
  const cliente = mockData.clientes.find(c => c.id === parseInt(req.params.id));
  res.json(cliente || { error: 'Cliente not found' });
});

app.post('/api/clientes', (req, res) => {
  const novo = { id: Date.now(), ...req.body, ativo: true, criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() };
  mockData.clientes.push(novo);
  res.status(201).json(novo);
});

app.patch('/api/clientes/:id', (req, res) => {
  const idx = mockData.clientes.findIndex(c => c.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.clientes[idx] = { ...mockData.clientes[idx], ...req.body, atualizadoEm: new Date().toISOString() };
    res.json(mockData.clientes[idx]);
  } else {
    res.status(404).json({ error: 'Cliente not found' });
  }
});

app.delete('/api/clientes/:id', (req, res) => {
  const idx = mockData.clientes.findIndex(c => c.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.clientes.splice(idx, 1);
    res.json({ message: 'Cliente excluído com sucesso' });
  } else {
    res.status(404).json({ error: 'Cliente not found' });
  }
});

// Funcionarios
app.get('/api/funcionarios', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  res.json(paginated(mockData.funcionarios, page, limit));
});

app.get('/api/funcionarios/:id', (req, res) => {
  const func = mockData.funcionarios.find(f => f.id === parseInt(req.params.id));
  res.json(func || { error: 'Funcionário not found' });
});

// Equipamentos
app.get('/api/equipamentos', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  res.json(paginated(mockData.equipamentos, page, limit));
});

app.get('/api/equipamentos/:id', (req, res) => {
  const equip = mockData.equipamentos.find(e => e.id === parseInt(req.params.id));
  res.json(equip || { error: 'Equipamento not found' });
});

app.post('/api/equipamentos', (req, res) => {
  const novo = { id: Date.now(), ...req.body, ativo: true, criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() };
  mockData.equipamentos.push(novo);
  res.status(201).json(novo);
});

app.patch('/api/equipamentos/:id', (req, res) => {
  const idx = mockData.equipamentos.findIndex(e => e.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.equipamentos[idx] = { ...mockData.equipamentos[idx], ...req.body, atualizadoEm: new Date().toISOString() };
    res.json(mockData.equipamentos[idx]);
  } else {
    res.status(404).json({ error: 'Equipamento not found' });
  }
});

app.delete('/api/equipamentos/:id', (req, res) => {
  const idx = mockData.equipamentos.findIndex(e => e.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.equipamentos.splice(idx, 1);
    res.json({ message: 'Equipamento excluído com sucesso' });
  } else {
    res.status(404).json({ error: 'Equipamento not found' });
  }
});

// Ordens
app.get('/api/ordens', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  res.json(paginated(mockData.ordens, page, limit));
});

app.get('/api/ordens/:id', (req, res) => {
  const ordem = mockData.ordens.find(o => o.id === parseInt(req.params.id));
  res.json(ordem || { error: 'Ordem not found' });
});

app.post('/api/ordens', (req, res) => {
  const novo = { ...req.body, ativo: true, versao: 0, criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() };
  mockData.ordens.push(novo);
  res.status(201).json(novo);
});

app.patch('/api/ordens/:id', (req, res) => {
  const idx = mockData.ordens.findIndex(o => o.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.ordens[idx] = { ...mockData.ordens[idx], ...req.body, atualizadoEm: new Date().toISOString() };
    res.json(mockData.ordens[idx]);
  } else {
    res.status(404).json({ error: 'Ordem not found' });
  }
});

app.delete('/api/ordens/:id', (req, res) => {
  const idx = mockData.ordens.findIndex(o => o.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.ordens.splice(idx, 1);
    res.json({ message: 'Ordem excluída com sucesso' });
  } else {
    res.status(404).json({ error: 'Ordem not found' });
  }
});

// Estoque
app.get('/api/estoque', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  res.json(paginated(mockData.estoque, page, limit));
});

app.get('/api/estoque/:id', (req, res) => {
  const item = mockData.estoque.find(e => e.id === parseInt(req.params.id));
  res.json(item || { error: 'Item not found' });
});

app.post('/api/estoque', (req, res) => {
  const novo = { id: Date.now(), ...req.body, ativo: true, criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() };
  mockData.estoque.push(novo);
  res.status(201).json(novo);
});

app.patch('/api/estoque/:id', (req, res) => {
  const idx = mockData.estoque.findIndex(e => e.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.estoque[idx] = { ...mockData.estoque[idx], ...req.body, atualizadoEm: new Date().toISOString() };
    res.json(mockData.estoque[idx]);
  } else {
    res.status(404).json({ error: 'Item not found' });
  }
});

app.delete('/api/estoque/:id', (req, res) => {
  const idx = mockData.estoque.findIndex(e => e.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.estoque.splice(idx, 1);
    res.json({ message: 'Item excluído com sucesso' });
  } else {
    res.status(404).json({ error: 'Item not found' });
  }
});

// Chamados
app.get('/api/chamados', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  res.json(paginated(mockData.chamados, page, limit));
});

app.get('/api/chamados/:id', (req, res) => {
  const chamado = mockData.chamados.find(c => c.id === parseInt(req.params.id));
  res.json(chamado || { error: 'Chamado not found' });
});

app.post('/api/chamados', (req, res) => {
  const novo = { id: Date.now(), ...req.body, criadoEm: new Date().toISOString(), atualizadoEm: new Date().toISOString() };
  mockData.chamados.push(novo);
  res.status(201).json(novo);
});

app.patch('/api/chamados/:id', (req, res) => {
  const idx = mockData.chamados.findIndex(c => c.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.chamados[idx] = { ...mockData.chamados[idx], ...req.body, atualizadoEm: new Date().toISOString() };
    res.json(mockData.chamados[idx]);
  } else {
    res.status(404).json({ error: 'Chamado not found' });
  }
});

app.delete('/api/chamados/:id', (req, res) => {
  const idx = mockData.chamados.findIndex(c => c.id === parseInt(req.params.id));
  if (idx >= 0) {
    mockData.chamados.splice(idx, 1);
    res.json({ message: 'Chamado excluído com sucesso' });
  } else {
    res.status(404).json({ error: 'Chamado not found' });
  }
});

// Mensagens
app.get('/api/mensagens', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  res.json(paginated(mockData.mensagens, page, limit));
});

// Relatórios
app.get('/api/relatorios/resumo', (req, res) => {
  res.json(mockData.relatorios.resumo);
});

// Login endpoint (mock)
app.post('/api/auth/login', (req, res) => {
  const { email, senha } = req.body;
  const funcionario = mockData.funcionarios.find(f => f.email === email && f.senha === senha);
  if (funcionario) {
    res.json({
      accessToken: 'mock-token-' + Date.now(),
      refreshToken: 'mock-refresh-' + Date.now(),
      user: { id: funcionario.id, nome: funcionario.nome, cargo: funcionario.cargo, email: funcionario.email }
    });
  } else {
    res.status(401).json({ error: 'Credenciais inválidas' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Mock API running on http://localhost:${PORT}`);
});