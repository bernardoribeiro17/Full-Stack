import { reactive } from 'vue';

/**
 * Navegação simples pelo "hash" da URL, sem instalar uma biblioteca de rotas.
 * Ex.: http://localhost:5173/#/lista?status=abertas  →  rota.pagina = 'lista', rota.query = { status: 'abertas' }
 * Trocar de tela não recarrega a página, então o token que está em memória continua lá.
 */
export const rota = reactive({ pagina: '', query: {} });

function lerUrl() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [caminho, busca = ''] = hash.split('?');
  rota.pagina = decodeURIComponent(caminho || '');
  rota.query = Object.fromEntries(new URLSearchParams(busca));
}

window.addEventListener('hashchange', lerUrl);
lerUrl();

/** Endereço para usar em <a :href="...">. Ex.: link('/lista?status=abertas'). */
export function link(destino) {
  return '#' + destino;
}

/** Vai para outra tela (entra no histórico: o botão Voltar funciona). */
export function ir(destino) {
  window.location.hash = destino;
}

/** Troca a tela atual sem criar entrada no histórico. */
export function substituir(destino) {
  history.replaceState(null, '', '#' + destino);
  lerUrl(); // replaceState não dispara o evento hashchange
}

/** Atualiza só os parâmetros (?q=&status=...) da tela atual. Valores vazios são removidos. */
export function trocarQuery(novaQuery) {
  const busca = new URLSearchParams(Object.entries(novaQuery).filter(([, valor]) => valor)).toString();
  substituir(`/${rota.pagina}${busca ? `?${busca}` : ''}`);
}

/** A tela atual é exatamente este destino (mesma página e mesmos parâmetros)? */
export function estaEm(destino) {
  const [caminho, busca = ''] = destino.replace(/^\//, '').split('?');
  if (caminho !== rota.pagina) return false;
  const esperado = Object.fromEntries(new URLSearchParams(busca));
  const chaves = Object.keys(esperado);
  return chaves.length === Object.keys(rota.query).length && chaves.every((c) => rota.query[c] === esperado[c]);
}
