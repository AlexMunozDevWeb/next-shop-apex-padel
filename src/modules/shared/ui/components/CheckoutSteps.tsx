import clsx from 'clsx'
import { titleFont } from '@/modules/config/fonts'

const STEPS = ['Carrito', 'Dirección', 'Confirmar'] as const

interface Props {
  current: 1 | 2 | 3
  title: string
}

/** Indicador de progreso del checkout, compartido por las tres pantallas. */
export const CheckoutSteps = ({ current, title }: Props) => {
  return (
    <div className="border-surface-highest/50 flex flex-col gap-4 border-b pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <p className="eyebrow text-primary-fixed">
          Paso {current} de {STEPS.length}
        </p>
        <h1 className={`${titleFont.className} text-2xl font-black text-white sm:text-3xl`}>{title}</h1>
      </div>

      <nav aria-label="Progreso del pedido">
        <ol className="flex items-center gap-2">
          {STEPS.map((label, index) => {
            const step = index + 1
            const isDone = step < current
            const isCurrent = step === current

            return (
              <li
                key={label}
                className="flex items-center gap-2"
                aria-current={isCurrent ? 'step' : undefined}
              >
                <span
                  className={clsx(
                    'flex h-7 w-7 items-center justify-center rounded-full text-xs font-black',
                    isDone || isCurrent
                      ? 'bg-primary-fixed text-on-primary-fixed'
                      : 'bg-surface-highest text-on-surface-variant'
                  )}
                >
                  {step}
                </span>
                <span
                  className={clsx(
                    'hidden text-xs font-bold sm:inline',
                    isCurrent ? 'text-white' : 'text-on-surface-variant'
                  )}
                >
                  {label}
                </span>
                {step < STEPS.length && (
                  <span
                    aria-hidden="true"
                    className={clsx('h-0.5 w-6 rounded-full', isDone ? 'bg-primary-fixed' : 'bg-surface-highest')}
                  />
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </div>
  )
}
