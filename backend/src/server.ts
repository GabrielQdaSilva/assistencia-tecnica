import 'dotenv/config'
import Fastify, { FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { authMiddleware, requireAuth } from './middleware/auth.js'
import authRoutes from './routes/auth.js'
import funcionarioRoutes from './routes/funcionarios.js'
import clienteRoutes from './routes/clientes.js'
import equipamentoRoutes from './routes/equipamentos.js'
import ordemRoutes from './routes/ordens.js'
import estoqueRoutes from './routes/estoque.js'
import mensagemRoutes from './routes/mensagens.js'
import chamadoRoutes from './routes/chamados.js'
import relatorioRoutes from './routes/relatorios.js'
import backupRoutes from './routes/backup.js'

const app: FastifyInstance = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  },
})

app.setErrorHandler(errorHandler)
app.setNotFoundHandler(notFoundHandler)

await app.register(cors, {
  origin: true,
  credentials: true,
})

await app.register(jwt, {
  secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
})

app.decorate('authMiddleware', authMiddleware)
app.decorate('requireAuth', requireAuth)

app.get('/health', async () => ({
  status: 'ok',
  servico: 'assistencia-tecnica-api',
  hora: new Date().toISOString(),
}))

await app.register(authRoutes, { prefix: '/api' })
await app.register(funcionarioRoutes, { prefix: '/api' })
await app.register(clienteRoutes, { prefix: '/api' })
await app.register(equipamentoRoutes, { prefix: '/api' })
await app.register(ordemRoutes, { prefix: '/api' })
await app.register(estoqueRoutes, { prefix: '/api' })
await app.register(mensagemRoutes, { prefix: '/api' })
await app.register(chamadoRoutes, { prefix: '/api' })
await app.register(relatorioRoutes, { prefix: '/api' })
await app.register(backupRoutes, { prefix: '/api' })

const PORT = Number(process.env.PORT) || 3000

try {
  await app.listen({ port: PORT, host: '0.0.0.0' })
  console.log(`>>> API rodando em http://localhost:${PORT}`)
  console.log(`>>> Health: http://localhost:${PORT}/health`)
} catch (err) {
  app.log.error(err)
  process.exit(1)
}

export default app