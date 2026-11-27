import type { FastifyInstance } from 'fastify'
import prisma from '../lib/prisma.js'

export default async function relatorioRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/relatorios/resumo', { preHandler: auth }, async () => {
    const [ordens, clientes, equipamentos, estoqueBaixo] = await Promise.all([
      prisma.ordemServico.findMany({ where: { ativo: true } }),
      prisma.cliente.findMany({ where: { ativo: true } }),
      prisma.equipamento.findMany({ where: { ativo: true } }),
      prisma.estoque.findMany({ where: { ativo: true, quantidade: { lte: prisma.estoque.fields.estoqueMinimo } } }),
    ])

    const fechadas = ordens.filter(o => o.status === 'Pronto' || o.status === 'Entregue')
    const faturamentoTotal = fechadas.reduce((s, o) => s + Number(o.valorTotal || 0), 0)
    const ticketMedio = fechadas.length ? faturamentoTotal / fechadas.length : 0

    const statusCounts = ordens.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return {
      totalOrdens: ordens.length,
      ordensNaFila: statusCounts['Na Fila'] || 0,
      ordensEmAnalise: statusCounts['Em Análise'] || 0,
      ordensPronto: statusCounts['Pronto'] || 0,
      ordensEntregue: statusCounts['Entregue'] || 0,
      ordensCancelado: statusCounts['Cancelado'] || 0,
      clientesAtivos: clientes.length,
      equipamentos: equipamentos.length,
      itensBaixoEstoque: estoqueBaixo.length,
      faturamentoTotal,
      ticketMedio,
    }
  })

  app.get('/relatorios/garantia-vencendo', { preHandler: auth }, async () => {
    const ordens = await prisma.ordemServico.findMany({
      where: { ativo: true, garantiaFim: { not: null } },
      include: { cliente: { select: { id: true, nome: true, telefone: true } }, equipamento: true },
    })

    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    const limite = new Date(hoje)
    limite.setDate(limite.getDate() + 30)

    const vencendo = ordens.filter(o => {
      if (!o.garantiaFim) return false
      const fim = new Date(o.garantiaFim)
      fim.setHours(0, 0, 0, 0)
      return fim >= hoje && fim <= limite
    })

    const expiradas = ordens.filter(o => {
      if (!o.garantiaFim) return false
      const fim = new Date(o.garantiaFim)
      fim.setHours(0, 0, 0, 0)
      return fim < hoje
    })

    return { vencendo, expiradas }
  })

  app.get('/relatorios/faturamento-por-periodo', { preHandler: auth }, async (request, reply) => {
    const { inicio, fim } = request.query as { inicio?: string; fim?: string }
    const dataInicio = inicio ? new Date(inicio) : new Date(new Date().setDate(new Date().getDate() - 30))
    const dataFim = fim ? new Date(fim) : new Date()

    const ordens = await prisma.ordemServico.findMany({
      where: {
        ativo: true,
        status: { in: ['Pronto', 'Entregue'] },
        atualizadoEm: { gte: dataInicio, lte: dataFim },
      },
      orderBy: { atualizadoEm: 'asc' },
    })

    const porDia = ordens.reduce((acc, o) => {
      const dia = o.atualizadoEm.toISOString().split('T')[0]
      acc[dia] = (acc[dia] || 0) + Number(o.valorTotal || 0)
      return acc
    }, {} as Record<string, number>)

    const total = Object.values(porDia).reduce((s, v) => s + v, 0)

    return { total, porDia, periodo: { inicio: dataInicio.toISOString(), fim: dataFim.toISOString() } }
  })

  app.get('/relatorios/tecnico-performance', { preHandler: auth }, async () => {
    const ordens = await prisma.ordemServico.findMany({
      where: { ativo: true, status: { in: ['Pronto', 'Entregue'] } },
      include: { tecnico: { select: { id: true, nome: true } } },
    })

    const porTecnico = ordens.reduce((acc, o) => {
      const key = o.tecnicoId
      if (!acc[key]) acc[key] = { tecnico: o.tecnico, total: 0, faturamento: 0 }
      acc[key].total++
      acc[key].faturamento += Number(o.valorTotal || 0)
      return acc
    }, {} as Record<number, { tecnico: any; total: number; faturamento: number }>)

    return Object.values(porTecnico).sort((a, b) => b.faturamento - a.faturamento)
  })
}