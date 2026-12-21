import type { Category, GetCategoryOrderBy, iCategoryRepository } from '../domain'

export interface iCategoryController {
  getCategories: (query: GetCategoryOrderBy) => Promise<Category[]>
}

export const CategoryController = (repo: iCategoryRepository): iCategoryController => ({
  getCategories: (query) => repo.getCategories(query),
})
