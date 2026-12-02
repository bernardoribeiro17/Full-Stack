export function slug(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '-');
}

/** Cor (severity) da Tag do PrimeVue para cada status. */
export const SEVERIDADE_STATUS = {
  Pendente: 'secondary',
  'Em andamento': 'warn',
  Concluída: 'success',
  Cancelada: 'danger',
};

/** Cor (severity) da Tag do PrimeVue para cada perfil. */
export const SEVERIDADE_PERFIL = {
  ADMIN: 'info',
  CLIENTE: 'success',
};
