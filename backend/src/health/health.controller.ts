import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';

@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  // Prontidão (readinessProbe): a API está pronta para receber tráfego, inclusive com o banco no ar.
  @Get()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', banco: 'ok' };
    } catch {
      throw new ServiceUnavailableException({ status: 'erro', banco: 'indisponível' });
    }
  }

  // Vida (livenessProbe): só diz que o processo está respondendo. Não consulta o banco de propósito:
  // se o Postgres cair, reiniciar a API não resolve nada e só causaria reinícios em loop.
  @Get('live')
  live() {
    return { status: 'ok' };
  }
}
