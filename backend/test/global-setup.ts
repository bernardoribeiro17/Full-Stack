import { execSync } from 'child_process';
import { resolve } from 'path';
import { urlBancoTeste } from './banco-teste';

// Roda uma vez antes de todos os testes: cria/atualiza as tabelas no banco de testes.
export default function globalSetup() {
  const url = urlBancoTeste();
  execSync('npx prisma migrate deploy', {
    cwd: resolve(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'inherit',
  });
}
