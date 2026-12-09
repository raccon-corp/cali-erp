## 1. Objetivo do projeto

Desenvolver um sistema integrado de gestão para a CALIMAN, centralizando as operações comerciais, financeiras e administrativas. O sistema deverá controlar produtos, estoque, vendas, compras, kits promocionais, movimentações financeiras e indicadores gerenciais.

## 2. Escopo funcional

O projeto será dividido nos seguintes módulos:

| ID     | Módulo                      |
| ------ | --------------------------- |
| MOD-01 | Dashboard                   |
| MOD-02 | Cadastro de produtos        |
| MOD-03 | Formação de preços          |
| MOD-04 | Controle de estoque         |
| MOD-05 | Compras e fornecedores      |
| MOD-06 | PDV e vendas                |
| MOD-07 | Kits e promoções            |
| MOD-08 | Fluxo de caixa              |
| MOD-09 | Contas a pagar              |
| MOD-10 | Contas a receber            |
| MOD-11 | Inventário                  |
| MOD-12 | Clientes                    |
| MOD-13 | Relatórios e Curva ABC      |
| MOD-14 | Usuários e permissões       |
| MOD-15 | Configurações e integrações |

## 3. Requisitos funcionais (RF)

Os requisitos funcionais definem o que o sistema deverá executar.

### MOD-01 — Dashboard

- **RF-001** — Exibir indicadores de vendas e faturamento.
- **RF-002** — Exibir lucro e resultado gerencial.
- **RF-003** — Exibir posição financeira.
- **RF-004** — Exibir posição atual do estoque.
- **RF-005** — Permitir filtros por período.
- **RF-006** — Exibir alertas de estoque e vencimentos.

### MOD-02 — Cadastro de produtos

- **RF-007** — Cadastrar produtos e categorias.
- **RF-008** — Cadastrar produtos com variações de cor, tamanho e modelo.
- **RF-009** — Gerar ou cadastrar SKU e código de barras.
- **RF-010** — Vincular produtos a fornecedores.
- **RF-011** — Permitir cadastro de fotos e descrições.
- **RF-012** — Definir estoque mínimo e máximo.
- **RF-013** — Consultar histórico do produto.

### MOD-03 — Formação de preços

- **RF-014** — Registrar custos de aquisição e despesas adicionais.
- **RF-015** — Definir margem de contribuição desejada.
- **RF-016** — Definir markup.
- **RF-017** — Configurar impostos e taxas.
- **RF-018** — Calcular preço de venda sugerido.
- **RF-019** — Definir preço mínimo de venda.
- **RF-020** — Simular preços por forma de pagamento.
- **RF-021** — Permitir reajustes individuais e em lote.

### MOD-04 — Controle de estoque

- **RF-022** — Registrar entradas e saídas.
- **RF-023** — Controlar estoque por produto e variação.
- **RF-024** — Registrar transferências entre locais.
- **RF-025** — Controlar produtos reservados.
- **RF-026** — Registrar perdas, avarias e devoluções.
- **RF-027** — Consultar histórico de movimentações.
- **RF-028** — Emitir alertas de estoque mínimo.

### MOD-05 — Compras e fornecedores

- **RF-029** — Cadastrar fornecedores.
- **RF-030** — Criar pedidos de compra.
- **RF-031** — Registrar recebimentos parciais e integrais.
- **RF-032** — Atualizar estoque após recebimento.
- **RF-033** — Atualizar custos dos produtos.
- **RF-034** — Gerar contas a pagar.
- **RF-035** — Consultar histórico de compras.

### MOD-06 — PDV e vendas

- **RF-036** — Localizar produtos por nome, SKU ou código de barras.
- **RF-037** — Registrar vendas de produtos e kits.
- **RF-038** — Identificar clientes e vendedores.
- **RF-039** — Aplicar descontos autorizados.
- **RF-040** — Registrar pagamentos múltiplos.
- **RF-041** — Permitir parcelamentos.
- **RF-042** — Registrar abertura e fechamento de caixa.
- **RF-043** — Emitir comprovantes de venda.
- **RF-044** — Registrar cancelamentos e devoluções.
- **RF-045** — Consultar histórico de vendas.

### MOD-07 — Kits e promoções

- **RF-046** — Criar kits com produtos individuais.
- **RF-047** — Calcular custo total dos kits.
- **RF-048** — Definir preço e margem dos kits.
- **RF-049** — Criar promoções por quantidade ou combinação.
- **RF-050** — Definir validade e limites das promoções.
- **RF-051** — Aplicar promoções automaticamente no PDV.
- **RF-052** — Controlar estoque dos componentes dos kits.

### MOD-08 — Fluxo de caixa

- **RF-053** — Registrar entradas e saídas financeiras.
- **RF-054** — Consultar saldo por conta financeira.
- **RF-055** — Projetar fluxo de caixa.
- **RF-056** — Registrar retiradas e transferências.
- **RF-057** — Consultar movimentações por período.

### MOD-09 — Contas a pagar

- **RF-058** — Registrar obrigações financeiras.
- **RF-059** — Controlar vencimentos e parcelas.
- **RF-060** — Registrar pagamentos parciais e integrais.
- **RF-061** — Calcular juros e multas.
- **RF-062** — Emitir alertas de vencimento.

### MOD-10 — Contas a receber

- **RF-063** — Registrar valores a receber.
- **RF-064** — Controlar parcelas e vencimentos.
- **RF-065** — Registrar recebimentos parciais e integrais.
- **RF-066** — Controlar inadimplência.
- **RF-067** — Controlar recebíveis de cartão.
- **RF-068** — Conciliar recebimentos.

### MOD-11 — Inventário

- **RF-069** — Criar inventários completos e parciais.
- **RF-070** — Realizar contagem por código de barras.
- **RF-071** — Permitir contagem cega.
- **RF-072** — Comparar estoque físico e sistêmico.
- **RF-073** — Registrar divergências.
- **RF-074** — Permitir aprovação de ajustes.
- **RF-075** — Emitir relatório de inventário.

### MOD-12 — Clientes

- **RF-076** — Cadastrar clientes.
- **RF-077** — Consultar histórico de compras.
- **RF-078** — Identificar frequência e ticket médio.
- **RF-079** — Segmentar clientes.
- **RF-080** — Registrar observações comerciais.

### MOD-13 — Relatórios e Curva ABC

- **RF-081** — Gerar relatório de vendas.
- **RF-082** — Gerar relatório de rentabilidade.
- **RF-083** — Gerar Curva ABC por produto.
- **RF-084** — Gerar Curva ABC por faturamento e margem.
- **RF-085** — Gerar relatório de giro de estoque.
- **RF-086** — Identificar produtos sem movimentação.
- **RF-087** — Gerar DRE gerencial.
- **RF-088** — Exportar relatórios em PDF e Excel.

### MOD-14 — Usuários e permissões

- **RF-089** — Cadastrar usuários.
- **RF-090** — Criar perfis de acesso.
- **RF-091** — Definir permissões por módulo e operação.
- **RF-092** — Registrar histórico de atividades.
- **RF-093** — Controlar acessos e sessões.

### MOD-15 — Configurações e integrações

- **RF-094** — Configurar dados da empresa.
- **RF-095** — Configurar parâmetros tributários.
- **RF-096** — Configurar formas de pagamento e taxas.
- **RF-097** — Configurar parâmetros de precificação.
- **RF-098** — Permitir backup e restauração.
- **RF-099** — Preparar integração fiscal futura.
- **RF-100** — Permitir importação e exportação de dados.

## 4. Regras de negócio (RN)

As regras de negócio determinam as condições que o sistema deverá respeitar.

| ID     | Regra                                                                              |
| ------ | ---------------------------------------------------------------------------------- |
| RN-001 | Todo produto deverá possuir identificação única.                                   |
| RN-002 | Produtos com variações deverão possuir identificação individual por variação.      |
| RN-003 | O preço sugerido deverá considerar custo, impostos, taxas e margem desejada.       |
| RN-004 | Margem e markup deverão ser calculados separadamente.                              |
| RN-005 | O preço mínimo deverá respeitar os limites de rentabilidade configurados.          |
| RN-006 | Toda movimentação de estoque deverá gerar histórico.                               |
| RN-007 | Vendas confirmadas deverão baixar automaticamente o estoque.                       |
| RN-008 | Compras recebidas deverão atualizar automaticamente o estoque.                     |
| RN-009 | O estoque negativo será bloqueado por padrão.                                      |
| RN-010 | Kits deverão baixar seus componentes individuais.                                  |
| RN-011 | Promoções deverão respeitar período e condições cadastradas.                       |
| RN-012 | Descontos acima do limite exigirão autorização.                                    |
| RN-013 | Vendas parceladas deverão gerar parcelas a receber.                                |
| RN-014 | Compras a prazo deverão gerar contas a pagar.                                      |
| RN-015 | Taxas financeiras deverão considerar a modalidade de pagamento.                    |
| RN-016 | O fluxo de caixa deverá considerar movimentações efetivas.                         |
| RN-017 | Contas financeiras deverão possuir datas de competência e liquidação.              |
| RN-018 | Cancelamentos deverão gerar estornos das movimentações correspondentes.            |
| RN-019 | Devoluções deverão atualizar estoque e financeiro conforme o caso.                 |
| RN-020 | Ajustes de inventário deverão exigir autorização.                                  |
| RN-021 | Inventários deverão preservar o histórico das contagens.                           |
| RN-022 | A Curva ABC deverá utilizar critérios e períodos configuráveis.                    |
| RN-023 | O DRE deverá separar receita, deduções, custos e despesas.                         |
| RN-024 | Usuários somente poderão executar operações autorizadas.                           |
| RN-025 | Operações financeiras e de estoque confirmadas não poderão ser apagadas.           |
| RN-026 | Alterações críticas deverão registrar usuário, data e operação.                    |
| RN-027 | Os valores monetários deverão utilizar precisão decimal.                           |
| RN-028 | O sistema deverá manter histórico dos custos e preços praticados.                  |
| RN-029 | O recebimento parcial de compras deverá atualizar apenas as quantidades recebidas. |
| RN-030 | As operações críticas deverão garantir consistência entre estoque e financeiro.    |

## 5. Matriz de prioridades

Classificação sugerida para orientar o desenvolvimento.

| Prioridade | Módulos        | Objetivo                                  |
| ---------- | -------------- | ----------------------------------------- |
| Alta       | 02, 03, 04, 05 | Produtos, preços, estoque e compras       |
| Alta       | 06, 07         | Vendas, kits e promoções                  |
| Alta       | 08, 09, 10     | Gestão financeira                         |
| Média      | 01, 11, 14     | Dashboard, inventário e usuários          |
| Média      | 12, 13         | Clientes e relatórios                     |
| Futura     | 15             | Integrações fiscais e expansões           |
