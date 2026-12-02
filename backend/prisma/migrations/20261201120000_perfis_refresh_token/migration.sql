-- Nomes das colunas em português, como nas aulas, e hash da senha com nome explícito.
ALTER TABLE "users" RENAME COLUMN "name" TO "nome";
ALTER TABLE "users" RENAME COLUMN "password" TO "senha_hash";
ALTER TABLE "users" RENAME COLUMN "created_at" TO "criado_em";

-- Perfis de acesso (autorização): todo usuário existente vira CLIENTE.
CREATE TYPE "Perfil" AS ENUM ('CLIENTE', 'ADMIN');
ALTER TABLE "users" ADD COLUMN "perfil" "Perfil" NOT NULL DEFAULT 'CLIENTE';

-- Refresh tokens (só o hash do token é guardado).
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "expira_em" TIMESTAMP(3) NOT NULL,
    "revogado_em" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
