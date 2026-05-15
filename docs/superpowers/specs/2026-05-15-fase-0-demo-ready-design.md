# Fase 0 — Demo-ready

**Data:** 2026-05-15
**Status:** Spec aprovado pra writing-plans
**Escopo:** Destravar onboarding e UX mínima pra demo Lighthouse rodar do zero sem mexer no Supabase Dashboard.

## Contexto

App Nexia já tem MVP funcional: auth Supabase magic link, RLS multi-tenant, CRUD de clients/requests/items, geração de magic link com Resend, portal cliente em `/client/approve/[token]`. Falta: onboarding sem passos manuais no Supabase, dados de demonstração, link copiável no UI após envio, e default de status correto pra item recém-criado.

Esta é a primeira de quatro fases acordadas:

- **Fase 0** (este spec): Demo-ready
- **Fase 1**: Fechar loop operacional (audit log, reply loop questioned, notificação interna, transições de status)
- **Fase 2**: Profundidade de tabela (filtros, search, bulk, KPIs, edit/delete)
- **Fase 3**: Portal cliente robusto (PT/EN, reminder, viewed, OneDrive link, reply loop visível)

## Problemas que esta fase resolve

1. **Onboarding bloqueante.** README pede abrir Supabase Table Editor, criar `tenants`, editar `profiles.tenant_id` à mão. Ninguém fora de dev consegue logar.
2. **Tela vazia inicial.** Após login, dashboard vazio sem caminho claro de povoar.
3. **Magic link invisível.** `POST /api/requests/[id]/send` retorna `magic_url` no JSON mas UI não exibe nem copia.
4. **Status default incorreto.** [src/components/payments/NewRequestForm.tsx:65](../../../src/components/payments/NewRequestForm.tsx#L65) cria item com `status: "pending_review"`. Pula `draft`, esmaga semântica do brief (item rascunho ≠ revisão).

## Decisões de design

### D1. Onboarding via `/setup` pós-login

**Escolha:** Tela `/setup`, não trigger SQL.

**Razão:** User escolhe nome real da firma (vs trigger usando email como nome). Sem migration adicional. Risco baixo de bug em trigger SECURITY DEFINER. Reversível.

**Comportamento:**

- Middleware detecta user autenticado com `profiles.tenant_id IS NULL` e redireciona pra `/setup` (exceto rotas: `/auth`, `/api/setup`, `/client`, `/setup` em si).
- `/setup` é Server Component que valida no servidor (não confia só no middleware). Se `tenant_id` já preenchido, redireciona pra `/dashboard`.
- Form pede nome da firma. Slug derivado client-side (`lower-case-kebab`) com fallback `-2`, `-3` em conflito.
- Submit chama `POST /api/setup` (server route, service role): cria `tenants` row + `update profiles set tenant_id=..., role='admin' where id = auth.uid()`.
- Após sucesso, set cookie `nx_setup=1` (não httpOnly, expira 30 dias) pra middleware pular query de profile nas próximas requests. Cookie invalidado se desync (404/403 do dashboard).

**Trade-off conhecido:** Query extra de profile em cada request autenticada antes do cookie. Aceito — onboarding único.

### D2. Dados demo on-demand

**Escolha:** Botão "Criar dados demo" visível em `/dashboard` quando vazio.

**Razão:** Sem custo de manutenção (não roda em build/deploy). User decide se quer poluir tenant. Útil pra demo Lighthouse e pra teste pessoal pós-setup.

**Comportamento:**

- `DashboardHome.tsx` quando lista de requests é vazia: renderiza CTA "Criar dados demo" (além do "Criar pedido" normal).
- `POST /api/dev/seed` (server route, sessão usuária — RLS aplica):
  - Cria 1 `clients` row: `name="Demo Approver"`, `email="demo@example.com"`, `company="Demo Client Co"`, `country="US"`.
  - Cria 1 `approval_requests`: `title="Pagamentos exemplo — demo"`, `status="draft"`.
  - Cria 3 `payment_items` com vendor/valor/data variados, `status="draft"`.
- Idempotência: NÃO dedupe. Roda 2x = 2 sets. Mais simples que verificar.
- Endpoint exige `profile.role === 'admin'` (única função hoje, mas guarda explícita).

### D3. Magic link visível pós-envio

**Comportamento em `RequestDetail.tsx`:**

- Botão "Enviar pro cliente" já chama `POST /api/requests/[id]/send`. Resposta tem `magic_url`.
- Após sucesso, exibe banner inline na própria página (não modal) com:
  - URL completo em `<input readOnly>` selecionável
  - Botão "Copiar" (usa `navigator.clipboard.writeText`)
  - Texto: "Link enviado por email. Você também pode copiar e enviar manualmente."
- Banner persiste enquanto request status é `sent_for_approval` ou `questioned` e token não expirou. Em outro carregamento da página, regerar o banner consultando `magic_token` + `magic_token_expires_at` direto do request (sem chamar API de send de novo).
- Bonus: se token expirado, banner mostra "Link expirou em [data]" + botão "Gerar novo link" (re-chama `/send`).

### D4. Fix item default

**Mudança pontual:** [src/components/payments/NewRequestForm.tsx:65](../../../src/components/payments/NewRequestForm.tsx#L65)

```diff
- status: "pending_review",
+ status: "draft",
```

Razão: brief §12 e contexto do projeto deixam claro que item recém-criado é rascunho. `pending_review` é estado intermediário (analyst revisou docs, está pronto pra mandar). Pular `draft` apaga histórico de quem fez o quê.

Impacto: tabela `PaymentsTable` precisa exibir `draft` (já exibe via `PAYMENT_STATUS_CONFIG`). Sem migration.

## Arquitetura

```
[ user login ]
      |
      v
[ middleware ] --(no tenant_id, no nx_setup cookie)--> /setup
      |
      v
[ /setup page ] --POST /api/setup--> [ creates tenant + updates profile ] --> /dashboard
      |                                                                          |
      |                                                                          v
      |                                                                  [ DashboardHome ]
      |                                                                          |
      |                                                              (empty?) ---+--- yes ---> "Criar dados demo" button
      |                                                                          |              |
      |                                                                          |              v
      |                                                                          |        POST /api/dev/seed
      |                                                                          v
      |                                                                  [ RequestDetail ]
      |                                                                          |
      |                                                                          v
      |                                                                  POST /api/requests/[id]/send
      |                                                                          |
      |                                                                          v
      |                                                                  banner com magic_url + copiar
```

## Arquivos a tocar

| Tipo | Caminho | Mudança |
|------|---------|---------|
| novo | `src/app/setup/page.tsx` | Server Component + Client form |
| novo | `src/app/api/setup/route.ts` | POST handler service role |
| novo | `src/app/api/dev/seed/route.ts` | POST handler sessão usuária |
| novo | `src/components/setup/SetupForm.tsx` | Client component |
| novo | `src/components/payments/MagicLinkBanner.tsx` | Client component reusável |
| edit | `src/lib/supabase/middleware.ts` | Redirect pra `/setup` se sem tenant |
| edit | `src/middleware.ts` | Adicionar `/setup` no allow-list de pré-auth check |
| edit | `src/components/layout/DashboardHome.tsx` | Adicionar CTA seed quando vazio |
| edit | `src/components/payments/RequestDetail.tsx` | Renderizar `MagicLinkBanner` |
| edit | `src/components/payments/NewRequestForm.tsx` | `status: "draft"` |
| edit | `README.md` | Remover passo manual de criar tenant; documentar `/setup` |

## Tratamento de erros

- **`/setup` — slug conflict:** Tenta `slug`, `slug-2`, …, `slug-5`. Após 5 falhas, erro 409 e UI mostra "Nome já em uso, tente outro".
- **`/api/setup` — race condition:** Dois requests simultâneos do mesmo user. Idempotência via select-then-insert dentro de transação RPC, ou unique constraint em `profiles.id` (já existe — second update vira no-op). Aceitável.
- **`/api/dev/seed` — falha parcial:** Cria client, falha ao criar request → cliente órfão. Aceitável pra demo; usuário pode deletar manual. Não vale custo de transação RPC nesta fase.
- **`MagicLinkBanner` — clipboard sem suporte:** Fallback `document.execCommand('copy')` em browsers antigos. Ou só mostrar URL pra copiar à mão.
- **Middleware DB query falha:** Log + deixa passar. Não bloqueia usuário em retry de DB temporário.

## Verificação

Sem framework de testes. Checklist manual:

- [ ] Logout, login com email novo → cai em `/setup`, não `/dashboard`
- [ ] `/setup` form com nome firma → cria tenant, profile atualiza, redirect `/dashboard`
- [ ] Login subsequente com mesmo user → vai direto `/dashboard`, não passa por `/setup`
- [ ] Tentativa de acessar `/setup` com tenant já preenchido → redirect `/dashboard`
- [ ] `/dashboard` vazio → mostra botão "Criar dados demo"
- [ ] Clique "Criar dados demo" → 1 client, 1 request, 3 items aparecem
- [ ] Criar request novo via form → items nascem com status `draft` (verificar em DB)
- [ ] `RequestDetail` → botão "Enviar" → banner aparece com URL + copiar funciona
- [ ] Recarregar página → banner persiste se token válido
- [ ] Token expirado → banner mostra "Link expirou" + botão regerar
- [ ] User com tenant válido nunca passa por `/setup` em nenhum fluxo

## Fora de escopo (intencional)

- Convite de membros adicionais ao tenant (Fase futura)
- Edição de nome do tenant pós-setup (Fase 2: admin settings)
- Limpeza de dados demo (botão "Resetar tenant") — não vale o risco
- Multi-tenant switching (1 user = 1 tenant nesta versão)
- Testes automatizados (sem framework configurado; introduzir é fora de escopo)

## Dependências

- Supabase precisa estar vivo pra implementação rodar (caiu em 2026-05-15, user reativou; aguardando confirmação de estabilidade).
- Sem migrations adicionais. Schema atual ([src/lib/database.sql](../../../src/lib/database.sql)) suficiente.
