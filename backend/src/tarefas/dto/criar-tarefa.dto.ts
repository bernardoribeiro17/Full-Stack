import { Transform } from 'class-transformer';
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { TaskStatus, TaskPriority } from '../tarefa.entity';

const aparar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CriarTarefaDto {
  @Transform(aparar)
  @IsString()
  @IsNotEmpty({ message: 'Informe o título da tarefa' })
  @MaxLength(200)
  titulo: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  descricao?: string;

  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  prioridade?: TaskPriority;

  // 'AAAA-MM-DD'.
  @IsOptional()
  @IsDateString()
  dataVencimento?: string;
}
