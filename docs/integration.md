# Integração entre dashboard e API

Este documento descreve somente as responsabilidades do dashboard. Nenhum arquivo ou ajuste no
repositório da FastAPI é necessário para a integração atual.

## Fluxo administrativo

```text
Login → cookie HTTP-only → /api/backend/* → X-Admin-Key → FastAPI
```

As rotas `src/app/api/auth/*` criam, consultam e encerram a sessão. O token é assinado com HMAC,
possui validade de oito horas e não pode ser lido por JavaScript no navegador.

A rota `src/app/api/backend/[...path]/route.ts` funciona como uma lista positiva: somente os
endpoints administrativos usados pelo dashboard e seus respectivos métodos podem ser
encaminhados. Cabeçalhos administrativos recebidos do navegador são ignorados.

## Fluxo do dispositivo

```text
ESP32 → X-API-Key → POST /api/v1/measurements → FastAPI
```

A chave retornada no cadastro ou na rotação deve ser copiada imediatamente para o dispositivo.
O dashboard mostra a chave completa somente na resposta da operação que a gerou.

## Seleção da fonte de dados

`NEXT_PUBLIC_DATA_SOURCE=mock` mantém o sistema demonstrativo e independente da API.
`NEXT_PUBLIC_DATA_SOURCE=remote` seleciona os services remotos e exige a configuração do BFF.

O fluxo das funcionalidades permanece:

```text
Page → View → Hook → Service → Mock ou BFF → FastAPI
```

## Endpoints encaminhados pelo BFF

- gestão e consulta de dispositivos;
- consulta e agregação de medições;
- resumo do dashboard;
- saúde da API e do banco.

O envio de medições individuais e em lote não passa pelo BFF, porque pertence ao firmware e usa
uma credencial diferente da chave administrativa.

## Produção

Antes de usar dados reais, substitua o usuário configurado por um provedor de identidade ou por
autenticação de usuários no backend. Adicione autorização por empresa e dispositivo, rate
limiting, logs de auditoria e rotação periódica de segredos.

O modo remoto depende de execução do servidor Next.js, pois autenticação e proxy são Route
Handlers. Uma exportação HTML puramente estática suporta apenas o modo demonstrativo com mocks.
