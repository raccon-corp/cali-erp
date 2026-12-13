# CALI-ERP

## Objetivo

Sistema integrado de gestão para a CALIMAN, centralizando as operações comerciais, financeiras e administrativas. O sistema controla produtos, estoque, vendas, compras, kits promocionais, movimentações financeiras e indicadores gerenciais, com todas as regras de negócio executadas dentro da própria aplicação web.

## Tecnologias

**Front-end**

- React 19 + TypeScript
- Vite (build e dev server)
- TailwindCSS 4
- shadcn/ui + Base UI (componentes de interface)
- React Router (roteamento)
- Zod (validação e schemas)
- PWA via `vite-plugin-pwa`

**Back-end (Supabase)**

- Banco de dados
- File Storage
- Autenticação

**Ferramentas**

- Bun (gerenciador de pacotes)
- ESLint

## Configuração do ambiente

1. Copie `.env.example` para `.env` e informe `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`.
2. Autentique o CLI do Supabase (necessário para link e geração de tipos):

```bash
bunx supabase login
bunx supabase link --project-ref <project-ref>
```

3. Comandos úteis:

```bash
bunx supabase migration new <nome>  # cria uma nova migration
bun run db:types   # gera src/infra/supabase/database.types.ts
bun run db:push    # aplica migrations no projeto remoto
bun run db:start   # sobe o Supabase local
bun run db:stop    # para o Supabase local
bun run db:reset   # recria o banco local
```

> A chave publishable é pública no bundle. A proteção dos dados depende das **RLS policies** habilitadas em cada tabela.

## Deploy

O app é publicado como site estático. A URL base e a pasta de saída do build são
controladas por `VITE_BASE` e `VITE_OUT_DIR` (padrões em [vite.config.ts](./vite.config.ts)).
O arquivo [wrangler.jsonc](./wrangler.jsonc) configura o Cloudflare para servir o
SPA (`not_found_handling: single-page-application`). O plugin `spa-fallback-404`
copia `index.html` para `404.html` apenas quando necessário (GitHub Pages).

### Cloudflare (Workers com assets estáticos)

- Build command: `bun install --frozen-lockfile && bun run build`
- Deploy command: `npx wrangler deploy`
- Output do build: `dist` (padrão)
- Variáveis de ambiente:
  - `VITE_BASE=/`
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
  - `VITE_SIGN_UP_ENABLED=false`
- O fallback das rotas do SPA vem do `wrangler.jsonc`; não use `_redirects` com regra para `/index.html` (o Cloudflare detecta loop e rejeita o deploy).

### Cloudflare Pages (projetos antigos)

- Build command: `bun install --frozen-lockfile && bun run build`
- Output directory: `dist`
- Sem `404.html` na raiz, o Pages serve `index.html` automaticamente para rotas do SPA.

### GitHub Pages

> Pages não funciona em repositório privado no plano gratuito (requer GitHub Pro/Team).

O deploy é feito pelo workflow [.github/workflows/deploy-pages.yml](./.github/workflows/deploy-pages.yml),
que dispara em push na branch `master` (ou manualmente via `workflow_dispatch`).

Configuração inicial:

1. **Settings → Pages → Source → GitHub Actions**.
2. **Settings → Secrets and variables → Actions** e crie os secrets:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SIGN_UP_TOKEN` (opcional, só se for manter o cadastro inicial ativo)
3. O `VITE_BASE` é calculado automaticamente como `/<nome-do-repositorio>/`
   (ex.: `/cali-erp/`). Para sobrescrever (ex.: repositório `<org>.github.io`, que
   serve na raiz), crie a repository variable `VITE_BASE=/`.
4. O build roda com `VITE_SIGN_UP_ENABLED=false`; a rota `/cadastro-inicial/` não é
   publicada no site. Com `VITE_BASE` diferente de `/`, o build gera o `404.html`
   que cobre o fallback das rotas do SPA.

Em qualquer host, cadastre a URL final do site em **Supabase → Authentication → URL Configuration** (Site URL e Redirect URLs).

> Variáveis `VITE_*` são embutidas no bundle público — inclusive `VITE_SIGN_UP_TOKEN`. A proteção real do cadastro deve ser feita desativando novos usuários no Supabase após o cadastro inicial.
