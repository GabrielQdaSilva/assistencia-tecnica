import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { createEquipamentoSchema, updateEquipamentoSchema } from '../validators/schemas.js'

export default async function equipamentoRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/equipamentos', { preHandler: auth }, async (request, reply) => {
    const { page = '1', limit = '20', search, clienteId, ativo } = request.query as Record<string, string>
    const skip = (Number(page) - 1) * Number(limit)
    const take = Math.min(Number(limit), 100)

    const where: any = {}
    if (search) {
      where.OR = [
        { tipo: { contains: search, mode: 'insensitive' } },
        { marca: { contains: search, mode: 'insensitive' } },
        { modelo: { contains: search, mode: 'insensitive' } },
        { numeroSerie: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (clienteId) where.clienteId = Number(clienteId)
    if (ativo !== undefined) where.ativo = ativo === 'true'

    const [data, total] = await Promise.all([
      prisma.equipamento.findMany({ where, skip, take, orderBy: { criadoEm: 'desc' }, include: { cliente: { select: { id: true, nome: true } } } }),
      prisma.equipamento.count({ where }),
    ])

    return { data, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) }
  })

  app.get('/equipamentos/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const equipamento = await prisma.equipamento.findUnique({
      where: { id: Number(id) },
      include: { cliente: true, ordens: { take: 5, orderBy: { criadoEm: 'desc' } } },
    })
    if (!equipamento) return reply.status(404).send({ error: 'Equipamento não encontrado' })
    return equipamento
  })

  app.post('/equipamentos', { preHandler: auth }, async (request, reply) => {
    const data = createEquipamentoSchema.parse(request.body)
    const equipamento = await prisma.equipamento.create({ data, include: { cliente: true } })
    return reply.status(201).send(equipamento)
  })

  app.patch('/equipamentos/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = updateEquipamentoSchema.parse(request.body)
    const equipamento = await prisma.equipamento.update({ where: { id: Number(id) }, data, include: { cliente: true } })
    return equipamento
  })

  app.delete('/equipamentos/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    await prisma.equipamento.update({ where: { id: Number(id) }, data: { ativo: false, deletadoEm: new Date() } })
    return { message: 'Equipamento excluído (soft delete)' }
  })
}