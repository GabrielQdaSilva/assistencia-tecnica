import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { createEstoqueSchema, updateEstoqueSchema } from '../validators/schemas.js'

export default async function estoqueRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/estoque', { preHandler: auth }, async (request, reply) => {
    const { page = '1', limit = '20', search, categoria, baixoEstoque, ativo } = request.query as Record<string, string>
    const skip = (Number(page) - 1) * Number(limit)
    const take = Math.min(Number(limit), 100)

    const where: any = {}
    if (search) {
      where.OR = [
        { nome: { contains: search, mode: 'insensitive' } },
        { descricao: { contains: search, mode: 'insensitive' } },
        { categoria: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (categoria) where.categoria = categoria
    if (baixoEstoque === 'true') where.quantidade = { lte: prisma.estoque.fields.estoqueMinimo }
    if (ativo !== undefined) where.ativo = ativo === 'true'

    const [data, total] = await Promise.all([
      prisma.estoque.findMany({ where, skip, take, orderBy: { nome: 'asc' } }),
      prisma.estoque.count({ where }),
    ])

    return { data, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) }
  })

  app.get('/estoque/baixo-estoque', { preHandler: auth }, async () => {
    const items = await prisma.estoque.findMany({
      where: { ativo: true, quantidade: { lte: prisma.estoque.fields.estoqueMinimo } },
      orderBy: { quantidade: 'asc' },
    })
    return items
  })

  app.get('/estoque/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const item = await prisma.estoque.findUnique({ where: { id: Number(id) } })
    if (!item) return reply.status(404).send({ error: 'Item não encontrado' })
    return item
  })

  app.post('/estoque', { preHandler: auth }, async (request, reply) => {
    const data = createEstoqueSchema.parse(request.body)
    const item = await prisma.estoque.create({ data })
    return reply.status(201).send(item)
  })

  app.patch('/estoque/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = updateEstoqueSchema.parse(request.body)
    const item = await prisma.estoque.update({ where: { id: Number(id) }, data })
    return item
  })

  app.delete('/estoque/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    await prisma.estoque.update({ where: { id: Number(id) }, data: { ativo: false, deletadoEm: new Date() } })
    return { message: 'Item excluído (soft delete)' }
  })
}