import type { Category } from "@/modules/products/schemas/category"

export type HierarchicalCategory = {
  category: Category
  depth: number
}

/**
 * Retorna as categorias em ordem hierárquica (pais antes dos filhos),
 * com a profundidade de cada uma para indentação em árvore.
 */
export function buildHierarchicalCategories(
  categories: Category[],
): HierarchicalCategory[] {
  const byParent = new Map<string | null, Category[]>()

  for (const category of categories) {
    const list = byParent.get(category.parentId) ?? []
    list.push(category)
    byParent.set(category.parentId, list)
  }

  for (const list of byParent.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name))
  }

  const result: HierarchicalCategory[] = []
  const visited = new Set<string>()

  const visit = (parentId: string | null, depth: number) => {
    const children = byParent.get(parentId) ?? []

    for (const child of children) {
      if (visited.has(child.id)) {
        continue
      }

      visited.add(child.id)
      result.push({ category: child, depth })
      visit(child.id, depth + 1)
    }
  }

  visit(null, 0)

  for (const category of categories) {
    if (!visited.has(category.id)) {
      result.push({ category, depth: 0 })
    }
  }

  return result
}

/**
 * Coleta os ids de todas as categorias descendentes de uma categoria.
 */
export function collectDescendantIds(
  categories: Category[],
  id: string,
): Set<string> {
  const descendants = new Set<string>()
  const stack = [id]

  while (stack.length > 0) {
    const current = stack.pop() as string

    for (const category of categories) {
      if (category.parentId === current && !descendants.has(category.id)) {
        descendants.add(category.id)
        stack.push(category.id)
      }
    }
  }

  return descendants
}
