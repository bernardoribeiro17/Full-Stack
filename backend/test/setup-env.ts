import { urlBancoTeste } from './banco-teste';

// Roda antes de cada arquivo de teste, antes de a aplicação ler as variáveis.
// O ConfigModule não sobrescreve o que já está em process.env, então estes valores valem mais que o .env.
process.env.DATABASE_URL = urlBancoTeste();
process.env.JWT_SECRET = 'segredo-so-para-os-testes';
// Mesma configuração do Docker Compose/Kubernetes: a API atrás de um proxy (o nginx).
process.env.TRUST_PROXY = '1';
process.env.JWT_EXPIRES_IN = '15m';
