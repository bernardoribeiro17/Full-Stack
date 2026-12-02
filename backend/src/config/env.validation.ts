// Falha logo na inicialização (com mensagem clara) se faltar alguma variável obrigatória.
export function validarEnv(env: Record<string, unknown>) {
  const faltando: string[] = [];
  for (const chave of ['DATABASE_URL', 'JWT_SECRET']) {
    if (!env[chave] || String(env[chave]).trim() === '') faltando.push(chave);
  }
  if (faltando.length) {
    throw new Error(
      `Variáveis de ambiente obrigatórias ausentes: ${faltando.join(', ')}. ` +
        'Copie backend/.env.example para backend/.env e preencha.',
    );
  }
  if (env.TRUST_PROXY !== undefined && !/^\d+$/.test(String(env.TRUST_PROXY).trim())) {
    throw new Error('TRUST_PROXY deve ser um número inteiro (quantidade de proxies na frente da API, ex.: 1).');
  }
  // Sem unidade, a biblioteca de JWT entenderia "900" como 900 milissegundos.
  if (env.JWT_EXPIRES_IN !== undefined && !/^\d+[smhd]$/.test(String(env.JWT_EXPIRES_IN).trim())) {
    throw new Error('JWT_EXPIRES_IN deve ter número e unidade, ex.: 20s, 15m, 1h.');
  }
  if (env.REFRESH_EXPIRES_DIAS !== undefined && !/^[1-9]\d*$/.test(String(env.REFRESH_EXPIRES_DIAS).trim())) {
    throw new Error('REFRESH_EXPIRES_DIAS deve ser um número inteiro de dias (ex.: 7).');
  }
  return env;
}
