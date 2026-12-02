import { Transform } from 'class-transformer';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';
import { TaskPriority, TaskStatus } from '../tarefa.entity';

const aparar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

// No PATCH todo campo é opcional, mas há duas regras diferentes para `null`:
// - titulo, status e prioridade são obrigatórios no banco: se vierem, precisam ser válidos
//   (`null` é recusado com 400). O @IsOptional() deixaria o `null` passar sem validar.
// - descricao e dataVencimento aceitam `null`, que significa "limpar o campo".
const informado = (_: object, valor: unknown) => valor !== undefined;

export class AtualizarTarefaDto {
  @ValidateIf(informado)
  @Transform(aparar)
  @MaxLength(200, { message: 'O título deve ter no máximo 200 caracteres' })
  @IsNotEmpty({ message: 'Informe o título da tarefa' })
  @IsString({ message: 'Informe o título da tarefa' })
  titulo?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descricao?: string | null;

  @ValidateIf(informado)
  @IsEnum(TaskStatus, { message: `Status inválido. Use: ${Object.values(TaskStatus).join(', ')}` })
  status?: TaskStatus;

  @ValidateIf(informado)
  @IsEnum(TaskPriority, { message: `Prioridade inválida. Use: ${Object.values(TaskPriority).join(', ')}` })
  prioridade?: TaskPriority;

  // 'AAAA-MM-DD'; `null` remove a data.
  @IsOptional()
  @IsDateString()
  dataVencimento?: string | null;
}
