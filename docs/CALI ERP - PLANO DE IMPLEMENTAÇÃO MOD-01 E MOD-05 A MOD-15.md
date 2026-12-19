# Plano de implementação — MOD-01 e MOD-05 a MOD-15

## Decisões fechadas

- **Escopo:** todos os módulos restantes, incluindo **MOD-01 (Dashboard)** e **MOD-05 (Compras e fornecedores)**, além de MOD-06 a MOD-15.
- **Consistência transacional (RN-030):** operações críticas usam funções RPC no Supabase para commit atômico. As regras de negócio continuam validadas nos use-cases da aplicação; a RPC recebe o payload já calculado e grava todas as tabelas envolvidas atomicamente, validando invariantes.
- **Usuários/permissões:** sem cadastro de usuários e sem perfis/permissões. O cadastro continua manual pela URL existente. Usuário único/tipo único.
  - MOD-14 fica reduzido a **histórico de atividades/auditoria** e controle de sessão básico via Supabase Auth.
- **PDV:** online, sem leitor dedicado, busca manual por nome/SKU/código de barras; comprovante por impressão do navegador/PDF.
- **Backup/restauração:** fora do escopo. A aba de backup não será criada.
- **Regras de negócio:**
  - Kit virtual baixa componentes.
  - Promoções: quantidade, combo e “leve X pague Y”, sem empilhamento por padrão.
  - Devoluções parciais por item e estorno conforme escolha no ato.
  - Caixa vinculado a local e conta financeira.
  - Taxa de cartão registrada na venda e reconhecida na liquidação.
  - Conciliação de cartão manual.
  - Juros/multa configuráveis na empresa.
  - DRE com padrão por competência e opção por caixa.
  - Clientes com segmentação manual + indicadores calculados.
  - Tributação reaproveitando impostos por variação, sem cálculo fiscal complexo.
  - Fiscal apenas como preparação/estrutura.

---

## 1. Fase 0 — Fundação compartilhada

Executada pelo agente principal antes dos subagentes.

### 1.1 Banco e RPCs

- Criar migrations para todas as tabelas dos módulos 01–15 ainda inexistentes, com timestamps reservados.
- Ajustar constraints, enums, índices e RLS.
- Criar as funções RPC críticas:
  - `confirm_sale` — cria venda confirmada, itens, componentes, pagamentos, movimentos de estoque, recebíveis e lançamentos financeiros.
  - `cancel_sale` — estorna estoque, financeiro e recebíveis.
  - `register_sale_return` — devolução total/parcial, componentes, estoque e estorno financeiro.
  - `receive_purchase` — recebimento parcial/integral, entrada de estoque, custo médio, custo do produto, histórico de preço e geração de contas a pagar.
  - `approve_inventory_count` — aprova divergências e gera movimentos de inventário.
  - `settle_payable` — pagamento de parcela com juros/multa/desconto e lançamento financeiro.
  - `settle_receivable` — recebimento de parcela e lançamento financeiro.
  - `settle_card_receivable` — liquidação/conciliação de recebível de cartão.
  - `close_cash_session` — fechamento com conferência e lançamento da diferença.
- As RPCs recebem payload estruturado montado pelos use-cases, validam invariantes e garantem atomicidade. Regras de negócio permanecem no app.
- Regenerar `src/infra/supabase/database.types.ts` após migrations/RPCs.

### 1.2 Infraestrutura e UI compartilhada

- Helpers de auditoria para RN-026.
- Helpers financeiros: arredondamento, juros/multa, parcelas, períodos.
- Helpers de documentos: CPF/CNPJ, telefone, CEP.
- Geração de códigos/sequências.
- Infra de exportação XLSX/CSV e PDF via impressão.
- Componentes compartilhados: `StatCard`/indicadores, filtro de período, `ConfirmDialog`, `ExportMenu`, layout de impressão.
- Charts do dashboard/relatórios usando componentes shadcn chart/recharts.
- Rotas e sidebar scaffoldadas com placeholders; subagentes não editam `router.tsx` nem `app-sidebar.tsx`.
- Nova rota inicial: `/dashboard` passa a ser o índice em vez de `/produtos`.

### 1.3 Sidebar

- Produtos, Preços, Estoque, Compras
- Vendas: Vendas, PDV, Caixa
- Kits e promoções: Kits, Promoções
- Financeiro: Fluxo de caixa, Contas a pagar, Contas a receber
- Clientes
- Inventário
- Relatórios
- Configurações
- Auditoria

### 1.4 Decisões de design preservadas

- `PageHeader` com título em caixa alta e barra lateral primária.
- Listas com filtros em `bg-secondary/40`, tabelas compactas, paginação, `Skeleton`, `Alert` de erro com retry e `Empty`.
- Abas viram `Select` automaticamente no mobile.
- Formulários horizontais em grid, com `CurrencyInput`, `DecimalInput` e `IntegerInput`.
- Páginas complexas em rota própria; cadastros simples em dialog/sheet.
- Toasts coloridos por tipo, badges arredondadas, layout responsivo e header mobile com logo.
- `AppLayout` limita o conteúdo a `max-w-6xl`; o PDV terá exceção de largura.

---

## 2. Módulos no escopo

### MOD-01 — Dashboard

**Rota:** `/dashboard`

**Conteúdo:**
- Filtro de período e local.
- Cards: faturamento, quantidade de vendas, ticket médio, lucro/resultado gerencial, margem.
- Posição financeira: saldo das contas, a receber, a pagar, vencidos.
- Posição de estoque: valor total, itens abaixo do mínimo, produtos sem movimentação.
- Gráficos de evolução de vendas e resultado.
- Alertas de estoque mínimo, contas a pagar vencendo/vencidas, contas a receber em atraso e recebíveis de cartão pendentes.
- Atalhos para PDV, contas a pagar/receber e estoque.

**Integração:** consultas de leitura compartilhadas com o MOD-13 (Relatórios).

---

### MOD-05 — Compras e fornecedores

**Rotas e páginas**

| Rota | Página | Conteúdo |
|---|---|---|
| `/compras` | `PurchaseOrdersPage` | Lista de pedidos com KPIs, filtros por status/fornecedor/período e abas “Pedidos” e “Recebimentos”. Ações: novo pedido, fornecedores, visualizar. |
| `/compras/novo`, `/compras/:orderId/editar` | `PurchaseOrderFormPage` | Fornecedor, datas, condições de pagamento, itens, quantidades, custos, descontos, frete e outras despesas. Salvar rascunho e confirmar pedido. |
| `/compras/:orderId` | `PurchaseOrderDetailPage` | Status, itens com quantidade recebida, histórico de recebimentos, totais, ações de receber e cancelar. |
| `/compras/:orderId/receber` | `PurchaseReceiptPage` | Recebimento parcial/total por item, nota fiscal, data, custos; confirmação via RPC `receive_purchase`. |
| `/compras/fornecedores` | `SuppliersPage` | Lista, busca e status de fornecedores. |
| `/compras/fornecedores/novo`, `/compras/fornecedores/:id/editar` | `SupplierFormPage` | Dados cadastrais, endereço, contato e condições de pagamento. |

**Dados:** `suppliers`, `purchase_orders`, `purchase_order_items`, `purchase_receipts`, `purchase_receipt_items`.

**Regras e integrações:**
- Recebimento parcial atualiza apenas quantidades recebidas (RN-029).
- Recebimento gera entrada de estoque, recalcula custo médio, atualiza custo do produto e grava histórico de preço (RN-008/RN-028).
- Geração de contas a pagar na confirmação do recebimento, conforme condição de pagamento, via RPC atômica (RF-034/RN-014).
- Pedido recebido/cancelado não pode ser apagado.
- Histórico de compras por fornecedor e produto.

---

### MOD-06 — PDV e vendas

**Rotas**

| Rota | Página | Conteúdo |
|---|---|---|
| `/vendas` | `SalesListPage` | Histórico, KPIs, filtros e ações de cancelar/devolver/imprimir. |
| `/vendas/pdv` | `PdvPage` | Tela em largura ampliada: busca por nome/SKU/código digitado, carrinho, cliente, vendedor, descontos autorizados, promoções automáticas, múltiplos pagamentos, parcelamento, finalização e comprovante. Mobile com carrinho em sheet. |
| `/vendas/caixa` | `CashSessionPage` | Sessão atual, abertura/fechamento, resumo por meio de pagamento, sangria/suprimento e histórico. |
| `/vendas/:saleId` | `SaleDetailPage` | Itens, pagamentos, status, custo/lucro, estornos e comprovante. |
| `/vendas/:saleId/comprovante` | Impressão | Layout de impressão do comprovante. |

**Dados:** `cash_sessions`, `cash_session_movements`, `sales`, `sale_items`, `sale_item_components`, `sale_payments`, `sale_returns`, `sale_return_items`, `sale_return_payments`.

**Regras:** baixa de estoque dos componentes via RPC `confirm_sale`; bloqueio de estoque negativo por padrão; desconto acima do limite exige autorização; parcelas geram recebíveis; cancelamento/devolução via RPC gera estornos; venda confirmada é imutável.

---

### MOD-07 — Kits e promoções

**Rotas:** `/kits` (abas Kits/Promoções), `/kits/novo`, `/kits/:kitId`, `/kits/:kitId/editar`, `/kits/promocoes/nova`, `/kits/promocoes/:id/editar`.

**Dados:** `kits`, `kit_items`, `kit_price_history`, `promotions`, `promotion_targets`, `promotion_items`, `promotion_usage`.

**Regras:** kit virtual com baixa dos componentes; cálculo de custo/preço/margem; promoções por quantidade, combo e “leve X pague Y”; vigência, limites e prioridade; aplicação automática no PDV.

---

### MOD-08 — Fluxo de caixa

**Rotas:** `/financeiro` com abas “Movimentações”, “Contas financeiras”, “Transferências e retiradas” e “Projeção”; dialogs para conta, lançamento manual, transferência e retirada.

**Dados:** `financial_accounts`, `financial_categories`, `financial_transactions`.

**Regras:** movimentações efetivas no fluxo; competência e liquidação; estorno em vez de exclusão; projeção com base em contas a pagar/receber.

---

### MOD-09 — Contas a pagar

**Rotas:** `/financeiro/contas-a-pagar`, `/financeiro/contas-a-pagar/nova`, `/financeiro/contas-a-pagar/:id`, `/financeiro/contas-a-pagar/:id/editar`.

**Dados:** `payables`, `payable_installments`, `payable_payments`.

**Regras:** parcelas e vencimentos; pagamento parcial/integral via RPC `settle_payable`; juros/multa/desconto; alertas de vencimento; pagamentos confirmados imutáveis.

---

### MOD-10 — Contas a receber

**Rotas:** `/financeiro/contas-a-receber`, `/financeiro/contas-a-receber/nova`, `/financeiro/contas-a-receber/:id`, `/financeiro/contas-a-receber/:id/editar`, com abas/seções “Contas a receber”, “Recebíveis de cartão” e “Conciliação”.

**Dados:** `receivables`, `receivable_installments`, `receivable_payments`, `receivable_settlements`.

**Regras:** recebíveis gerados pela venda; recebimento via RPC; controle de inadimplência/aging; conciliação manual de cartão via RPC; entrada no fluxo de caixa.

---

### MOD-11 — Inventário

**Rotas:** `/inventario`, `/inventario/novo`, `/inventario/:countId`.

**Dados:** `inventory_counts`, `inventory_count_items`, `inventory_count_entries`.

**Regras:** inventário completo/parcial, contagem cega, histórico preservado, divergências, aprovação via RPC `approve_inventory_count`, geração de movimentos de estoque e relatório/exportação.

---

### MOD-12 — Clientes

**Rotas:** `/clientes` (abas Clientes/Segmentos), `/clientes/novo`, `/clientes/:id`, `/clientes/:id/editar`.

**Dados:** `customers`, `customer_segments`, `customer_notes`.

**Regras:** cadastro, histórico de compras, frequência, ticket médio, segmentação manual e observações comerciais.

---

### MOD-13 — Relatórios e Curva ABC

**Rota:** `/relatorios` com abas: Vendas, Rentabilidade, Curva ABC, Giro de estoque, Produtos sem movimentação e DRE gerencial.

**Regras:** filtros por período/local/categoria/cliente; Curva ABC configurável por faturamento ou margem com limites A/B/C; DRE por competência ou caixa; exportação XLSX e PDF.

---

### MOD-14 — Auditoria e sessões (escopo reduzido)

- Sem cadastro de usuários, sem perfis e sem matriz de permissões.
- **Rota:** `/auditoria` — lista de atividades com filtros por usuário, módulo, ação, entidade e período.
- Dados: `activity_logs`.
- Sessões gerenciadas pelo Supabase Auth; logout já existente no menu do usuário.
- Operações críticas registram usuário, data e operação (RN-026).

---

### MOD-15 — Configurações e integrações

**Rota:** `/configuracoes` com abas:

- **Empresa:** dados cadastrais, endereço, contatos e logo em Storage.
- **Tributário:** impostos existentes + parâmetros fiscais futuros.
- **Pagamentos e taxas:** reutilizar/estender `payment_methods`, com suporte a taxas por forma/parcelamento compartilhado com o PDV e a simulação de preços.
- **Precificação:** reutilizar `pricing_settings` e componentes existentes.
- **Integrações fiscais:** configuração e contrato futuro, sem emissão fiscal.
- **Importar/Exportar:** templates, validação com preview e exportação de entidades cadastrais e dados operacionais.

**Sem backup/restauração.**

**Dados:** `company_settings`, `fiscal_settings`, `number_sequences`, reutilização de `taxes`, `payment_methods`, `pricing_settings`.

---

## 3. Subagentes — agrupamento

Máximo de 5 subagentes, criados uma vez e reutilizados para correções.

| Subagente | Módulos | Responsabilidade | Onda |
|---|---|---|---|
| **SA-01 — Compras e Inventário** | MOD-05 + MOD-11 | Fornecedores, pedidos, recebimentos parciais/integrais, entrada de estoque, custo/histórico, inventários, contagem cega e aprovação de ajustes. | Onda 1 |
| **SA-02 — Vendas, Kits e Clientes** | MOD-06 + MOD-07 + MOD-12 | PDV, vendas, caixa, devoluções, kits, promoções e clientes. | Onda 2 |
| **SA-03 — Financeiro** | MOD-08 + MOD-09 + MOD-10 | Fluxo de caixa, contas financeiras, contas a pagar, contas a receber, parcelas, pagamentos, recebíveis de cartão e conciliação. | Onda 2 |
| **SA-04 — Configurações e Auditoria** | MOD-15 + MOD-14 reduzido | Configurações da empresa, tributárias, pagamentos/taxas, precificação, integração fiscal futura, importação/exportação e tela de auditoria. | Onda 1 |
| **SA-05 — Dashboard e Relatórios** | MOD-01 + MOD-13 | Dashboard, vendas, rentabilidade, Curva ABC, giro, sem movimentação, DRE e exportações. | Onda 3 |

### Dependências e integração

- **Fase 0:** migrations, RPCs, types, helpers, rotas/sidebar e contratos de payload.
- **Onda 1:** SA-01 e SA-04 em paralelo. SA-01 usa RPC `receive_purchase` e `approve_inventory_count` já definidas na fundação.
- **Onda 2:** SA-02 e SA-03 em paralelo. Vendas usa RPC `confirm_sale`/`cancel_sale`/`register_sale_return`; financeiro usa RPCs de liquidação. Contas a pagar geradas por compras e recebíveis gerados por vendas já são persistidos pelas RPCs na fundação.
- **Onda 3:** SA-05 somente após os módulos operacionais e financeiros estarem concluídos, pois lê dados de vendas, compras, estoque, financeiro e clientes.
- Cada subagente edita apenas as pastas dos seus módulos; alterações compartilhadas são feitas pelo agente principal.
- Validação de cada subagente: apenas `bun run build`, conforme `AGENTS.md`.

---

## 4. Premissas registradas

1. MOD-05 gera contas a pagar no momento do recebimento (parcial ou integral), proporcionais ao valor recebido, usando a condição de pagamento do pedido/fornecedor.
2. O dashboard será a página inicial do sistema.
3. O PDV funciona apenas online; código de barras pode ser digitado manualmente.
4. Não haverá gestão de usuários, perfis ou permissões dentro do app.
5. Não haverá backup/restauração.
6. Exportações usam XLSX/CSV e PDF via impressão do navegador.
7. Relatórios/dashboard usam consultas de leitura na aplicação, sem tabelas materializadas nesta primeira versão.
