import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import { PrismaClient } from './generated/prisma/client';

/**
 * Seed: cria (ou atualiza) o usuário ADMIN a partir das variáveis ADMIN_EMAIL e ADMIN_PASSWORD.
 * O cadastro pela tela sempre cria CLIENTE; o ADMIN só nasce por aqui.
 *
 *   npm run prisma:seed
 *
 * No Docker Compose e no Kubernetes ele roda sozinho quando o backend inicia.
 * Sem ADMIN_EMAIL/ADMIN_PASSWORD, não faz nada.
 */
async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const senha = process.env.ADMIN_PASSWORD;
  const nome = process.env.ADMIN_NOME?.trim() || 'Administrador';

  if (!email || !senha) {
    console.log('Seed: ADMIN_EMAIL/ADMIN_PASSWORD não definidos, nenhum administrador criado.');
    return;
  }
  if (senha.length < 6 || senha.length > 72) {
    throw new Error('Seed: ADMIN_PASSWORD deve ter entre 6 e 72 caracteres.');
  }
  if (!process.env.DATABASE_URL) throw new Error('Seed: defina DATABASE_URL.');

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    // upsert com e-mail único: seguro mesmo com várias réplicas iniciando ao mesmo tempo.
    await prisma.usuario.upsert({
      where: { email },
      create: { email, nome, senhaHash, perfil: 'ADMIN' },
      update: { senhaHash, perfil: 'ADMIN' },
    });
    console.log(`Seed: administrador ${email} pronto.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exit(1);
});
