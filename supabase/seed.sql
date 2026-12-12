-- Seed executado após as migrations em `supabase db reset`.
-- Adicione dados de desenvolvimento aqui quando o schema começar a ser criado.

-- Fornecedores de exemplo para desenvolvimento/teste do vínculo produto↔fornecedor.
insert into public.suppliers
  (legal_name, trade_name, document, email, phone, contact_name,
   city, state, payment_terms_days, is_active, notes)
values
  ('Distribuidora Aurora Ltda', 'Aurora Distribuidora', '12.345.678/0001-90',
   'comercial@aurora.com.br', '(11) 3456-7890', 'Marina Souza',
   'São Paulo', 'SP', 30, true, 'Fornecedor de exemplo (seed)'),

  ('Comercial Beltrano ME', null, '98.765.432/0001-10',
   'vendas@beltrano.com.br', '(41) 3222-1100', 'João Beltrano',
   'Curitiba', 'PR', 15, true, 'Fornecedor de exemplo (seed) — sem nome fantasia'),

  ('Importadora Cedro S.A.', 'Cedro Import', '45.678.912/0001-33',
   'sac@cedroimport.com.br', '(21) 2555-7070', 'Ana Cedro',
   'Rio de Janeiro', 'RJ', 45, true, 'Fornecedor de exemplo (seed)'),

  ('Fornecedor Inativo Teste Ltda', 'Inativo Teste', '33.222.111/0001-44',
   null, null, null, 'Campinas', 'SP', 0, false,
   'Fornecedor de exemplo (seed) — inativo, valida o filtro is_active')
on conflict (document) do nothing;

-- Imposto inicial sem alíquota.
insert into public.taxes (name, kind, rate, is_percentage, is_active)
select 'Isento', 'isento', 0, true, true
where not exists (select 1 from public.taxes where name = 'Isento');

-- Formas de pagamento básicas com taxa zero para configuração pelo usuário.
insert into public.payment_methods
  (name, fee_percent, max_installments, is_active, sort_order)
values
  ('Dinheiro', 0, 1, true, 10),
  ('PIX', 0, 1, true, 20),
  ('Débito', 0, 1, true, 30),
  ('Crédito à vista', 0, 1, true, 40),
  ('Crédito parcelado', 0, 12, true, 50)
on conflict (name) do nothing;
