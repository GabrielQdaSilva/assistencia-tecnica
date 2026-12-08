-- ============================================================================
-- data.sql — Seed automático para H2 em memória (desenvolvimento)
-- Executado pelo Spring Boot ao iniciar com spring.sql.init.mode=always
-- Espelha docs/seed.sql (senha 1234 = hash BCrypt cost 12)
-- ============================================================================

-- ===== Funcionários (senha 1234) =====
INSERT INTO funcionarios (nome, cargo, telefone, email, salario, senha_hash) VALUES
    ('Joao Silva',    'TECNICO', '11999999999', 'joao@email.com',  3200.00, '$2b$12$P6EJIZuyvAuXR81zTHvU3.57U.VtLiZH/038xt.VDSiPrQTK/5RlC'),
    ('Maria Souza',   'GERENTE', '11988888888', 'maria@email.com', 6500.00, '$2b$12$P6EJIZuyvAuXR81zTHvU3.57U.VtLiZH/038xt.VDSiPrQTK/5RlC'),
    ('Administrador', 'GERENTE', '11900000000', 'admin@email.com', 8000.00, '$2b$12$P6EJIZuyvAuXR81zTHvU3.57U.VtLiZH/038xt.VDSiPrQTK/5RlC');

-- ===== Clientes =====
INSERT INTO clientes (nome, email, telefone, cpf_cnpj, tipo, endereco, cep, cidade, estado) VALUES
    ('Carlos Eduardo', 'carlos@email.com',         '11911111111', '12345678901',    'PF', 'Rua das Flores, 123',  '01234567', 'Sao Paulo', 'SP'),
    ('Ana Beatriz',    'ana.beatriz@email.com',    '11910101010', '12345678902',    'PF', 'Av. Paulista, 1000',   '01310100', 'Sao Paulo', 'SP'),
    ('Loja Tech ME',   'contato@lojatech.com.br',  '1133224455',  '12345678000199', 'PJ', NULL,                   NULL,       'Campinas',  'SP');

-- ===== Equipamentos =====
INSERT INTO equipamentos (cliente_id, tipo, marca, modelo, numero_serie, defeito) VALUES
    (1, 'Notebook',   'Dell',   'Inspiron 15',      'SN123456', 'Nao liga'),
    (2, 'Smartphone', 'Samsung','Galaxy S21',       'SN789012', 'Tela trincada'),
    (3, 'Impressora', 'Epson',  'L3150',            'SN445566', 'Travando no meio da impressao'),
    (1, 'Desktop',    'Lenovo', 'ThinkCentre M720', 'SN778899', 'Lento e superaquecendo');

-- ===== Estoque (2 itens abaixo do mínimo) =====
INSERT INTO estoque (nome, descricao, quantidade, estoque_minimo, valor_custo, valor_venda, categoria, fornecedor, localizacao) VALUES
    ('Fonte Notebook Dell', 'Fonte 19V 3.42A',         5,  3,  80.00, 150.00, 'Eletronicos', 'Fornecedor A', 'Prateleira A1'),
    ('Tela Samsung S21',    'AMOLED 6.2 polegadas',    2,  3, 120.00, 200.00, 'Eletronicos', 'Fornecedor B', 'Prateleira B2'),
    ('Pasta termica',       'Silicone 4g',             12, 4,  12.00,  30.00, 'Insumos',     'Fornecedor C', 'Gaveta C1'),
    ('SSD 480GB',           'SATA III',                1,  3, 180.00, 320.00, 'Eletronicos', 'Fornecedor D', 'Prateleira A3'),
    ('Cabecote Epson',      'Jato de tinta',           6,  2,  95.00, 180.00, 'Eletronicos', 'Fornecedor E', 'Prateleira B1'),
    ('Memoria 8GB DDR4',    '2666MHz SODIMM',          9,  2, 110.00, 210.00, 'Eletronicos', 'Fornecedor D', 'Prateleira A2');

-- ===== Ordens de serviço (datas distribuídas) =====
-- H2 usa DATEADD('UNIDADE', valor, timestamp) em vez de INTERVAL
INSERT INTO ordens (tecnico_id, cliente_id, equipamento_id, aparelho, tipo_aparelho, defeito,
                    diagnostico, solucao, valor_pecas, valor_mao_obra, valor_total, status, prioridade,
                    garantia_inicio, garantia_fim, criado_em, atualizado_em) VALUES
    (1, 1, 1, 'Notebook Dell Inspiron 15',    'Notebook',   'Nao liga',
        'Fonte queimada',             'Troca de fonte',               150.00,  80.00, 230.00, 'PRONTO',             'ALTA',
        DATEADD('DAY', -4,  CURRENT_TIMESTAMP),  DATEADD('DAY',  86, CURRENT_TIMESTAMP), DATEADD('DAY', -4,  CURRENT_TIMESTAMP), DATEADD('DAY', -4,  CURRENT_TIMESTAMP)),
    (1, 2, 2, 'Samsung Galaxy S21',           'Smartphone', 'Tela trincada',
        'Vidro quebrado',             'Troca de tela',                200.00,  60.00, 260.00, 'EM_ANALISE',         'URGENTE',
        DATEADD('DAY', -1,  CURRENT_TIMESTAMP),  DATEADD('DAY', 179, CURRENT_TIMESTAMP), DATEADD('DAY', -1,  CURRENT_TIMESTAMP), DATEADD('DAY', -1,  CURRENT_TIMESTAMP)),
    (1, 3, 3, 'Epson L3150',                  'Impressora', 'Travando no meio da impressao',
        'Cabecote entupido',          'Limpeza e troca do cabecote',   95.00,  70.00, 165.00, 'ORCAMENTO_APROVADO', 'NORMAL',
        DATEADD('DAY', -2,  CURRENT_TIMESTAMP),  DATEADD('DAY',  88, CURRENT_TIMESTAMP), DATEADD('DAY', -2,  CURRENT_TIMESTAMP), DATEADD('DAY', -2,  CURRENT_TIMESTAMP)),
    (2, 1, 4, 'Lenovo ThinkCentre M720',      'Desktop',    'Lento e superaquecendo',
        'Pasta termica ressecada',    'Limpeza e troca de pasta termica', 30.00, 90.00, 120.00, 'NA_FILA',       'BAIXA',
        CURRENT_TIMESTAMP,                      DATEADD('DAY',  90, CURRENT_TIMESTAMP), CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (1, 3, 3, 'Epson L3150 (manutencao)',     'Impressora', 'Rolos gastos',
        'Rolos de arraste gastos',    'Troca do kit de rolos',        60.00,  50.00, 110.00, 'EM_REPARO',          'NORMAL',
        DATEADD('DAY', -8,  CURRENT_TIMESTAMP),  DATEADD('DAY',  82, CURRENT_TIMESTAMP), DATEADD('DAY', -8,  CURRENT_TIMESTAMP), DATEADD('DAY', -8,  CURRENT_TIMESTAMP)),
    (1, 1, 1, 'Notebook Dell Inspiron 15',    'Notebook',   'Tecla espaco com defeito',
        'Teclado com trilha rompida', 'Troca do teclado',              90.00,  70.00, 160.00, 'ENTREGUE',           'NORMAL',
        DATEADD('DAY', -20, CURRENT_TIMESTAMP),  DATEADD('DAY',  70, CURRENT_TIMESTAMP), DATEADD('DAY', -20, CURRENT_TIMESTAMP), DATEADD('DAY', -20, CURRENT_TIMESTAMP)),
    (2, 2, 2, 'Samsung Galaxy S21',           'Smartphone', 'Bateria inflada',
        'Bateria em fim de vida',     'Troca de bateria',              80.00,  60.00, 140.00, 'ENTREGUE',           'NORMAL',
        DATEADD('DAY', -38, CURRENT_TIMESTAMP),  DATEADD('DAY',  52, CURRENT_TIMESTAMP), DATEADD('DAY', -38, CURRENT_TIMESTAMP), DATEADD('DAY', -38, CURRENT_TIMESTAMP)),
    (1, 3, 4, 'Lenovo ThinkCentre M720',      'Desktop',    'Nao da video',
        'Memoria com defeito',        'Troca de memoria',             110.00,  60.00, 170.00, 'ENTREGUE',           'ALTA',
        DATEADD('DAY', -65, CURRENT_TIMESTAMP),  DATEADD('DAY',  25, CURRENT_TIMESTAMP), DATEADD('DAY', -65, CURRENT_TIMESTAMP), DATEADD('DAY', -65, CURRENT_TIMESTAMP));

-- ===== Chamados =====
INSERT INTO chamados (cliente_id, equipamento_id, ordem_id, descricao, status, data) VALUES
    (1, 1, 1, 'Qual a previsao do notebook?',      'EM_ANDAMENTO', DATEADD('DAY', -1, CURRENT_TIMESTAMP)),
    (2, 2, NULL, 'A bateria veio com garantia?',   'ABERTO',       CURRENT_TIMESTAMP);

-- ===== Mensagens do chat da OS 1 =====
INSERT INTO mensagens (ordem_id, remetente, remetente_nome, texto) VALUES
    (1, 'TECNICO', 'Joao Silva',     'Diagnostico pronto: fonte queimada. Orcamento anexado.'),
    (1, 'CLIENTE', 'Carlos Eduardo', 'Aprovado, pode seguir com o reparo.');