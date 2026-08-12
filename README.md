# EnergiaLab Web

Frontend React, TypeScript e Next.js para monitoramento de qualidade da energia em pequenas e
médias empresas. A aplicação utiliza o App Router e não depende de uma plataforma de hospedagem
específica.

## Requisitos

- Node.js 22
- npm 10 ou superior

## Execução demonstrativa

```bash
npm install
npm run dev
```

A aplicação ficará disponível em `http://localhost:3000`.

### Acesso demonstrativo

- E-mail: `gestor@energialab.com`
- Senha: `energia2026`

A autenticação é temporária, executada somente no frontend e não constitui uma barreira de
segurança para dados reais.

## Execução em produção

Em qualquer ambiente com suporte a um processo Node.js persistente:

```bash
npm ci
npm run build
npm run start
```

O ambiente de hospedagem deve fornecer Node.js 22, variáveis de ambiente, HTTPS e gerenciamento
do processo. Contêiner, proxy reverso ou adaptador serverless são responsabilidades da camada de
implantação e não estão acoplados ao código da aplicação.

Este projeto não está configurado como exportação totalmente estática. Hospedagens que aceitam
somente arquivos HTML, CSS e JavaScript exigem avaliação e adaptação das rotas dinâmicas e dos
cabeçalhos definidos pelo Next.js.

## Validação

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Para aplicar a formatação automática, use `npm run format`.

## Organização

O projeto usa módulos por funcionalidade e separação inspirada em MVVM:

```text
Page → View → Hook (ViewModel) → Service → Mock atual ou API futura
```

- `src/app`: rotas, layouts e limites de erro do Next.js;
- `src/features`: autenticação, dashboard, dispositivos, medições e monitoramento;
- `src/components`: componentes visuais compartilhados;
- `src/lib`: infraestrutura de API e tratamento de erros;
- `tests`: testes automatizados.

Consulte [Arquitetura](docs/architecture.md) e [Contrato da API](docs/api-contract.md).

## Variáveis de ambiente

Copie `.env.example` para `.env.local` quando precisar alterar a URL pública da API:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

Chaves administrativas e chaves de dispositivos nunca devem usar o prefixo `NEXT_PUBLIC` nem
ser enviadas diretamente pelo navegador.

## Integração futura

O modo atual utiliza mocks compatíveis com a API FastAPI analisada. Antes da integração real,
implemente autenticação de usuários e um BFF seguro. Depois, substitua os services mock pelos
services remotos já tipados em cada feature.

Consulte também a [lista de segurança antes da publicação](docs/security.md).
