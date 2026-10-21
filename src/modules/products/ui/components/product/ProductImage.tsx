import Image from 'next/image'
import { resolveImageUrl } from '@/modules/products/domain'

interface Props {
  src?: string
  alt: string
  className?: React.StyleHTMLAttributes<HTMLImageElement>['className']
  style?: React.StyleHTMLAttributes<HTMLImageElement>['style']
  width: number
  height: number
}

export const ProductImage = ({ src, alt, className, style, width, height }: Props) => {
  return (
    <Image
      src={resolveImageUrl(src)}
      width={width}
      height={height}
      alt={alt}
      className={className}
      style={style}
    />
  )
}
