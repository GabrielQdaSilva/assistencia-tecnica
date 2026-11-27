import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { hashPassword } from '../src/lib/auth.js'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...')

  const senhaPadrao = await hashPassword('1234')

  const funcionarios = await Promise.all([
    prisma.funcionario.upsert({
      where: { email: 'joao@email.com' },
      update: {},
      create: { nome: 'João Silva', cargo: 'Técnico', telefone: '11999999999', email: 'joao@email.com', salario: 3200, senhaHash: senhaPadrao },
    }),
    prisma.funcionario.upsert({
      where: { email: 'maria@email.com' },
      update: {},
      create: { nome: 'Maria Souza', cargo: 'Atendente', telefone: '11988888888', email: 'maria@email.com', salario: 2800, senhaHash: senhaPadrao },
    }),
    prisma.funcionario.upsert({
      where: { email: 'fulano@email.com' },
      update: {},
      create: { nome: 'Fulano', cargo: 'Montador', telefone: '11222333444', email: 'fulano@email.com', salario: 2500, senhaHash: senhaPadrao },
    }),
    prisma.funcionario.upsert({
      where: { email: 'beltrano@email.com' },
      update: {},
      create: { nome: 'Beltrano', cargo: 'Técnico', telefone: '11222322332', email: 'beltrano@email.com', salario: 3200, senhaHash: senhaPadrao },
    }),
    prisma.funcionario.upsert({
      where: { email: 'admin@email.com' },
      update: {},
      create: { nome: 'Admin', cargo: 'Gerente', telefone: '11900000000', email: 'admin@email.com', salario: 8000, senhaHash: senhaPadrao },
    }),
  ])

  const clientes = await Promise.all([
    prisma.cliente.upsert({
      where: { email: 'carlos@email.com' },
      update: {},
      create: { nome: 'Carlos Santos', email: 'carlos@email.com', telefone: '11977777777', cpfCnpj: '12345678901', tipo: 'PF', endereco: 'Rua A, 123', cep: '01000000', cidade: 'São Paulo', estado: 'SP' },
    }),
    prisma.cliente.upsert({
      where: { email: 'ana@email.com' },
      update: {},
      create: { nome: 'Ana Oliveira', email: 'ana@email.com', telefone: '11966666666', cpfCnpj: '98765432100', tipo: 'PF', endereco: 'Av. B, 456', cep: '02000000', cidade: 'São Paulo', estado: 'SP' },
    }),
  ])

  const equipamentos = await Promise.all([
    prisma.equipamento.upsert({
      where: { numeroSerie: 'SN123456' },
      update: {},
      create: { clienteId: clientes[0].id, tipo: 'Smartphone', marca: 'Apple', modelo: 'iPhone 12', numeroSerie: 'SN123456', defeito: 'Tela quebrada' },
    }),
    prisma.equipamento.upsert({
      where: { numeroSerie: 'SN789012' },
      update: {},
      create: { clienteId: clientes[1].id, tipo: 'Notebook', marca: 'Dell', modelo: 'Inspiron 15', numeroSerie: 'SN789012', defeito: 'Não liga' },
    }),
  ])

  const estoque = await Promise.all([
    prisma.estoque.upsert({
      where: { id: 1 },
      update: {},
      create: { nome: 'Tela iPhone 12', descricao: 'Display completo', quantidade: 10, estoqueMinimo: 3, valorCusto: 150, valorVenda: 350, categoria: 'Peças', fornecedor: 'Fornecedor A', localizacao: 'A1' },
    }),
    prisma.estoque.upsert({
      where: { id: 2 },
      update: {},
      create: { nome: 'Bateria iPhone 12', descricao: 'Bateria original', quantidade: 5, estoqueMinimo: 2, valorCusto: 80, valorVenda: 200, categoria: 'Peças', fornecedor: 'Fornecedor A', localizacao: 'A2' },
    }),
    prisma.estoque.upsert({
      where: { id: 3 },
      update: {},
      create: { nome: 'Carregador Dell 65W', descricao: 'Carregador original', quantidade: 8, estoqueMinimo: 2, valorCusto: 60, valorVenda: 150, categoria: 'Acessórios', fornecedor: 'Fornecedor B', localizacao: 'B1' },
    }),
  ])

  const ordem = await prisma.ordemServico.create({
    data: {
      tecnicoId: funcionarios[0].id,
      clienteId: clientes[0].id,
      equipamentoId: equipamentos[0].id,
      aparelho: 'iPhone 12',
      tipoAparelho: 'Smartphone',
      defeito: 'Tela quebrada',
      valorPecas: 350,
      valorMaoObra: 150,
      status: 'Em Análise',
      itens: {
        create: [
          { estoqueId: estoque[0].id, descricao: 'Tela iPhone 12', quantidade: 1, valorUnitario: 350, valorTotal: 350 },
        ],
      },
    },
    include: { itens: true },
  })

  await prisma.mensagem.create({
    data: {
      ordemId: ordem.id,
      remetente: 'cliente',
      remetenteNome: 'Carlos Santos',
      texto: 'Quando fica pronto?',
    },
  })

  await prisma.chamado.create({
    data: {
      clienteId: clientes[0].id,
      equipamentoId: equipamentos[0].id,
      ordemId: ordem.id,
      descricao: 'Após o reparo da tela, o sensor de proximidade não está funcionando.',
      status: 'Aberto',
    },
  })

  console.log('✅ Seed concluído com sucesso!')
  console.log(`   Funcionários: ${funcionarios.length}`)
  console.log(`   Clientes: ${clientes.length}`)
  console.log(`   Equipamentos: ${equipamentos.length}`)
  console.log(`   Estoque: ${estoque.length}`)
  console.log(`   Ordem de serviço: #${ordem.id}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })