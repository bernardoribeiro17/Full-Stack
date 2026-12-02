import { Module } from '@nestjs/common';
import { TarefasController } from './tarefas.controller';
import { TarefasService } from './tarefas.service';

@Module({
  providers: [TarefasService],
  controllers: [TarefasController],
})
export class TarefasModule {}
