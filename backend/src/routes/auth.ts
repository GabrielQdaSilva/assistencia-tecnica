import type { FastifyInstance } from 'fastify'
import { z } from 'zod'
import prisma from '../lib/prisma.js'
import { hashPassword, verifyPassword, createAccessToken, createRefreshToken, verifyRefreshToken } from '../lib/auth.js'
import { loginSchema, refreshTokenSchema } from '../validators/schemas.js'

export default async function authRoutes(app: FastifyInstance) {
  app.post('/auth/login', async (request, reply) => {
    const { email, senha } = loginSchema.parse(request.body)

    const funcionario = await prisma.funcionario.findUnique({
      where: { email },
    })

    if (!funcionario || !funcionario.ativo) {
      return reply.status(401).send({ error: 'Credenciais inválidas' })
    }

    const valid = await verifyPassword(senha, funcionario.senhaHash)
    if (!valid) {
      return reply.status(401).send({ error: 'Credenciais inválidas' })
    }

    const payload = {
      sub: String(funcionario.id),
      id: funcionario.id,
      email: funcionario.email!,
      cargo: funcionario.cargo,
    }

    const accessToken = await createAccessToken(payload)
    const refreshToken = await createRefreshToken(payload)

    return { accessToken, refreshToken, user: { id: funcionario.id, nome: funcionario.nome, cargo: funcionario.cargo, email: funcionario.email } }
  })

  app.post('/auth/refresh', async (request, reply) => {
    const { refreshToken } = refreshTokenSchema.parse(request.body)

    const payload = await verifyRefreshToken(refreshToken)
    if (!payload) {
      return reply.status(401).send({ error: 'Refresh token inválido ou expirado' })
    }

    const funcionario = await prisma.funcionario.findUnique({
      where: { id: payload.id },
    })

    if (!funcionario || !funcionario.ativo) {
      return reply.status(401).send({ error: 'Usuário não encontrado ou inativo' })
    }

    const newPayload = {
      sub: String(funcionario.id),
      id: funcionario.id,
      email: funcionario.email!,
      cargo: funcionario.cargo,
    }

    const accessToken = await createAccessToken(newPayload)
    const newRefreshToken = await createRefreshToken(newPayload)

    return { accessToken, refreshToken: newRefreshToken }
  })

  app.get('/auth/me', { preHandler: app.authMiddleware }, async (request, reply) => {
    const funcionario = await prisma.funcionario.findUnique({
      where: { id: request.user!.id },
      select: { id: true, nome: true, cargo: true, email: true, telefone: true, salario: true, ativo: true, criadoEm: true },
    })

    if (!funcionario) {
      return reply.status(404).send({ error: 'Usuário não encontrado' })
    }

    return funcionario
  })
}