export enum TaskStatus {
  PENDENTE = 'Pendente',
  EM_ANDAMENTO = 'Em andamento',
  CONCLUIDA = 'Concluída',
  CANCELADA = 'Cancelada',
}

export enum TaskPriority {
  BAIXA = 'Baixa',
  MEDIA = 'Média',
  ALTA = 'Alta',
}

// Formato devolvido pela API (o mesmo que o frontend espera).
export interface Tarefa {
  id: string;
  titulo: string;
  descricao: string | null;
  status: TaskStatus;
  prioridade: TaskPriority;
  dataVencimento: string | null; // 'AAAA-MM-DD'
  criadoEm: string; // ISO 8601
}
