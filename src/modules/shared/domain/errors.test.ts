import { describe, expect, it } from 'vitest'
import { AppError, STATUS_BY_CODE, isAppError, toErrorResult } from './errors'

describe('AppError', () => {
  it('expone el estado HTTP asociado al código', () => {
    const error = new AppError('NOT_FOUND', 'No encontrado')

    expect(error.status).toBe(STATUS_BY_CODE.NOT_FOUND)
    expect(error.name).toBe('AppError')
    expect(error.message).toBe('No encontrado')
  })

  it('conserva la causa original', () => {
    const cause = new Error('boom')
    const error = new AppError('INTERNAL_ERROR', 'Fallo', { cause })

    expect(error.cause).toBe(cause)
  })
})

describe('isAppError', () => {
  it('reconoce AppError y descarta errores nativos', () => {
    expect(isAppError(new AppError('VALIDATION_ERROR', 'inválido'))).toBe(true)
    expect(isAppError(new Error('inválido'))).toBe(false)
    expect(isAppError('texto')).toBe(false)
  })
})

describe('toErrorResult', () => {
  it('normaliza AppError a un resultado con mensaje', () => {
    const result = toErrorResult(new AppError('CONFLICT', 'Stock insuficiente'), 'Error inesperado')

    expect(result).toEqual({
      ok: false,
      message: 'Stock insuficiente',
      code: 'CONFLICT',
    })
  })

  it('normaliza errores desconocidos a un mensaje genérico', () => {
    const result = toErrorResult(new Error('detalle interno'), 'Error inesperado')
    expect(result.ok).toBe(false)
    expect(result.message).toBe('Error inesperado')
    expect(result.code).toBe('INTERNAL_ERROR')
  })
})
