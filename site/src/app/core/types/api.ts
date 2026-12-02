/** Auth DTOs */
export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    nome: string;
    cargo: string;
    email: string;
  };
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
}

/** Funcionário */
export interface Funcionario {
  id: number;
  nome: string;
  cargo: string;
  telefone: string;
  email: string;
  salario?: number;
  senha?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateFuncionarioRequest {
  nome: string;
  cargo: string;
  telefone?: string;
  email?: string;
  salario?: number;
  senha: string;
}

export interface UpdateFuncionarioRequest {
  nome?: string;
  cargo?: string;
  telefone?: string;
  email?: string;
  salario?: number;
  senha?: string;
  ativo?: boolean;
}

/** Cliente */
export interface Cliente {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  cpfCnpj?: string;
  tipo?: 'PF' | 'PJ';
  endereco?: string;
  cep?: string;
  cidade?: string;
  estado?: string;
  observacoes?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateClienteRequest {
  nome: string;
  email?: string;
  telefone?: string;
  cpfCnpj?: string;
  tipo?: 'PF' | 'PJ';
  endereco?: string;
  cep?: string;
  cidade?: string;
  estado?: string;
  observacoes?: string;
}

export interface UpdateClienteRequest extends Partial<CreateClienteRequest> {}

/** Equipamento */
export interface Equipamento {
  id: number;
  clienteId: number;
  clienteNome: string;
  cliente?: { id: number; nome: string };
  tipo: string;
  marca: string;
  modelo: string;
  numeroSerie?: string;
  serial?: string;
  imei?: string;
  defeito?: string;
  observacoes?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateEquipamentoRequest {
  clienteId: number;
  tipo: string;
  marca: string;
  modelo: string;
  numeroSerie?: string;
  defeito?: string;
  observacoes?: string;
}

export interface UpdateEquipamentoRequest extends Partial<CreateEquipamentoRequest> {}

/** Ordem de Serviço */
export interface OrdemServico {
  id: number;
  tecnicoId: number;
  tecnicoNome: string;
  tecnico?: { id: number; nome: string; cargo: string };
  clienteId: number;
  clienteNome: string;
  cliente?: { id: number; nome: string; telefone: string };
  equipamentoId: number;
  equipamentoNome?: string;
  equipamento?: { id: number; marca: string; modelo: string };
  aparelho: string;
  tipoAparelho: string;
  defeito: string;
  diagnostico?: string;
  diagnosticos?: string;
  solucao?: string;
  valorPecas: number;
  valorMaoObra: number;
  valorServico?: number;
  valorTotal: number;
  status: string;
  prioridade: string;
  dataEntrada: string;
  dataSaida?: string;
  tempoEstimado?: number;
  garantiaDias?: number;
  garantiaInicio?: string;
  garantiaFim?: string;
  observacoes?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
  historico?: HistoricoOS[];
  itens?: ItemOrdem[];
  mensagens?: Mensagem[];
}

export interface ItemOrdem {
  id: number;
  ordemId: number;
  estoqueId?: number;
  estoque?: { id: number; nome: string };
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  valorTotal: number;
  criadoEm: string;
}

export interface CreateOrdemRequest {
  tecnicoId: number;
  clienteId: number;
  equipamentoId: number;
  aparelho: string;
  tipoAparelho: string;
  defeito: string;
  diagnostico?: string;
  solucao?: string;
  valorPecas?: number;
  valorMaoObra?: number;
  garantiaInicio?: string;
  garantiaFim?: string;
  observacoes?: string;
  itens?: CreateItemOrdemRequest[];
}

export interface CreateItemOrdemRequest {
  estoqueId?: number;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
}

export interface UpdateOrdemRequest extends Partial<CreateOrdemRequest> {
  status?: string;
}

/** Estoque */
export interface EstoqueItem {
  id: number;
  nome: string;
  descricao?: string;
  quantidade: number;
  estoqueMinimo: number;
  valorCusto: number;
  valorVenda: number;
  categoria: string;
  fornecedor?: string;
  localizacao?: string;
  ativo: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CreateEstoqueRequest {
  nome: string;
  descricao?: string;
  quantidade: number;
  estoqueMinimo: number;
  valorCusto: number;
  valorVenda: number;
  categoria: string;
  fornecedor?: string;
  localizacao?: string;
}

export interface UpdateEstoqueRequest extends Partial<CreateEstoqueRequest> {}

/** Mensagem */
export interface Mensagem {
  id: number;
  ordemId: number;
  ordem?: { id: number; aparelho: string; cliente?: { nome: string } };
  remetente: 'tecnico' | 'cliente';
  remetenteNome: string;
  texto: string;
  lida: boolean;
  criadoEm: string;
  data: string;
}

export interface CreateMensagemRequest {
  ordemId: number;
  remetente: 'tecnico' | 'cliente';
  remetenteNome: string;
  texto: string;
}

/** Chamado */
export interface Chamado {
  id: number;
  clienteId: number;
  clienteNome: string;
  cliente?: { id: number; nome: string; telefone: string };
  equipamentoId: number;
  equipamentoNome?: string;
  equipamento?: { id: number; marca: string; modelo: string };
  ordemId?: number;
  ordem?: { id: number; status: string };
  descricao: string;
  status: string;
  observacoes?: string;
  data: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ChamadoMensagem {
  id: number;
  chamadoId: number;
  remetente: 'cliente' | 'tecnico' | 'gerente';
  remetenteNome: string;
  texto: string;
  data: string;
}

export interface CreateChamadoRequest {
  clienteId: number;
  equipamentoId: number;
  ordemId?: number;
  descricao: string;
  status?: string;
  observacoes?: string;
}

export interface UpdateChamadoRequest extends Partial<CreateChamadoRequest> {}

/** Relatórios */
export interface ResumoRelatorio {
  totalOrdens: number;
  ordensNaFila: number;
  ordensEmAnalise: number;
  ordensPronto: number;
  ordensEntregue: number;
  ordensCancelado: number;
  clientesAtivos: number;
  equipamentos: number;
  itensBaixoEstoque: number;
  faturamentoTotal: number;
  ticketMedio: number;
}

export interface GarantiaRelatorio {
  vencendo: OrdemServico[];
  expiradas: OrdemServico[];
}

export interface FaturamentoPeriodo {
  total: number;
  porDia: Record<string, number>;
  periodo: { inicio: string; fim: string };
}

export interface TecnicoPerformance {
  tecnico: { id: number; nome: string };
  total: number;
  faturamento: number;
}

/** Paginated response */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Histórico de alterações */
export interface HistoricoFuncionario {
  campo: string;
  valorAnterior: string;
  valorNovo: string;
  data: string;
  responsavel: string;
}

export interface HistoricoCliente {
  campo: string;
  valorAnterior: string;
  valorNovo: string;
  data: string;
  responsavel: string;
}

export interface HistoricoOS {
  status: string;
  data: string;
  responsavel: string;
}

/** Query params for list endpoints */
export interface ListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  [key: string]: any;
}