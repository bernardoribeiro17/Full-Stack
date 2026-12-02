// Regras de validação dos formulários de autenticação (os limites batem com backend/src/auth/dto.ts).
// Lembrete: validar no navegador melhora a experiência, mas NÃO é segurança — o backend valida de novo.

export const EMAIL_MAX = 254;
export const SENHA_MAX = 72; // limite do bcrypt
export const SENHA_MIN = 6;

// Formato básico: algo@algo.dominio, sem espaços e com TLD de pelo menos 2 letras.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Devolve a mensagem de erro do e-mail, ou string vazia se estiver válido. */
export function validarEmail(valor) {
  const email = valor.trim();
  if (!email) return 'Informe o e-mail';
  if (email.length > EMAIL_MAX) return `O e-mail deve ter no máximo ${EMAIL_MAX} caracteres`;
  if (!EMAIL_REGEX.test(email)) return 'Informe um e-mail válido (ex.: voce@exemplo.com)';
  return '';
}

/** Senha no login: só exige preenchimento e respeita o limite máximo. */
export function validarSenhaLogin(valor) {
  if (!valor) return 'Informe a senha';
  if (!valor.trim()) return 'A senha não pode conter apenas espaços';
  if (valor.length > SENHA_MAX) return `A senha deve ter no máximo ${SENHA_MAX} caracteres`;
  return '';
}

/** Senha no cadastro: mesmas regras do RegisterDto do backend. */
export function validarSenhaCadastro(valor) {
  if (!valor) return 'Informe a senha';
  if (valor.length < SENHA_MIN) return `A senha deve ter pelo menos ${SENHA_MIN} caracteres`;
  if (valor.length > SENHA_MAX) return `A senha deve ter no máximo ${SENHA_MAX} caracteres`;
  return '';
}

export function validarNome(valor) {
  if (!valor.trim()) return 'Informe o nome';
  if (valor.trim().length > 100) return 'O nome deve ter no máximo 100 caracteres';
  return '';
}
