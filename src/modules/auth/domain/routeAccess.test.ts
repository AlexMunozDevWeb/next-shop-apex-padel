import { describe, expect, it } from 'vitest'
import { getRouteAccess } from './routeAccess'

describe('getRouteAccess', () => {
  it.each([
    ['/', 'public'],
    ['/product/pala-pro', 'public'],
    ['/auth/login', 'public'],
    ['/ordersx', 'public'],
    ['/checkout', 'authenticated'],
    ['/checkout/address', 'authenticated'],
    ['/orders/123', 'authenticated'],
    ['/profile', 'authenticated'],
    ['/admin', 'admin'],
    ['/admin/users', 'admin'],
  ])('%s → %s', (pathname, expected) => {
    expect(getRouteAccess(pathname)).toBe(expected)
  })
})
