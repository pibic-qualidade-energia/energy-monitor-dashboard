# Contrato identificado no FastAPI

Prefixo: `/api/v1`.

## Saúde

- `GET /health`
- `GET /health/database`

## Dispositivos

- `POST /devices`
- `GET /devices`
- `GET /devices/{device_id}`
- `PATCH /devices/{device_id}`
- `DELETE /devices/{device_id}`
- `POST /devices/{device_id}/rotate-api-key`

Listagem: `search`, `is_active`, `page`, `page_size`, `sort_order`.

## Medições

- `POST /measurements`
- `POST /measurements/batch`
- `GET /measurements`
- `GET /measurements/aggregates`
- `GET /measurements/{measurement_id}`

Consultas usam datas ISO 8601 com fuso. Agregações aceitam `10m`, `1h` ou `1d` e um timezone IANA.

## Dashboard

- `GET /dashboard/summary`

Exige `device_id`; `start_at` e `end_at` são opcionais e, quando omitidos, a API usa as últimas 24 horas.

## Segurança

- `X-Admin-Key`: gestão e consultas administrativas.
- `X-API-Key`: envio de medições pelo dispositivo.

Essas chaves não são expostas no frontend. O BFF do Next.js injeta `X-Admin-Key` no servidor,
após validar a sessão HTTP-only. A placa continua usando `X-API-Key` diretamente na FastAPI.

## Ausências atuais

A API analisada não possui autenticação de usuários, alertas persistidos, e-mail, WhatsApp ou geração de relatórios.
