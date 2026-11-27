import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { createMensagemSchema } from '../validators/schemas.js'

export default async function mensagemRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/mensagens', { preHandler: auth }, async (request, reply) => {
    const { page = '1', limit = '50', ordemId, lida } = request.query as Record<string, string>
    const skip = (Number(page) - 1) * Number(limit)
    const take = Math.min(Number(limit), 200)

    const where: any = {}
    if (ordemId) where.ordemId = Number(ordemId)
    if (lida !== undefined) where.lida = lida === 'true'

    const [data, total] = await Promise.all([
      prisma.mensagem.findMany({ where, skip, take, orderBy: { criadoEm: 'desc' }, include: { ordem: { select: { id: true, aparelho: true, cliente: { select: { nome: true } } } } } }),
      prisma.mensagem.count({ where }),
    ])

    return { data, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) }
  })

  app.post('/mensagens', { preHandler: auth }, async (request, reply) => {
    const data = createMensagemSchema.parse(request.body)
    const mensagem = await prisma.mensagem.create({ data, include: { ordem: { select: { id: true, aparelho: true } } } })
    return reply.status(201).send(mensagem)
  })

  app.patch('/mensagens/:id/lida', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const mensagem = await prisma.mensagem.update({ where: { id: Number(id) }, data: { lida: true } })
    return mensagem
  })
}