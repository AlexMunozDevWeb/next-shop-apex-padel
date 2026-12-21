import { z } from 'zod'
import { GENDERS, SIZES } from './Product'

/** Normaliza un slug: minúsculas, sin espacios extremos y con guiones. */
export const normalizeSlug = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')

/** Convierte una lista separada por comas en tags normalizados y únicos. */
export const parseTags = (value: string): string[] => [
  ...new Set(
    value
      .split(',')
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean)
  ),
]

const commaList = z
  .string()
  .default('')
  .transform((value) =>
    value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  )

export const productInputSchema = z.object({
  id: z
    .string()
    .uuid()
    .optional()
    .nullable()
    .or(z.literal('').transform(() => undefined)),
  title: z.string().trim().min(3).max(255),
  slug: z.string().min(3).max(255).transform(normalizeSlug),
  description: z.string().trim(),
  price: z.coerce
    .number()
    .min(0)
    .transform((val) => Number(val.toFixed(2))),
  inStock: z.coerce.number().int().min(0),
  categoryId: z.string().uuid(),
  sizes: commaList.pipe(z.array(z.enum(SIZES))),
  tags: z.string().default('').transform(parseTags),
  gender: z.enum(GENDERS),
})

export type ProductInput = z.infer<typeof productInputSchema>
