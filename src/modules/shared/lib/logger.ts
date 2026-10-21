export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export type LogContext = Record<string, unknown>

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
}

const SENSITIVE_KEY = /password|token|secret|authorization|cookie|hash/i

const isLogLevel = (value: string): value is LogLevel => value in LEVEL_WEIGHT

const minLevel: LogLevel = (() => {
  const configured = process.env.LOG_LEVEL?.toLowerCase() ?? 'info'
  return isLogLevel(configured) ? configured : 'info'
})()

const redact = (context: LogContext): LogContext =>
  Object.fromEntries(
    Object.entries(context).map(([key, value]) => [key, SENSITIVE_KEY.test(key) ? '[REDACTED]' : value])
  )

const serializeError = (error: unknown): unknown => {
  if (!(error instanceof Error)) return error

  return {
    name: error.name,
    message: error.message,
    stack: error.stack,
    ...(error.cause !== undefined ? { cause: serializeError(error.cause) } : {}),
  }
}

const emit = (level: LogLevel, message: string, context?: LogContext): void => {
  if (LEVEL_WEIGHT[level] < LEVEL_WEIGHT[minLevel]) return

  const safeContext = context ? redact(context) : undefined
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(safeContext ?? {}),
  }

  if (process.env.NODE_ENV === 'production') {
    console[level === 'debug' ? 'log' : level](JSON.stringify(payload))
    return
  }

  console[level === 'debug' ? 'log' : level](`[${level.toUpperCase()}] ${message}`, safeContext ?? '')
}

export const logger = {
  debug: (message: string, context?: LogContext) => emit('debug', message, context),
  info: (message: string, context?: LogContext) => emit('info', message, context),
  warn: (message: string, context?: LogContext) => emit('warn', message, context),
  error: (message: string, context?: LogContext) => emit('error', message, context),
  withError: (message: string, error: unknown, context?: LogContext) =>
    emit('error', message, { ...context, error: serializeError(error) }),
}
