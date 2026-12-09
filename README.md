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
