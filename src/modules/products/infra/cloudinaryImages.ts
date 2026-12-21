import { v2 as cloudinary } from 'cloudinary'
import { logger } from '@/modules/shared/lib/logger'

// El SDK lee las credenciales de CLOUDINARY_URL.
cloudinary.config({ secure: true })

/**
 * Extrae el `public_id` de una URL de Cloudinary, incluidas las carpetas.
 *
 * https://res.cloudinary.com/demo/image/upload/v123/tienda/pala.webp → tienda/pala
 */
export const extractCloudinaryPublicId = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i)
  return match?.[1] ?? null
}

/** Sube las imágenes; si alguna falla, borra las ya subidas y devuelve null. */
export const uploadImages = async (images: File[]): Promise<string[] | null> => {
  const results = await Promise.allSettled(
    images.map(async (image) => {
      const buffer = Buffer.from(await image.arrayBuffer()).toString('base64')
      const mimeType = image.type || 'image/png'
      const result = await cloudinary.uploader.upload(`data:${mimeType};base64,${buffer}`)
      return result.secure_url
    })
  )

  const uploaded = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))

  if (uploaded.length !== images.length) {
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        logger.withError('No se pudo subir una imagen a Cloudinary', result.reason, { name: images[index]?.name })
      }
    })
    await destroyImages(uploaded)
    return null
  }

  return uploaded
}

/** Borra imágenes de Cloudinary; los fallos se registran pero no se propagan. */
export const destroyImages = async (urls: string[]): Promise<void> => {
  await Promise.all(
    urls.map(async (url) => {
      const publicId = extractCloudinaryPublicId(url)
      if (!publicId) return

      try {
        await cloudinary.uploader.destroy(publicId)
      } catch (error) {
        logger.withError('No se pudo borrar una imagen de Cloudinary', error, { url })
      }
    })
  )
}
