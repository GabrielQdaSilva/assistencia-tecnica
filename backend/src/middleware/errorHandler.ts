import type { FastifyError, FastifyRequest, FastifyReply } from 'fastify'
import { ZodError } from 'zod'
import { PrismaClientKnownRequestError } from '@prisma/client'

export function errorHandler(error: FastifyError, request: FastifyRequest, reply: FastifyReply) {
  request.log.error({ err: error }, 'Request error')

  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: 'Dados inválidos',
      details: error.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
    })
  }

  if (error instanceof PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = (error.meta?.target as string[])?.join(', ') || 'campo'
      return reply.status(409).send({ error: `${target} já existe` })
    }
    if (error.code === 'P2025') {
      return reply.status(404).send({ error: 'Registro não encontrado' })
    }
  }

  if (error.statusCode) {
    return reply.status(error.statusCode).send({ error: error.message })
  }

  return reply.status(500).send({ error: 'Erro interno do servidor' })
}

export function notFoundHandler(request: FastifyRequest, reply: FastifyReply) {
  return reply.status(404).send({ error: 'Rota não encontrada' })
}