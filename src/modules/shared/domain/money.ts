/**
 * Utilidades de dinero.
 *
 * Los importes se calculan en céntimos enteros para evitar los errores de coma
 * flotante (0.1 + 0.2) y se redondean una sola vez, al final de cada importe.
 */
export const toCents = (amount: number): number => Math.round(amount * 100)

export const fromCents = (cents: number): number => cents / 100

export const roundMoney = (amount: number): number => fromCents(toCents(amount))
