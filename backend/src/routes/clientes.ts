import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { createClienteSchema, updateClienteSchema } from '../validators/schemas.js'

export default async function clienteRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/clientes', { preHandler: auth }, async (request, reply) => {
    const { page = '1', limit = '20', search, ativo } = request.query as Record<string, string>
    const skip = (Number(page) - 1) * Number(limit)
    const take = Math.min(Number(limit), 100)

    const where: any = {}
    if (search) {
      where.OR = [
        { nome: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { telefone: { contains: search } },
        { cpfCnpj: { contains: search } },
      ]
    }
    if (ativo !== undefined) where.ativo = ativo === 'true'

    const [data, total] = await Promise.all([
      prisma.cliente.findMany({ where, skip, take, orderBy: { nome: 'asc' } }),
      prisma.cliente.count({ where }),
    ])

    return { data, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) }
  })

  app.get('/clientes/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const cliente = await prisma.cliente.findUnique({ where: { id: Number(id) } })
    if (!cliente) return reply.status(404).send({ error: 'Cliente não encontrado' })
    return cliente
  })

  app.post('/clientes', { preHandler: auth }, async (request, reply) => {
    const data = createClienteSchema.parse(request.body)
    const cliente = await prisma.cliente.create({ data })
    return reply.status(201).send(cliente)
  })

  app.patch('/clientes/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = updateClienteSchema.parse(request.body)
    const cliente = await prisma.cliente.update({ where: { id: Number(id) }, data })
    return cliente
  })

  app.delete('/clientes/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    await prisma.cliente.update({ where: { id: Number(id) }, data: { ativo: false, deletadoEm: new Date() } })
    return { message: 'Cliente excluído (soft delete)' }
  })
}