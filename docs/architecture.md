# Arquitetura do frontend

O código segue módulos por funcionalidade, com separação inspirada em MVVM:

- Model: `types.ts`, `services/` e `mocks/` dentro de cada feature;
- ViewModel: hooks responsáveis por filtros e estados assíncronos;
- View: páginas em `src/app`, componentes de feature e componentes compartilhados.

Fluxo atual:

```text
Page → View → Hook → Service mock → dados simulados
```

Fluxo integrado:

```text
Page → View → Hook → Service remoto → BFF com sessão → FastAPI
```

## Responsabilidades

- `src/app`: roteamento, layouts, metadata e limites `loading`, `error` e `not-found`;
- `src/features/auth`: sessão demonstrativa e contrato de autenticação futura;
- `src/features/dashboard`: resumo, indicadores, filtros e séries do dashboard;
- `src/features/devices`: listagem, cadastro e detalhes de dispositivos;
- `src/features/measurements`: consulta, detalhes e agregações de medições;
- `src/features/monitoring`: telas analíticas e operacionais em arquivos independentes;
- `src/components`: componentes compartilhados, shell e integração com ECharts;
- `src/lib`: cliente HTTP, erros normalizados e infraestrutura transversal;
- `src/utils`: funções puras de formatação;
- `tests`: testes de componentes, hooks, serviços e transformações.

As Views não importam mocks diretamente. O service selecionado pelo hook é o único ponto que
conhece a origem temporária dos dados. Assim, a troca por API não exige reescrever a interface.

Telas extensas foram separadas por responsabilidade. O dashboard possui componentes próprios
para filtros, conteúdo e opções dos gráficos. As telas operacionais de monitoramento também
vivem em arquivos independentes.

## Autenticação

No modo mock, a sessão fica em `sessionStorage`. No modo remoto, o Next.js cria um cookie
HTTP-only assinado e protege o BFF. A FastAPI ainda não possui usuários e deverá receber
autenticação e autorização próprias antes do uso definitivo em produção.

## Rotas e implantação

O Next.js App Router descobre as páginas diretamente em `src/app`. O projeto usa os comandos
oficiais `next dev`, `next build` e `next start`, sem adaptadores de plataforma.

A aplicação pode ser executada em qualquer infraestrutura capaz de manter um processo Node.js
compatível. Particularidades de contêiner, proxy, funções serverless ou observabilidade devem
ficar na camada de implantação, preservando o código da aplicação independente do fornecedor.
