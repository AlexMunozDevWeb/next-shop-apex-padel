import type { Gender } from './Product'

/** Etiquetas visibles de cada género del catálogo. */
export const GENDER_LABELS: Record<Gender, string> = {
  men: 'Hombre',
  women: 'Mujer',
  kid: 'Junior',
  unisex: 'Unisex',
}

/** Por debajo de este stock se avisa de "últimas unidades". */
export const LOW_STOCK_THRESHOLD = 5
