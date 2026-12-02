import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { Perfis } from '../auth/perfis';
import { UsuariosService } from './usuarios.service';

/**
 * Área administrativa. Exemplo de AUTORIZAÇÃO:
 *  - sem token ou token inválido: 401 (não sabemos quem é);
 *  - token válido de CLIENTE: 403 (sabemos quem é, mas não pode);
 *  - token válido de ADMIN: 200.
 */
@Controller('usuarios')
@UseGuards(AuthGuard)
@Perfis('ADMIN')
export class UsuariosController {
  constructor(private usuarios: UsuariosService) {}

  @Get()
  listar() {
    return this.usuarios.listarTodos();
  }
}
