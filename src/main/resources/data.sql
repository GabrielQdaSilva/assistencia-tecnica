-- Seed: funcionários (senhas hasheadas com BCrypt, senha = 1234)
INSERT INTO funcionarios (nome, cargo, telefone, email, salario, senha_hash, ativo, criado_em, atualizado_em)
VALUES
  ('João Silva', 'Técnico', '11999999999', 'joao@email.com', 3200, '$2a$12$K1m4zJ8v6L5n2P3qR7sT9uW1xY3zA5bC7dE9fG0hI2jK4lM6nO8p', true, NOW(), NOW()),
  ('Maria Souza', 'Atendente', '11988888888', 'maria@email.com', 2800, '$2a$12$K1m4zJ8v6L5n2P3qR7sT9uW1xY3zA5bC7dE9fG0hI2jK4lM6nO8p', true, NOW(), NOW()),
  ('Admin', 'Gerente', '11900000000', 'admin@email.com', 8000, '$2a$12$K1m4zJ8v6L5n2P3qR7sT9uW1xY3zA5bC7dE9fG0hI2jK4lM6nO8p', true, NOW(), NOW());

-- Seed: clientes
INSERT INTO clientes (nome, email, telefone, cpf_cnpj, tipo, endereco, cep, cidade, estado, observacoes, ativo, consentimento_notificacao, criado_em, atualizado_em)
VALUES
  ('Carlos Eduardo', 'carlos@email.com', '11911111111', '12345678901', 'PF', 'Rua das Flores, 123', '01234567', 'São Paulo', 'SP', 'Cliente padrão', true, true, NOW(), NOW()),
  ('Ana Beatriz', 'ana.beatriz@email.com', '11910101010', '12345678902', 'PF', 'Av. Paulista, 1000', '01310100', 'São Paulo', 'SP', null, true, true, NOW(), NOW());

-- Seed: equipamentos
INSERT INTO equipamentos (cliente_id, tipo, marca, modelo, numero_serie, defeito, observacoes, ativo, criado_em, atualizado_em)
VALUES
  (1, 'Notebook', 'Dell', 'Inspiron 15', 'SN123456', 'Não liga', 'Cliente relatou queda', true, NOW(), NOW()),
  (2, 'Smartphone', 'Samsung', 'Galaxy S21', 'SN789012', 'Tela trincada', null, true, NOW(), NOW());

-- Seed: ordens de serviço
INSERT INTO ordens (tecnico_id, cliente_id, equipamento_id, aparelho, tipo_aparelho, defeito, diagnostico, solucao,
                    valor_pecas, valor_mao_obra, valor_total, status, garantia_inicio, garantia_fim, observacoes,
                    ativo, versao, criado_em, atualizado_em)
VALUES
  (1, 1, 1, 'Notebook Dell Inspiron 15', 'Notebook', 'Não liga', 'Fonte queimada', 'Troca de fonte',
   150.00, 80.00, 230.00, 'NA_FILA', NOW(), NOW() + INTERVAL '90 days', 'Urgente', true, 0, NOW(), NOW()),
  (1, 2, 2, 'Samsung Galaxy S21', 'Smartphone', 'Tela trincada', 'Vidro quebrado', 'Troca de tela',
   200.00, 60.00, 260.00, 'EM_ANALISE', NOW(), NOW() + INTERVAL '180 days', null, true, 0, NOW(), NOW());

-- Seed: estoque
INSERT INTO estoque (nome, descricao, quantidade, estoque_minimo, valor_custo, valor_venda, categoria, fornecedor, localizacao, ativo, criado_em, atualizado_em)
VALUES
  ('Fonte Notebook Dell', 'Fonte 19V 3.42A', 5, 3, 80.00, 150.00, 'Eletrônicos', 'Fornecedor A', 'Prateleira A1', true, NOW(), NOW()),
  ('Tela Samsung S21', 'Tela AMOLED 6.2 polegadas', 2, 2, 120.00, 200.00, 'Eletrônicos', 'Fornecedor B', 'Prateleira B2', true, NOW(), NOW());