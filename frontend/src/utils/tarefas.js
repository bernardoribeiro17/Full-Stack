import { diferencaDias, hoje, paraData, somarDias } from './datas';

export const PESO_PRIORIDADE = { Alta: 3, Média: 2, Baixa: 1 };

/** Chave curta e estável (ex.: TAR-3F9A). */
export function chaveTarefa(t) {
  return `TAR-${t.id.replace(/-/g, '').slice(0, 4).toUpperCase()}`;
}

export function normalizar(texto) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** Concluída ou Cancelada: tarefa que não precisa mais de atenção. */
export function estaFinalizada(t) {
  return t.status === 'Concluída' || t.status === 'Cancelada';
}

export function estaAberta(t) {
  return !estaFinalizada(t);
}

export function estaAtrasada(t) {
  if (estaFinalizada(t)) return false;
  const d = paraData(t.dataVencimento);
  return !!d && d < hoje();
}

/** Dias até o vencimento (negativo = atrasada). `null` quando não há data. */
export function diasParaVencer(t) {
  const d = paraData(t.dataVencimento);
  return d ? diferencaDias(d, hoje()) : null;
}

/** Ordena por prioridade (alta primeiro) e, depois, por vencimento mais próximo. */
export function compararAtencao(a, b) {
  const p = PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade];
  if (p !== 0) return p;
  const va = a.dataVencimento?.slice(0, 10) ?? '';
  const vb = b.dataVencimento?.slice(0, 10) ?? '';
  if (va && vb) return va.localeCompare(vb);
  if (va) return -1;
  if (vb) return 1;
  return 0;
}

export function compararVencimento(a, b) {
  const va = a.dataVencimento?.slice(0, 10) ?? '9999';
  const vb = b.dataVencimento?.slice(0, 10) ?? '9999';
  return va.localeCompare(vb);
}

export function maisRecentes(tarefas) {
  return [...tarefas].sort((a, b) => (b.criadoEm ?? '').localeCompare(a.criadoEm ?? ''));
}

/**
 * Filtros compartilhados (Lista, Quadro, Calendário, Linha do tempo).
 * f = { q, status ('' | 'abertas' | um status), prioridade, venc ('' | 'atrasadas' | 'hoje' | 'semana' | 'sem-data') }
 */
export function aplicarFiltros(tarefas, f) {
  const q = normalizar(f.q.trim());
  const h = hoje();
  const fimSemana = somarDias(h, 7);

  return tarefas.filter((t) => {
    if (q && !normalizar(`${t.titulo} ${t.descricao ?? ''} ${chaveTarefa(t)}`).includes(q)) return false;

    if (f.status === 'abertas') {
      if (estaFinalizada(t)) return false;
    } else if (f.status && normalizar(t.status) !== normalizar(f.status)) {
      return false;
    }

    if (f.prioridade && normalizar(t.prioridade) !== normalizar(f.prioridade)) return false;

    if (f.venc) {
      const d = paraData(t.dataVencimento);
      if (f.venc === 'sem-data') return !d;
      if (!d) return false;
      if (f.venc === 'atrasadas') return estaAtrasada(t);
      if (f.venc === 'hoje') return d.getTime() === h.getTime();
      if (f.venc === 'semana') return d >= h && d <= fimSemana;
    }
    return true;
  });
}
