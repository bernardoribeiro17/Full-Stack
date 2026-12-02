export function slug(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '-');
}

export function classeBadgeStatus(status) {
  return `badge badge-status-${slug(status)}`;
}
