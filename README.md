# Infoluck MVP PRO (Multi-tenant)

MVP PRO de hub multi-restaurante com:
- **PWA/Web app** (Next.js App Router)
- **API NestJS** com módulos de domínio
- **PostgreSQL + Prisma**
- **Redis + BullMQ** para eventos e retries do WhatsApp Cloud API

## 1) Árvore de pastas

```txt
.
├─ apps/
│  ├─ api/
│  │  ├─ prisma/
│  │  │  ├─ schema.prisma
│  │  │  └─ seed.ts
│  │  ├─ src/
│  │  │  ├─ admin/
│  │  │  ├─ common/
│  │  │  ├─ orders/
│  │  │  ├─ public/
│  │  │  ├─ queue/
│  │  │  ├─ restaurants/
│  │  │  ├─ tenants/
│  │  │  ├─ webhooks/
│  │  │  └─ whatsapp/
│  │  └─ test/
│  └─ web/
│     └─ app/
│        ├─ admin/
│        ├─ cart/
│        ├─ checkout/
│        ├─ orders/
│        └─ r/[slug]/
├─ packages/
│  └─ shared/src/
├─ docker-compose.yml
├─ pnpm-workspace.yaml
└─ .env.example
```

## 2) Docker Compose

Suba tudo local:

```bash
docker-compose up --build
```

Serviços:
- `postgres:5432`
- `redis:6379`
- `api:3001`
- `web:3000`

## 3) Prisma schema + migrations

O schema contempla as entidades obrigatórias:
- Restaurant, OpeningHours
- AdminUser, AdminMembership (RBAC)
- MenuCategory, MenuItem, MenuOptionGroup, MenuOption
- Order, OrderAddress, OrderItem, OrderItemOption
- WhatsAppConfig
- OutboxEvent (idempotência/dedupe)
- AuditLog

### Índices implementados
- `(restaurantId, createdAt)`
- `(restaurantId, status)`
- `(code)`
- `(customerPhone, createdAt)`

> Para criar migration:

```bash
cd apps/api
pnpm prisma:migrate
pnpm prisma:seed
```

## 4) Endpoints API (Nest)

### Públicos
- `GET /public/restaurants`
- `GET /public/restaurants/:slug`
- `POST /public/orders`
- `GET /public/orders/:code`

### Admin (MVP)
- `GET /admin/:restaurantId/orders`
- `PATCH /admin/:restaurantId/orders/:code/status`
- `GET /admin/:restaurantId/menu`
- `POST /admin/:restaurantId/menu/categories`
- `POST /admin/:restaurantId/settings/whatsapp`

### WhatsApp Cloud API
- `GET /webhooks/whatsapp` (verify)
- `POST /webhooks/whatsapp` (eventos)

## 5) Frontend pages

### Public
- `/`
- `/r/[slug]`
- `/cart`
- `/checkout`
- `/orders`

### Admin
- `/admin/login`
- `/admin/[slug]`
- `/admin/[slug]/orders`
- `/admin/[slug]/menu`
- `/admin/[slug]/settings/whatsapp`

## 6) Setup rápido

```bash
pnpm install
pnpm --filter @infoluck/api prisma:generate
pnpm --filter @infoluck/api prisma:migrate
pnpm --filter @infoluck/api prisma:seed
pnpm dev
```

## Variáveis de ambiente

Copie `.env.example`:

- `DATABASE_URL`
- `REDIS_URL`
- `NEXTAUTH_SECRET`
- `API_BASE_URL`
- `APP_BASE_URL`
- `WHATSAPP_DEFAULT_VERIFY_TOKEN`
- `WHATSAPP_DEFAULT_ACCESS_TOKEN`

## WhatsApp Cloud API - webhook

1. Criar app no Meta for Developers
2. Configurar callback URL: `https://SEU_DOMINIO/webhooks/whatsapp`
3. Definir verify token igual ao `WHATSAPP_DEFAULT_VERIFY_TOKEN` (ou token por restaurante)
4. Assinar eventos de mensagem

### Exemplo de payload (entrada simplificada)

```json
{
  "entry": [
    {
      "changes": [
        {
          "value": {
            "metadata": { "phone_number_id": "123" },
            "messages": [
              { "from": "55119999", "text": { "body": "status ABC123" } }
            ]
          }
        }
      ]
    }
  ]
}
```

## Automações implementadas
- Evento `ORDER_CREATED` -> fila BullMQ -> envio WhatsApp
- Evento `ORDER_STATUS_CHANGED` -> fila BullMQ -> envio WhatsApp
- Job de atraso (30 min no mesmo status)
- Retry exponencial no envio
- Dedupe via `OutboxEvent.dedupeKey`
- Anti-spam em memória por restaurante+número (MVP)

## Segurança e arquitetura
- Multi-tenant por `restaurantId` em tabelas e consultas principais
- `TenantResolver` para resolver tenant por slug/header
- TODO: `TenantGuard` global e integração com NextAuth RBAC no backend
- Validação com `class-validator` e schemas compartilhados com `zod`
- TODO: assinatura webhook `X-Hub-Signature-256`

## Testes mínimos

```bash
pnpm --filter @infoluck/api test
```

Cobertura MVP:
- unit: `OrdersService`
- integração leve: parse webhook do WhatsApp
