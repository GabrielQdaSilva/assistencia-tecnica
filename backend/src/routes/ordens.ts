import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { createOrdemSchema, updateOrdemSchema } from '../validators/schemas.js'

export default async function ordemRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/ordens', { preHandler: auth }, async (request, reply) => {
    const { page = '1', limit = '20', status, tecnicoId, clienteId, search } = request.query as Record<string, string>
    const skip = (Number(page) - 1) * Number(limit)
    const take = Math.min(Number(limit), 100)

    const where: any = { ativo: true }
    if (status) where.status = status
    if (tecnicoId) where.tecnicoId = Number(tecnicoId)
    if (clienteId) where.clienteId = Number(clienteId)
    if (search) {
      where.OR = [
        { aparelho: { contains: search, mode: 'insensitive' } },
        { defeito: { contains: search, mode: 'insensitive' } },
        { cliente: { nome: { contains: search, mode: 'insensitive' } } },
      ]
    }

    const [data, total] = await Promise.all([
      prisma.ordemServico.findMany({
        where,
        skip,
        take,
        orderBy: { criadoEm: 'desc' },
        include: {
          tecnico: { select: { id: true, nome: true } },
          cliente: { select: { id: true, nome: true, telefone: true } },
          equipamento: { select: { id: true, marca: true, modelo: true } },
          itens: { include: { estoque: { select: { id: true, nome: true } } } },
        },
      }),
      prisma.ordemServico.count({ where }),
    ])

    return { data, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) }
  })

  app.get('/ordens/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const ordem = await prisma.ordemServico.findUnique({
      where: { id: Number(id) },
      include: {
        tecnico: { select: { id: true, nome: true, cargo: true } },
        cliente: true,
        equipamento: true,
        itens: { include: { estoque: true } },
        mensagens: { orderBy: { criadoEm: 'asc' } },
      },
    })
    if (!ordem) return reply.status(404).send({ error: 'Ordem não encontrada' })
    return ordem
  })

  app.post('/ordens', { preHandler: auth }, async (request, reply) => {
    const data = createOrdemSchema.parse(request.body)
    const { itens, ...ordemData } = data

    const ordem = await prisma.ordemServico.create({
      data: {
        ...ordemData,
        valorTotal: (ordemData.valorPecas || 0) + (ordemData.valorMaoObra || 0),
        itens: itens?.length ? {
          create: itens.map(item => ({
            ...item,
            valorTotal: item.quantidade * item.valorUnitario,
          })),
        } : undefined,
      },
      include: { tecnico: true, cliente: true, equipamento: true, itens: { include: { estoque: true } } },
    })

    return reply.status(201).send(ordem)
  })

  app.patch('/ordens/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = updateOrdemSchema.parse(request.body)

    const ordem = await prisma.ordemServico.update({
      where: { id: Number(id) },
      data: {
        ...data,
        valorTotal: data.valorPecas !== undefined || data.valorMaoObra !== undefined
          ? (data.valorPecas ?? 0) + (data.valorMaoObra ?? 0)
          : undefined,
      },
      include: { tecnico: true, cliente: true, equipamento: true },
    })
    return ordem
  })

  app.delete('/ordens/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    await prisma.ordemServico.update({
      where: { id: Number(id) },
      data: { ativo: false, deletadoEm: new Date() },
    })
    return { message: 'Ordem excluída (soft delete)' }
  })
}