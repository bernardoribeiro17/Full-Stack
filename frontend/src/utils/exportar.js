import { formatarData } from './datas';
import { chaveTarefa } from './tarefas';

// Evita "injeção de fórmula" ao abrir o CSV no Excel (valores iniciados por = + - @).
function seguro(valor) {
  const v = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  return `"${v.replace(/"/g, '""')}"`;
}

export function exportarCSV(tarefas) {
  const cabecalho = ['Chave', 'Título', 'Descrição', 'Status', 'Prioridade', 'Vencimento', 'Criada em'];
  const linhas = tarefas.map((t) => [
    chaveTarefa(t),
    t.titulo,
    t.descricao ?? '',
    t.status,
    t.prioridade,
    formatarData(t.dataVencimento),
    t.criadoEm ? formatarData(t.criadoEm.slice(0, 10)) : '',
  ]);
  // BOM + ponto e vírgula: abre certo no Excel em português.
  const csv = '﻿' + [cabecalho, ...linhas].map((l) => l.map(seguro).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'tarefas.csv';
  a.click();
  URL.revokeObjectURL(url);
}
