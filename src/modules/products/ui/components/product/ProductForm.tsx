'use client'

import { useRouter } from 'next/navigation'
import { useForm, useWatch } from 'react-hook-form'
import clsx from 'clsx'

import { createUpdateProduct, deleteProductImage } from '@/modules/products/controller/productActions'
import { Product, ProductImage as ProductWithImage } from '@/modules/products/domain'
import type { Category } from '@/modules/category/domain'
import { ProductImage } from '@/modules/products/ui/components'

interface Props {
  product: Partial<Product> & { ProductImage?: ProductWithImage[] }
  categories: Category[]
}

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

interface FormInputs {
  title: string
  slug: string
  description: string
  price: number
  inStock: number
  sizes: string[]
  tags: string
  gender: 'men' | 'women' | 'kid' | 'unisex'
  categoryId: string

  images?: FileList
}

export const ProductForm = ({ product, categories }: Props) => {
  const router = useRouter()

  const { handleSubmit, register, control, getValues, setValue } = useForm<FormInputs>({
    defaultValues: {
      ...product,
      tags: product.tags?.join(', '),
      sizes: product.sizes ?? [],

      images: undefined,
    },
  })

  const selectedSizes = useWatch({ control, name: 'sizes' }) ?? []

  const onSizeChanged = (size: string) => {
    const sizes = new Set(getValues('sizes'))
    if (sizes.has(size)) {
      sizes.delete(size)
    } else {
      sizes.add(size)
    }
    setValue('sizes', Array.from(sizes))
  }

  const onSubmit = async (data: FormInputs) => {
    const formData = new FormData()
    const { images, ...productToSave } = data

    if (product.id) {
      formData.append('id', product.id ?? '')
    }

    formData.append('title', productToSave.title)
    formData.append('slug', productToSave.slug)
    formData.append('description', productToSave.description)
    formData.append('price', productToSave.price.toString())
    formData.append('inStock', productToSave.inStock.toString())
    formData.append('sizes', productToSave.sizes.toString())
    formData.append('tags', productToSave.tags)
    formData.append('categoryId', productToSave.categoryId)
    formData.append('gender', productToSave.gender)

    if (images) {
      for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i])
      }
    }

    const { ok, product: updatedProduct } = await createUpdateProduct(formData)

    if (!ok) {
      alert('El producto no se pudo actualizar')
      return
    }

    router.replace(`/admin/product/${updatedProduct?.slug}`)
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="card space-y-8 p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Column: Product Information */}
        <div className="space-y-4">
          <div className="flex flex-col space-y-1.5">
            <label
              htmlFor="product-title"
              className="field-label"
            >
              Título del Producto
            </label>
            <input
              id="product-title"
              type="text"
              placeholder="Ej. Pala Apex Pro Carbon 2026"
              className="field-input"
              {...register('title', { required: true })}
            />
          </div>

          <div className="flex flex-col space-y-1.5">
            <label
              htmlFor="product-slug"
              className="field-label"
            >
              Slug URL
            </label>
            <input
              id="product-slug"
              type="text"
              placeholder="pala-apex-pro-carbon-2026"
              className="field-input"
              {...register('slug', { required: true })}
            />
          </div>

          <div className="flex flex-col space-y-1.5">
            <label
              htmlFor="product-description"
              className="field-label"
            >
              Descripción
            </label>
            <textarea
              id="product-description"
              rows={5}
              placeholder="Detalles técnicos y especificaciones..."
              className="field-input"
              {...register('description', { required: true })}
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col space-y-1.5">
              <label
                htmlFor="product-price"
                className="field-label"
              >
                Precio (€)
              </label>
              <input
                id="product-price"
                type="number"
                step="0.01"
                placeholder="249.99"
                className="field-input"
                {...register('price', { required: true, min: 0 })}
              />
            </div>

            <div className="flex flex-col space-y-1.5">
              <label
                htmlFor="product-tags"
                className="field-label"
              >
                Etiquetas (Tags)
              </label>
              <input
                id="product-tags"
                type="text"
                placeholder="palas, pro, carbon"
                className="field-input"
                {...register('tags', { required: true })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col space-y-1.5">
              <label
                htmlFor="product-gender"
                className="field-label"
              >
                Género / Categoría
              </label>
              <select
                id="product-gender"
                className="field-input"
                {...register('gender', { required: true })}
              >
                <option value="">Selecciona una opción</option>
                <option value="men">Hombre</option>
                <option value="women">Mujer</option>
                <option value="kid">Junior</option>
                <option value="unisex">Unisex</option>
              </select>
            </div>

            <div className="flex flex-col space-y-1.5">
              <label
                htmlFor="product-categoryId"
                className="field-label"
              >
                Tipo de Producto
              </label>
              <select
                id="product-categoryId"
                className="field-input"
                {...register('categoryId', { required: true })}
              >
                <option value="">Selecciona una opción</option>
                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Inventory & Images */}
        <div className="space-y-4">
          <div className="flex flex-col space-y-1.5">
            <label
              htmlFor="product-inStock"
              className="field-label"
            >
              Inventario en Stock
            </label>
            <input
              id="product-inStock"
              type="number"
              placeholder="10"
              className="field-input"
              {...register('inStock', { required: true, min: 0 })}
            />
          </div>

          {/* Sizes Selection */}
          <div className="flex flex-col space-y-1.5">
            <span
              id="product-sizes"
              className="field-label"
            >
              Tallas disponibles
            </span>
            <div
              role="group"
              aria-labelledby="product-sizes"
              className="flex flex-wrap gap-2 pt-1"
            >
              {sizes.map((size) => (
                <button
                  type="button"
                  key={size}
                  aria-pressed={selectedSizes.includes(size)}
                  onClick={() => onSizeChanged(size)}
                  className={clsx(
                    'flex h-11 min-w-11 items-center justify-center rounded-lg border px-3 text-xs font-bold transition-colors',
                    {
                      'border-primary-fixed bg-primary-fixed text-on-primary-fixed': selectedSizes.includes(size),
                      'border-surface-highest bg-surface-high text-on-surface hover:border-outline':
                        !selectedSizes.includes(size),
                    }
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Image Upload */}
          <div className="flex flex-col space-y-1.5 pt-2">
            <label
              htmlFor="product-images"
              className="field-label"
            >
              Imágenes del producto
            </label>
            <input
              id="product-images"
              type="file"
              {...register('images')}
              multiple
              className="field-input file:bg-surface-highest file:text-on-surface file:mr-3 file:rounded-md file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-bold"
              accept="image/png, image/jpeg, image/avif"
            />
          </div>

          {/* Images Grid */}
          <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
            {product.ProductImage?.map((image) => (
              <div
                key={image.id}
                className="border-surface-highest bg-surface-high overflow-hidden rounded-xl border"
              >
                <div className="bg-surface-low h-28 w-full">
                  <ProductImage
                    alt={product.title ?? ''}
                    src={image.url}
                    width={200}
                    height={200}
                    className="h-full w-full object-cover"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => deleteProductImage(image.id, image.url)}
                  className="text-danger hover:bg-danger-container min-h-10 w-full text-xs font-bold transition-colors"
                  aria-label="Eliminar imagen"
                >
                  Eliminar
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-surface-highest border-t pt-5">
        <button
          type="submit"
          className="btn-primary w-full py-4"
        >
          Guardar producto
        </button>
      </div>
    </form>
  )
}
