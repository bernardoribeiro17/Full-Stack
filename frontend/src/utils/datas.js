const MS_DIA = 86_400_000;
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export const DIAS_SEMANA_CURTOS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export function inicioDoDia(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function hoje() {
  return inicioDoDia(new Date());
}

/** Converte 'AAAA-MM-DD' em Date local (evita o deslocamento de fuso do `new Date('AAAA-MM-DD')`). */
export function paraData(iso) {
  if (!iso) return null;
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  if (!a || !m || !d) return null;
  return new Date(a, m - 1, d);
}

export function paraISO(d) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}

export function somarDias(d, n) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

export function diferencaDias(a, b) {
  return Math.round((a.getTime() - b.getTime()) / MS_DIA);
}

export function formatarData(iso) {
  const d = paraData(iso);
  if (!d) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export function formatarDataCurta(d) {
  return `${d.getDate()} ${MESES_CURTOS[d.getMonth()]}`;
}

export function formatarMes(d) {
  const texto = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Dia (no fuso local) em que a tarefa foi criada. */
export function dataDeCriacao(criadoEm) {
  return criadoEm ? inicioDoDia(new Date(criadoEm)) : hoje();
}

/** Texto do vencimento ("Vence amanhã", "Venceu há 3 dias"...) ou null se não houver data. */
export function textoVencimento(iso, concluida = false) {
  const d = paraData(iso);
  if (!d) return null;
  if (concluida) return { texto: formatarDataCurta(d), atrasada: false };
  const dif = diferencaDias(d, hoje());
  if (dif < 0) return { texto: dif === -1 ? 'Venceu ontem' : `Venceu há ${-dif} dias`, atrasada: true };
  if (dif === 0) return { texto: 'Vence hoje', atrasada: false };
  if (dif === 1) return { texto: 'Vence amanhã', atrasada: false };
  if (dif <= 7) return { texto: `Vence em ${dif} dias`, atrasada: false };
  return { texto: `Vence ${formatarDataCurta(d)}`, atrasada: false };
}
