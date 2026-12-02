/** Erro de uma resposta HTTP da API (status 4xx/5xx), com a mensagem enviada pelo backend. */
export class ErroApi extends Error {
  constructor(status, mensagem) {
    super(mensagem);
    this.status = status;
  }
}

/** Monta um ErroApi a partir da resposta. O NestJS devolve { message: 'texto' } ou { message: ['texto', ...] }. */
export async function erroDaResposta(resposta) {
  let mensagem = '';
  try {
    const corpo = await resposta.json();
    mensagem = Array.isArray(corpo?.message) ? corpo.message[0] : corpo?.message;
  } catch {
    // corpo vazio ou não é JSON
  }
  return new ErroApi(resposta.status, mensagem || `Erro ${resposta.status}`);
}

/** Mensagem amigável para mostrar na tela. */
export function mensagemErro(erro, padrao) {
  if (erro instanceof ErroApi) return erro.message || padrao;
  return padrao;
}
