import { IsEnum, IsOptional } from 'class-validator';
import { TaskStatus, TaskPriority } from '../tarefa.entity';

export class FiltrarTarefasDto {
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  prioridade?: TaskPriority;
}
