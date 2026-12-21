import type { Category, GetCategoryOrderBy } from '.'

export interface iCategoryRepository {
  getCategories: (query: GetCategoryOrderBy) => Promise<Category[]>
}
