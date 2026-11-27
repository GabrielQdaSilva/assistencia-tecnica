import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { createChamadoSchema, updateChamadoSchema } from '../validators/schemas.js'

export default async function chamadoRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/chamados', { preHandler: auth }, async (request, reply) => {
    const { page = '1', limit = '20', status, clienteId, search } = request.query as Record<string, string>
    const skip = (Number(page) - 1) * Number(limit)
    const take = Math.min(Number(limit), 100)

    const where: any = {}
    if (status) where.status = status
    if (clienteId) where.clienteId = Number(clienteId)
    if (search) {
      where.OR = [
        { descricao: { contains: search, mode: 'insensitive' } },
        { cliente: { nome: { contains: search, mode: 'insensitive' } } },
      ]
    }

    const [data, total] = await Promise.all([
      prisma.chamado.findMany({
        where,
        skip,
        take,
        orderBy: { data: 'desc' },
        include: {
          cliente: { select: { id: true, nome: true, telefone: true } },
          equipamento: { select: { id: true, marca: true, modelo: true } },
          ordem: { select: { id: true, status: true } },
        },
      }),
      prisma.chamado.count({ where }),
    ])

    return { data, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) }
  })

  app.get('/chamados/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const chamado = await prisma.chamado.findUnique({
      where: { id: Number(id) },
      include: { cliente: true, equipamento: true, ordem: true },
    })
    if (!chamado) return reply.status(404).send({ error: 'Chamado não encontrado' })
    return chamado
  })

  app.post('/chamados', { preHandler: auth }, async (request, reply) => {
    const data = createChamadoSchema.parse(request.body)
    const chamado = await prisma.chamado.create({ data, include: { cliente: true, equipamento: true } })
    return reply.status(201).send(chamado)
  })

  app.patch('/chamados/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = updateChamadoSchema.parse(request.body)
    const chamado = await prisma.chamado.update({ where: { id: Number(id) }, data, include: { cliente: true, equipamento: true } })
    return chamado
  })

  app.delete('/chamados/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    await prisma.chamado.update({ where: { id: Number(id) }, data: { deletadoEm: new Date() } })
    return { message: 'Chamado excluído (soft delete)' }
  })
}