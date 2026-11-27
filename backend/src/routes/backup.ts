import type { FastifyInstance } from 'fastify'
import prisma from '../lib/prisma.js'

export default async function backupRoutes(app: FastifyInstance) {
  const auth = app.requireAuth()

  app.get('/backup/exportar', { preHandler: auth }, async (request, reply) => {
    const [
      funcionarios,
      clientes,
      equipamentos,
      ordens,
      itensOrdem,
      estoque,
      mensagens,
      chamados,
    ] = await Promise.all([
      prisma.funcionario.findMany(),
      prisma.cliente.findMany(),
      prisma.equipamento.findMany(),
      prisma.ordemServico.findMany(),
      prisma.itemOrdem.findMany(),
      prisma.estoque.findMany(),
      prisma.mensagem.findMany(),
      prisma.chamado.findMany(),
    ])

    const backup = {
      exportadoEm: new Date().toISOString(),
      versao: '2.0',
      dados: {
        funcionarios,
        clientes,
        equipamentos,
        ordens,
        itensOrdem,
        estoque,
        mensagens,
        chamados,
      },
    }

    reply.header('Content-Type', 'application/json')
    reply.header('Content-Disposition', `attachment; filename="backup-assistencia-${new Date().toISOString().split('T')[0]}.json"`)
    return backup
  })

  app.post('/backup/importar', { preHandler: auth }, async (request, reply) => {
    const { dados } = request.body as { dados: any }
    if (!dados || typeof dados !== 'object') {
      return reply.status(400).send({ error: 'Corpo inválido. Envie { dados: { ... } }' })
    }

    const tables = [
      'chamados', 'mensagens', 'itensOrdem', 'ordens',
      'equipamentos', 'estoque', 'clientes', 'funcionarios',
    ]

    await prisma.$transaction(async (tx) => {
      for (const table of tables) {
        const model = (tx as any)[table.toLowerCase()]
        if (model && dados[table]?.length) {
          await model.deleteMany()
          await model.createMany({ data: dados[table], skipDuplicates: true })
        }
      }
    })

    return { message: 'Backup restaurado com sucesso' }
  })
}