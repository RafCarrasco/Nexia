# Nexia

Approval workflow for back-office firms handling foreign investors in Brazil.

## O que é

Nexia é um SaaS de workflow de aprovação de pagamentos, feito para firmas como a Lighthouse que operam contas a pagar de terceiros estrangeiros. Substitui a planilha mestre + email + OneDrive por um sistema único com rastreabilidade completa.

**Fluxo central:**
1. Equipe interna cria pedido com múltiplos itens de pagamento
2. Sistema envia email com link mágico para o cliente estrangeiro
3. Cliente acessa sem login, aprova/questiona/rejeita item por item
4. Equipe recebe notificação, processo continua para execução bancária

## Stack

- **Next.js 15** (App Router, React 19) — frontend e backend no mesmo projeto
- **TypeScript** — tipagem forte em todo o código
- **Tailwind CSS** — estilização utilitária
- **Supabase** — Postgres + Auth + Storage + magic link
- **Resend** — envio de email transacional
- **Lucide React** — ícones

## Setup local (primeira vez)

### 1. Instalar dependências

```bash
cd D:\Documents\Dev\nexia
npm install
```

### 2. Criar conta no Supabase

- Acesse https://supabase.com e crie um projeto grátis
- Região recomendada: **South America (São Paulo)**
- No SQL Editor do Supabase, cole e execute o conteúdo de `src/lib/database.sql`
- Em Project Settings → API, copie:
  - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
  - anon public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - service_role secret → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Criar conta no Resend (opcional para MVP)

- Acesse https://resend.com
- Pegue a API key em API Keys
- Cole em `RESEND_API_KEY` no `.env.local`
- O MVP funciona sem Resend — o magic link é exibido na tela em vez de enviado por email

### 4. Configurar .env.local

Edite `.env.local` e preencha os valores acima. Nunca commite esse arquivo.

### 5. Rodar o projeto

```bash
npm run dev
```

Abra http://localhost:3000

### 6. Criar primeiro usuário

- Acesse http://localhost:3000/auth/login
- Digite seu email
- Abra o link mágico que o Supabase envia
- Você será redirecionado para `/setup` — informe o nome da firma e o sistema cria o tenant e te associa como admin automaticamente
- No dashboard vazio, clique em **Criar dados demo** para popular 1 cliente + 1 pedido com 3 itens de exemplo

## Estrutura do projeto

```
src/
├── app/
│   ├── auth/login/          → página de login (magic link)
│   ├── auth/callback/       → callback do Supabase após link
│   ├── dashboard/           → área interna (após login)
│   │   ├── requests/        → pedidos de aprovação
│   │   ├── payments/        → itens de pagamento
│   │   └── clients/         → clientes cadastrados
│   ├── client/approve/[token]/  → portal do cliente (sem login)
│   └── api/
│       ├── requests/[id]/send/   → gera magic link + envia email
│       └── client/[token]/submit/ → recebe decisões do cliente
├── components/
│   ├── layout/              → Sidebar, DashboardLayout
│   ├── ui/                  → StatusBadge, EmptyState
│   ├── payments/            → Tabelas e formulários
│   └── client/              → Portal do cliente
├── lib/
│   ├── supabase/            → clients (browser, server, middleware)
│   ├── utils.ts             → helpers (formatação, status)
│   └── database.sql         → schema Postgres completo
├── types/                   → tipos TypeScript globais
└── middleware.ts            → proteção de rotas
```

## Próximos passos (depois do MVP)

- [ ] Integração com Microsoft Graph (OneDrive) para anexar docs
- [ ] Calendário regulatório (prazos SPED, eSocial, Bacen)
- [ ] Dashboard bilíngue PT/EN no portal do cliente
- [ ] Relatório executivo em PDF (power report)
- [ ] Aprovação com múltiplos níveis (CFO aprova, CEO confirma)
- [ ] Templates de pedido por cliente
- [ ] Audit log completo para compliance

## Roadmap de validação

1. **Semana 1-2**: setup local + cadastro manual de 1 cliente fictício
2. **Semana 3**: demo pro sócio da Lighthouse
3. **Semana 4-6**: ajustes baseados em feedback real
4. **Semana 7-8**: piloto gratuito com a Lighthouse
5. **Mês 3+**: expansão para 2-3 firmas similares

## Notas técnicas importantes

- **Multi-tenant via RLS**: cada firma vê só seus dados, garantido no nível do Postgres
- **Magic link expira em 14 dias**: balanceia segurança e conveniência
- **Service role key só no servidor**: nunca expor no browser
- **LGPD**: dados rodam na região de São Paulo do Supabase (recomendado no plano Pro)

---

Feito com cuidado para o caso Lighthouse.
