import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { hashPassword } from '../lib/auth.js'
import { createFuncionarioSchema, updateFuncionarioSchema } from '../validators/schemas.js'

export default async function funcionarioRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/funcionarios', { preHandler: auth }, async (request, reply) => {
    const { page = '1', limit = '20', search, cargo, ativo } = request.query as Record<string, string>
    const skip = (Number(page) - 1) * Number(limit)
    const take = Math.min(Number(limit), 100)

    const where: any = {}
    if (search) {
      where.OR = [
        { nome: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ]
    }
    if (cargo) where.cargo = cargo
    if (ativo !== undefined) where.ativo = ativo === 'true'

    const [data, total] = await Promise.all([
      prisma.funcionario.findMany({ where, skip, take, orderBy: { nome: 'asc' }, select: { id: true, nome: true, cargo: true, telefone: true, email: true, salario: true, ativo: true, criadoEm: true } }),
      prisma.funcionario.count({ where }),
    ])

    return { data, total, page: Number(page), limit: take, totalPages: Math.ceil(total / take) }
  })

  app.get('/funcionarios/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const funcionario = await prisma.funcionario.findUnique({
      where: { id: Number(id) },
      select: { id: true, nome: true, cargo: true, telefone: true, email: true, salario: true, ativo: true, criadoEm: true, atualizadoEm: true },
    })
    if (!funcionario) return reply.status(404).send({ error: 'Funcionário não encontrado' })
    return funcionario
  })

  app.post('/funcionarios', { preHandler: auth }, async (request, reply) => {
    const data = createFuncionarioSchema.parse(request.body)
    const senhaHash = await hashPassword(data.senha)

    const funcionario = await prisma.funcionario.create({
      data: { ...data, senhaHash },
      select: { id: true, nome: true, cargo: true, telefone: true, email: true, salario: true, ativo: true, criadoEm: true },
    })
    return reply.status(201).send(funcionario)
  })

  app.patch('/funcionarios/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    const data = updateFuncionarioSchema.parse(request.body)

    const updateData: any = { ...data }
    if (data.senha) {
      updateData.senhaHash = await hashPassword(data.senha)
      delete updateData.senha
    }

    const funcionario = await prisma.funcionario.update({
      where: { id: Number(id) },
      data: updateData,
      select: { id: true, nome: true, cargo: true, telefone: true, email: true, salario: true, ativo: true, criadoEm: true, atualizadoEm: true },
    })
    return funcionario
  })

  app.delete('/funcionarios/:id', { preHandler: auth }, async (request, reply) => {
    const { id } = request.params as { id: string }
    await prisma.funcionario.update({
      where: { id: Number(id) },
      data: { ativo: false, deletadoEm: new Date() },
    })
    return { message: 'Funcionário excluído (soft delete)' }
  })
}