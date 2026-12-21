import { describe, expect, it, vi } from 'vitest'

vi.mock('cloudinary', () => ({ v2: { config: vi.fn(), uploader: {} } }))

const { extractCloudinaryPublicId } = await import('./cloudinaryImages')

describe('extractCloudinaryPublicId', () => {
  it('extrae el id de una URL con versión', () => {
    expect(extractCloudinaryPublicId('https://res.cloudinary.com/demo/image/upload/v1712/pala.webp')).toBe('pala')
  })

  it('conserva las carpetas', () => {
    expect(extractCloudinaryPublicId('https://res.cloudinary.com/demo/image/upload/v1712/tienda/palas/pala.jpg')).toBe(
      'tienda/palas/pala'
    )
  })

  it('funciona sin versión', () => {
    expect(extractCloudinaryPublicId('https://res.cloudinary.com/demo/image/upload/tienda/pala.png')).toBe(
      'tienda/pala'
    )
  })

  it('devuelve null si no es una URL de subida', () => {
    expect(extractCloudinaryPublicId('pala.png')).toBeNull()
  })
})
