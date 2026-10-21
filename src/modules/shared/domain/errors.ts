export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'INTERNAL_ERROR'
  | 'EXTERNAL_ERROR'

export const STATUS_BY_CODE: Record<ErrorCode, number> = {
  VALIDATION_ERROR: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_ERROR: 500,
  EXTERNAL_ERROR: 502,
}

export class AppError extends Error {
  readonly code: ErrorCode
  readonly status: number

  constructor(code: ErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, { cause: options?.cause })
    this.name = 'AppError'
    this.code = code
    this.status = STATUS_BY_CODE[code]
  }
}

export const isAppError = (error: unknown): error is AppError => error instanceof AppError

export type ErrorResult = {
  ok: false
  message: string
  code: ErrorCode
}

/**
 * Convierte una excepción en un resultado de error uniforme, preservando el
 * mensaje de negocio cuando la excepción es un `AppError` conocido.
 */
export const toErrorResult = (error: unknown, fallbackMessage: string): ErrorResult => ({
  ok: false,
  message: isAppError(error) ? error.message : fallbackMessage,
  code: isAppError(error) ? error.code : 'INTERNAL_ERROR',
})
