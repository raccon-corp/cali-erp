-- ============================================================
-- MOD-02 — constraints e índices (sem novas tabelas)
-- ============================================================

-- uma imagem principal por produto
create unique index product_images_one_primary_per_product
  on public.product_images (product_id)
  where is_primary;

-- um fornecedor preferencial por variação
create unique index product_suppliers_one_preferred_per_variant
  on public.product_suppliers (variant_id)
  where is_preferred;

-- nome de categoria único entre irmãos (insensível a caixa)
create unique index product_categories_name_per_parent
  on public.product_categories (parent_id, lower(name))
  nulls not distinct;

-- estoque máximo >= mínimo (máximo = 0 significa "não definido")
alter table public.product_variants
  add constraint product_variants_stock_range_check
  check (max_stock = 0 or max_stock >= min_stock);
