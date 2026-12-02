import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma 7: a URL do banco fica aqui (e não mais no schema.prisma).
// Usada pelos comandos `prisma migrate` e `prisma studio`.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
