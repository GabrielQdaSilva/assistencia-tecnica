import type { FastifyRequest, FastifyReply, FastifyInstance } from 'fastify'
import { verifyAccessToken, extractBearerToken, TokenPayload } from '../lib/auth.js'

declare module 'fastify' {
  interface FastifyRequest {
    user?: TokenPayload
  }
}

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const token = extractBearerToken(request.headers.authorization)
  if (!token) {
    return reply.status(401).send({ error: 'Não autorizado. Informe Authorization: Bearer <token>' })
  }

  const payload = await verifyAccessToken(token)
  if (!payload) {
    return reply.status(401).send({ error: 'Token inválido ou expirado' })
  }

  request.user = payload
}

export function requireAuth() {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    await authMiddleware(request, reply)
  }
}

export function requireRole(...allowedRoles: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    await authMiddleware(request, reply)
    if (!request.user || !allowedRoles.includes(request.user.cargo)) {
      return reply.status(403).send({ error: 'Acesso negado. Cargo insuficiente.' })
    }
  }
}

export async function optionalAuth(request: FastifyRequest, reply: FastifyReply, done: () => void) {
  const token = extractBearerToken(request.headers.authorization)
  if (token) {
    const payload = await verifyAccessToken(token)
    if (payload) request.user = payload
  }
  done()
}