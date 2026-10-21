import { describe, expect, it } from 'vitest'
import { PLACEHOLDER_IMAGE, isAbsoluteUrl, resolveImageUrl } from './imageUrl'

describe('resolveImageUrl', () => {
  it('devuelve la imagen por defecto cuando no hay src', () => {
    expect(resolveImageUrl(undefined)).toBe(PLACEHOLDER_IMAGE)
    expect(resolveImageUrl(null)).toBe(PLACEHOLDER_IMAGE)
    expect(resolveImageUrl('')).toBe(PLACEHOLDER_IMAGE)
  })

  it('respeta las URLs absolutas de Cloudinary', () => {
    const url = 'https://res.cloudinary.com/demo/image/upload/padel.png'

    expect(resolveImageUrl(url)).toBe(url)
  })

  it('respeta las rutas absolutas ya resueltas', () => {
    expect(resolveImageUrl('/imgs/placeholder.jpg')).toBe('/imgs/placeholder.jpg')
  })

  it('antepone la carpeta pública de productos a los nombres de archivo', () => {
    expect(resolveImageUrl('raqueta.jpg')).toBe('/products/raqueta.jpg')
  })
})

describe('isAbsoluteUrl', () => {
  it('detecta URLs http y https', () => {
    expect(isAbsoluteUrl('http://example.com/a.png')).toBe(true)
    expect(isAbsoluteUrl('https://example.com/a.png')).toBe(true)
  })

  it('descarta rutas relativas', () => {
    expect(isAbsoluteUrl('/products/a.png')).toBe(false)
    expect(isAbsoluteUrl('a.png')).toBe(false)
  })
})
