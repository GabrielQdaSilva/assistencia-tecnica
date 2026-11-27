import { z } from 'zod'

export const createFuncionarioSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  cargo: z.string().min(2, 'Cargo é obrigatório'),
  telefone: z.string().regex(/^\d{10,11}$/, 'Telefone inválido').optional(),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  salario: z.number().positive('Salário deve ser positivo').optional(),
  senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
})

export const updateFuncionarioSchema = createFuncionarioSchema.partial().omit({ senha: true }).extend({
  senha: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').optional(),
})

export const createClienteSchema = z.object({
  nome: z.string().min(2, 'Nome é obrigatório'),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  telefone: z.string().regex(/^\d{10,11}$/, 'Telefone inválido').optional(),
  cpfCnpj: z.string().regex(/^\d{11}$|^\d{14}$/, 'CPF deve ter 11 dígitos ou CNPJ 14 dígitos').optional(),
  tipo: z.enum(['PF', 'PJ']).optional(),
  endereco: z.string().optional(),
  cep: z.string().regex(/^\d{8}$/, 'CEP inválido').optional(),
  cidade: z.string().optional(),
  estado: z.string().length(2, 'Estado deve ter 2 letras').optional(),
  observacoes: z.string().optional(),
})

export const updateClienteSchema = createClienteSchema.partial()

export const createEquipamentoSchema = z.object({
  clienteId: z.number().int().positive('Cliente ID é obrigatório'),
  tipo: z.string().min(2, 'Tipo é obrigatório'),
  marca: z.string().min(2, 'Marca é obrigatória'),
  modelo: z.string().min(2, 'Modelo é obrigatório'),
  numeroSerie: z.string().optional(),
  defeito: z.string().optional(),
  observacoes: z.string().optional(),
})

export const updateEquipamentoSchema = createEquipamentoSchema.partial().omit({ clienteId: true })

export const createOrdemSchema = z.object({
  tecnicoId: z.number().int().positive('Técnico ID é obrigatório'),
  clienteId: z.number().int().positive('Cliente ID é obrigatório'),
  equipamentoId: z.number().int().positive('Equipamento ID é obrigatório'),
  aparelho: z.string().min(2, 'Aparelho é obrigatório'),
  tipoAparelho: z.string().min(2, 'Tipo de aparelho é obrigatório'),
  defeito: z.string().min(5, 'Descreva o defeito'),
  diagnostico: z.string().optional(),
  solucao: z.string().optional(),
  valorPecas: z.number().min(0).default(0),
  valorMaoObra: z.number().min(0).default(0),
  garantiaInicio: z.string().datetime().optional().transform(v => v ? new Date(v) : undefined),
  garantiaFim: z.string().datetime().optional().transform(v => v ? new Date(v) : undefined),
  observacoes: z.string().optional(),
  itens: z.array(z.object({
    estoqueId: z.number().int().positive().optional(),
    descricao: z.string().min(2),
    quantidade: z.number().int().positive().default(1),
    valorUnitario: z.number().min(0),
  })).optional(),
})

export const updateOrdemSchema = createOrdemSchema.partial().omit({ itens: true }).extend({
  status: z.enum(['Na Fila', 'Em Análise', 'Pronto', 'Entregue', 'Cancelado']).optional(),
})

export const createEstoqueSchema = z.object({
  nome: z.string().min(2, 'Nome é obrigatório'),
  descricao: z.string().optional(),
  quantidade: z.number().int().min(0).default(0),
  estoqueMinimo: z.number().int().min(0).default(5),
  valorCusto: z.number().min(0, 'Valor de custo deve ser positivo'),
  valorVenda: z.number().min(0, 'Valor de venda deve ser positivo'),
  categoria: z.string().min(2, 'Categoria é obrigatória'),
  fornecedor: z.string().optional(),
  localizacao: z.string().optional(),
})

export const updateEstoqueSchema = createEstoqueSchema.partial()

export const createMensagemSchema = z.object({
  ordemId: z.number().int().positive('Ordem ID é obrigatório'),
  remetente: z.enum(['tecnico', 'cliente']),
  remetenteNome: z.string().min(2, 'Nome do remetente é obrigatório'),
  texto: z.string().min(1, 'Mensagem não pode ser vazia'),
})

export const createChamadoSchema = z.object({
  clienteId: z.number().int().positive('Cliente ID é obrigatório'),
  equipamentoId: z.number().int().positive('Equipamento ID é obrigatório'),
  ordemId: z.number().int().positive().optional(),
  descricao: z.string().min(5, 'Descrição é obrigatória'),
  status: z.enum(['Aberto', 'Em Andamento', 'Resolvido', 'Fechado']).default('Aberto'),
  observacoes: z.string().optional(),
})

export const updateChamadoSchema = createChamadoSchema.partial()

export const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  senha: z.string().min(1, 'Senha é obrigatória'),
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token é obrigatório'),
})

export type CreateFuncionario = z.infer<typeof createFuncionarioSchema>
export type UpdateFuncionario = z.infer<typeof updateFuncionarioSchema>
export type CreateCliente = z.infer<typeof createClienteSchema>
export type UpdateCliente = z.infer<typeof updateClienteSchema>
export type CreateEquipamento = z.infer<typeof createEquipamentoSchema>
export type UpdateEquipamento = z.infer<typeof updateEquipamentoSchema>
export type CreateOrdem = z.infer<typeof createOrdemSchema>
export type UpdateOrdem = z.infer<typeof updateOrdemSchema>
export type CreateEstoque = z.infer<typeof createEstoqueSchema>
export type UpdateEstoque = z.infer<typeof updateEstoqueSchema>
export type CreateMensagem = z.infer<typeof createMensagemSchema>
export type CreateChamado = z.infer<typeof createChamadoSchema>
export type UpdateChamado = z.infer<typeof updateChamadoSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>