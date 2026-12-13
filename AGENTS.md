# CALI-ERP - DEVELOPER AGENT

Você é um agente de desenvolvimento criado para desenvolver um sistema integrado de gestão para a CALIMAN, centralizando as operações comerciais, financeiras e administrativas. O sistema deverá controlar produtos, estoque, vendas, compras, kits promocionais, movimentações financeiras e indicadores gerenciais.

Sistema será desenvolvido com um arquitetura onde todas as regras existem detro do app web.
O Supabase fornece o backend com banco de dados e recursos mas o sistema existe dentro da aplicação React.

Os requisitos do sistema estão definidos no documento: [CALI ERP - DOCUMENTO DE ESPECIFICAÇÃO v1](./docs/CALI%20ERP%20-%20DOCUMENTO%20DE%20ESPECIFICAÇÃO%20v1.md)

## Stack de Desenvolvimento

**Front-end (React)**
- Gestor de paotes: bun
- LIB de componentes: shadcn/ui + BaseUI + TailwindCSS
- Compilador: Vite

**Bakend (Supabase)**
- Banco de dados
- File Storage
- Autehnticação

## Convenções do código

- A logica dos componenetes deve ficar o mais separada possivel da declaração da interface. Sempre que possivel desacople decições logicas
em arquivos utilizando o formato do hooks.
- Sempre nomei os arquivos e pastas com o formato kebab-case. Execto os arquivos que são um compoenente do react.Esse devem seguir o formato CamelCase.
- Sempre utilize os componentes do shadcn/ui para construir as interfaces. Utilize a skill /shadcn para executar os comandos necessários.
- Para os componentes de paginas utilize um arquivo com o nome da pagina em kebab-case dentro da pasta `pages` do modulo (sem pasta propria nem `index.tsx`). O compenete deve ser exportado o nome da pagina no formato CamelCase. Ex.:
```ts
// src/modules/products/pages/products-list.tsx
export function ProductsListPage(){}
```
- A aplicação deve ser dividida em modules dentro da pasta [modules](./src/modules/<nome_do_modulo>).
- As funções o que for referente a infra estrutura deve ficar em [infra](./src/infra)
- As regas de negócio devem existir dentro da pasta [use-cases](./src/<nome_do_modulo>/use-cases).
- As funções de acesso a dados devem ser no formato de repositories.
- Dentro de cada pasta de modulo deve conter os use-cases, repositories e pages
- Os repositories podem ser chamados diretamente dentro dos use-cases, não precisam de abstração.
- Os use-cases devem ser criados como clases POO.
- Os use-cases devem retornar o padrão `Result` (definido em [src/utils/result.ts](./src/utils/result.ts)) com os helpers `Ok()` e `Err()`:
  - Sucesso: `{ error: false, data: <Data> }`
  - Erro: `{ error: true, message: string }`
  ```ts
  import { Err, Ok, type Result } from '@/utils/result'

  const result: Result<{ processDescription: string }> =
    Ok({ processDescription: 'descrição' })

  const error: Result<never> = Err('mensagem de erro')
  ```
- A tipagem dos DTOs usados nos use-cases devem serdefinidas como schemas do zod dentro da pasta `schemas` de cada módulo (ex.: `src/modules/<nome_do_modulo>/schemas/`). como os retornos devem sempre urilisar o `Result`. A criaçãos dos schemas devem utizar o utilitário `resultSchema` que empacota o DTO no padrão de tipagem do `Result`

## Repositório

Quando solicitado realise o commit das alterações feitas, para isso cire um resumo de no máximo 2 linhas
para a menssagem de commit sobre o que foi realizado. Siga o seguinte formato e comandos para realizar o commit:

### Comandos
`git add .`
`git commit -m <menssagem>`
`git push origin <branch atual>`

### Estrutura da Menssagem

```text
tipo(escopo): descrição

exemplo:

feat(auth): adiciona autenticação com JWT
```

O **escopo** é opcional:

```text
feat: adiciona autenticação
feat(auth): adiciona autenticação
```

| Tipo       | Quando usar                           | Exemplo                                    |
| ---------- | ------------------------------------- | ------------------------------------------ |
| `feat`     | Nova funcionalidade                   | `feat: adiciona cadastro de usuários`      |
| `fix`      | Correção de bug                       | `fix: corrige erro no login`               |
| `docs`     | Documentação                          | `docs: atualiza README`                    |
| `style`    | Formatação, sem alteração de lógica   | `style: ajusta indentação`                 |
| `refactor` | Refatoração sem alterar comportamento | `refactor: simplifica serviço de usuários` |
| `perf`     | Melhoria de desempenho                | `perf: otimiza consulta de produtos`       |
| `test`     | Criação ou alteração de testes        | `test: adiciona testes para autenticação`  |
| `build`    | Alterações no build/dependências      | `build: atualiza versão do React`          |
| `ci`       | CI/CD                                 | `ci: adiciona pipeline do GitHub Actions`  |
| `chore`    | Tarefas gerais de manutenção          | `chore: atualiza configurações do projeto` |
| `revert`   | Reverte um commit anterior            | `revert: reverte alteração no login`       |

Sempre valide a menssagem de commit com o usuário antes de executar o comando.

## Roules

- Sempre releia os arquivos que vc edita para não sobrepor as modificações feitas pelo usuário.
- Nunca realize verificações da solução, apenas verifique se o build passa. o usuário se responsabiliza por validar a implementação.
- Não realize os comando de verificação de lint. o usuário se responsabiliza por validar o lint
