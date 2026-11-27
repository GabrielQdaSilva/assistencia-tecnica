import 'fastify'
import { TokenPayload } from './lib/auth.js'

declare module 'fastify' {
  interface FastifyInstance {
    requireAuth: () => (request: FastifyRequest, reply: FastifyReply) => Promise<void>
    authMiddleware: (request: FastifyRequest, reply: FastifyReply) => Promise<void>
  }

  interface FastifyRequest {
    user?: TokenPayload
  }
}