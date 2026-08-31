# Segurança antes da publicação

## Estado atual

- Nenhum token, chave privada ou URL autenticada foi encontrado nos arquivos do projeto.
- `.env.example` contém somente placeholders, nunca credenciais reais.
- `node_modules`, builds, caches, relatórios e arquivos temporários estão no `.gitignore`.
- O navegador não recebe `X-Admin-Key` ou `X-API-Key`.
- O BFF injeta `X-Admin-Key` somente em rotas administrativas permitidas.
- A sessão integrada usa cookie HTTP-only, `SameSite=Strict` e assinatura HMAC.
- Cabeçalhos de segurança são configurados em `next.config.ts`.

## Antes de cada push público

1. Execute uma nova busca por segredos no diretório e no histórico Git.
2. Confirme que arquivos `.env` reais continuam ignorados.
3. Revise o resultado de `git status` antes do commit.
4. Mantenha credenciais somente no servidor ou no gerenciador protegido de variáveis do ambiente.
5. Revogue imediatamente qualquer credencial que tenha sido publicada por engano.

## Antes de usar dados reais

- Substitua o usuário temporário do BFF por autenticação de usuários definitiva.
- Adicione autorização por empresa, perfil e dispositivo no servidor.
- Configure rate limiting, auditoria e rotação de credenciais.
- Adicione monitoramento de erros somente após criar o projeto correspondente e cadastrar o DSN
  como variável protegida. Não inclua DSNs ou tokens diretamente no código.
