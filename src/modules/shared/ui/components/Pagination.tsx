'use client'

import { generatePaginationNumbers } from '@/modules/shared/ui/utils'
import clsx from 'clsx'
import Link from 'next/link'
import { redirect, usePathname, useSearchParams } from 'next/navigation'
import { IoChevronBackOutline, IoChevronForwardOutline } from 'react-icons/io5'

interface Props {
  totalPages: number
}

export const Pagination = ({ totalPages }: Props) => {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const pageString = searchParams.get('page') ?? '1'
  const currentPage = isNaN(+pageString) ? 1 : +pageString

  if (currentPage < 1 || isNaN(+pageString)) {
    redirect(pathname)
  }

  const allPages = generatePaginationNumbers(currentPage, totalPages)

  const createPageUrl = (pageNumber: number | string) => {
    const params = new URLSearchParams(searchParams)
    if (pageNumber === '...') {
      return `${pathname}?${params.toString()}`
    }
    if (+pageNumber <= 0) {
      return `${pathname}`
    }
    if (+pageNumber > totalPages) {
      return `${pathname}?${params.toString()}`
    }
    params.set('page', pageNumber.toString())
    return `${pathname}?${params.toString()}`
  }

  if (totalPages <= 1) return null

  return (
    <div className="mt-10 mb-12 flex justify-center text-center">
      <nav aria-label="Navegación de páginas">
        <ul className="flex items-center space-x-1">
          <li>
            <Link
              className="border-surface-highest bg-surface-container text-on-surface hover:border-primary-fixed hover:text-primary-fixed flex h-11 w-11 items-center justify-center rounded-xl border transition-colors aria-disabled:pointer-events-none aria-disabled:opacity-40"
              href={createPageUrl(currentPage - 1)}
              aria-label="Página anterior"
              aria-disabled={currentPage <= 1}
            >
              <IoChevronBackOutline className="h-4 w-4" />
            </Link>
          </li>

          {allPages.map((page, idx) => (
            <li key={idx}>
              <Link
                className={clsx(
                  'flex h-11 min-w-11 items-center justify-center rounded-xl px-3 text-xs font-bold transition-colors',
                  {
                    'bg-primary-fixed text-on-primary-fixed': page === currentPage,
                    'border-surface-highest bg-surface-container text-on-surface hover:border-primary-fixed border':
                      page !== currentPage && page !== '...',
                    'text-on-surface-variant pointer-events-none': page === '...',
                  }
                )}
                href={createPageUrl(page)}
                aria-current={page === currentPage ? 'page' : undefined}
                aria-label={page === '...' ? undefined : `Página ${page}`}
              >
                {page}
              </Link>
            </li>
          ))}

          <li>
            <Link
              className="border-surface-highest bg-surface-container text-on-surface hover:border-primary-fixed hover:text-primary-fixed flex h-11 w-11 items-center justify-center rounded-xl border transition-colors aria-disabled:pointer-events-none aria-disabled:opacity-40"
              href={createPageUrl(currentPage + 1)}
              aria-label="Página siguiente"
              aria-disabled={currentPage >= totalPages}
            >
              <IoChevronForwardOutline className="h-4 w-4" />
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  )
}
