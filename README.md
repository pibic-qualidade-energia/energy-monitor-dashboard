# EnergiaLab — Dashboard

Dashboard do projeto EnergiaLab para monitoramento de qualidade da energia
elétrica, voltado a pequenas e médias empresas. Este repositório contém
somente o dashboard em Next.js; a API FastAPI permanece em seu próprio
projeto e é tratada aqui apenas por meio de seu contrato HTTP.

> Parte do projeto **EnergiaLab** — plataforma inteligente para
> monitoramento, análise e visualização de parâmetros de qualidade da energia
> elétrica utilizando dispositivo de baixo custo.

## Tecnologias

- Next.js (App Router)
- React e TypeScript
- Vitest, ESLint e Prettier

## Arquitetura da integração

```text
Navegador → Next.js BFF → FastAPI externa → PostgreSQL
```

O navegador nunca recebe `X-Admin-Key`. No modo integrado, o login cria uma
sessão assinada em cookie HTTP-only; somente então o BFF do dashboard
encaminha operações permitidas para a FastAPI e injeta a chave administrativa
no servidor Next.js.

O firmware não usa o dashboard nem o BFF. A placa continua enviando medições
diretamente para a FastAPI com sua própria `X-API-Key`.

## Modos de execução

### Demonstração sem API

Sem variáveis configuradas, o dashboard usa mocks centralizados:

```bash
npm ci
npm run dev
```

Acesso demonstrativo:

- e-mail: `gestor@energialab.com`;
- senha: `energia2026`.

### Integração com a API

1. Inicie a FastAPI pelo repositório próprio do backend.
2. Copie `.env.example` para `.env.local`.
3. Substitua todos os valores marcados para alteração.
4. Garanta que `BACKEND_ADMIN_API_KEY` tenha o mesmo valor de
   `ADMIN_API_KEY` no ambiente da API.
5. Execute:

```bash
npm ci
npm run dev
```

O dashboard ficará disponível em `http://localhost:3000`. A URL padrão da API
é `http://localhost:8000` e pode ser alterada por `BACKEND_API_URL`.

### Contêiner do dashboard

O `Dockerfile` empacota somente o frontend:

```bash
docker build --build-arg NEXT_PUBLIC_DATA_SOURCE=remote -t energialab-dashboard .
docker run --env-file .env -p 3000:3000 energialab-dashboard
```

Dentro de um contêiner, `BACKEND_API_URL` deve apontar para um endereço da
API alcançável a partir do contêiner. O dashboard não exige um provedor
específico, mas o modo integrado precisa de um ambiente capaz de executar o
servidor Next.js; hospedagem exclusivamente estática não executa o BFF.

## Variáveis

| Variável | Exposição | Finalidade |
| --- | --- | --- |
| `NEXT_PUBLIC_DATA_SOURCE` | pública | seleciona `mock` ou `remote` |
| `BACKEND_API_URL` | servidor | endereço da FastAPI externa |
| `BACKEND_ADMIN_API_KEY` | servidor | chave administrativa injetada pelo BFF |
| `AUTH_SESSION_SECRET` | servidor | assina o cookie de sessão |
| `AUTH_USER_EMAIL` | servidor | usuário temporário do dashboard |
| `AUTH_USER_PASSWORD` | servidor | senha temporária do dashboard |
| `AUTH_USER_NAME` | servidor | nome exibido para o usuário configurado |

Segredos nunca devem usar o prefixo `NEXT_PUBLIC`.

## Estrutura

```text
src/app/             páginas, layouts e Route Handlers do Next.js
src/app/api/         autenticação temporária e BFF
src/features/        módulos funcionais, hooks, services, types e mocks
src/components/      componentes compartilhados, layout e gráficos
src/lib/server/      configuração e sessão exclusivas do servidor
tests/               testes do dashboard
docs/                arquitetura, segurança e contrato analisado da API
```

Consulte [Integração](docs/integration.md), [Arquitetura](docs/architecture.md),
[Contrato da API](docs/api-contract.md) e [Segurança](docs/security.md).

## Validação

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

## Limitações atuais

- A FastAPI analisada não possui usuários; a sessão do BFF é temporária e
  configurada por variáveis de ambiente.
- Alertas por e-mail ou WhatsApp ainda não possuem endpoints no backend.
- Relatórios continuam sendo gerados na interface.
- O modelo de anomalias pode retornar `not_evaluated` quando não houver
  avaliação disponível.

## Repositórios do projeto

- [energy-monitor-backend](https://github.com/pibic-qualidade-energia/energy-monitor-backend) — API FastAPI
- [energy-monitor-simulator](https://github.com/pibic-qualidade-energia/energy-monitor-simulator) — simulador da placa ESP32
- [energy-monitor-dashboard](https://github.com/pibic-qualidade-energia/energy-monitor-dashboard) — dashboard em Next.js (este repositório)

## Sobre o projeto

Projeto de iniciação científica (PIBIC) **“Plataforma inteligente para
monitoramento, análise e visualização de parâmetros de qualidade da energia
elétrica utilizando dispositivo de baixo custo”**, desenvolvido no Centro
Universitário Católica do Tocantins (UniCatólica-TO), em Palmas-TO, com
vigência de 2025 a 2026.

- Orientador: Neuton Pereira Melo Junior
- Linha de pesquisa: Engenharia de Software

## Licença

MIT — veja o arquivo [LICENSE](LICENSE).
