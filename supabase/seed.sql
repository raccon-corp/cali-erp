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
