import { config } from 'dotenv';
import { resolve } from 'path';

/**
 * Endereço do banco usado pelos testes. Vem de TEST_DATABASE_URL (variável de ambiente ou backend/.env).
 * Os testes só criam dados (usuários com e-mails aleatórios), mas mesmo assim exigimos um banco
 * separado para não encher o banco de desenvolvimento de usuários de teste.
 */
export function urlBancoTeste(): string {
  config({ path: resolve(__dirname, '..', '.env'), quiet: true });
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    throw new Error(
      'Defina TEST_DATABASE_URL apontando para um banco PostgreSQL só de testes. Exemplo:\n' +
        '  TEST_DATABASE_URL="postgresql://postgres:teste@localhost:5433/gerenciador_teste" npm run test:e2e\n' +
        'Veja a seção "Testes" do README.',
    );
  }
  if (process.env.DATABASE_URL && url === process.env.DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL não pode ser igual a DATABASE_URL: use um banco separado para os testes.');
  }
  return url;
}
