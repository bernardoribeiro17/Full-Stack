import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

// Validação no frontend melhora a experiência, mas não é segurança: qualquer pessoa pode chamar a API
// sem passar pela tela. Por isso o backend valida tudo de novo (ValidationPipe + estes DTOs).

const aparar = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const minusculo = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value);

export class RegisterDto {
  @Transform(aparar)
  @IsString()
  @IsNotEmpty({ message: 'Informe o nome' })
  @MaxLength(100)
  nome: string;

  @Transform(minusculo)
  @IsEmail({}, { message: 'E-mail inválido' })
  @MaxLength(254)
  email: string;

  // 72 bytes é o limite do bcrypt: acima disso o restante da senha seria ignorado.
  @IsString()
  @MinLength(6, { message: 'A senha deve ter pelo menos 6 caracteres' })
  @MaxLength(72, { message: 'A senha deve ter no máximo 72 caracteres' })
  senha: string;
}

// Os decoradores rodam de baixo para cima: a regra mais básica (campo preenchido) fica por último
// para que a sua mensagem seja a primeira da lista devolvida ao frontend.
export class LoginDto {
  @Transform(minusculo)
  @MaxLength(254, { message: 'O e-mail deve ter no máximo 254 caracteres' })
  @IsEmail({}, { message: 'E-mail inválido' })
  @IsNotEmpty({ message: 'Informe o e-mail' })
  @IsString({ message: 'Informe o e-mail' })
  email: string;

  // No login a senha só precisa ser uma string não vazia.
  @MaxLength(72, { message: 'A senha deve ter no máximo 72 caracteres' })
  @IsNotEmpty({ message: 'Informe a senha' })
  @IsString({ message: 'Informe a senha' })
  senha: string;
}
