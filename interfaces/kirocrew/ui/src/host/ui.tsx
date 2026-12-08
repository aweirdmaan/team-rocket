import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ComponentPropsWithoutRef, type ReactNode } from 'react'

const join = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(' ')

export const Btn = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { danger?: boolean; primary?: boolean; busy?: boolean }>(
  ({ children, danger, primary, busy, className, onClick, ...rest }, ref) => (
    <button
      ref={ref}
      aria-busy={busy || undefined}
      onClick={e => { if (busy) { e.preventDefault(); return } onClick?.(e) }}
      className={join(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[13px] cursor-pointer transition-all active:scale-[0.97] disabled:cursor-not-allowed',
        primary
          ? 'bg-accent text-accent-fg border-accent hover:bg-accent-hover disabled:bg-bg-hover disabled:text-muted disabled:border-transparent disabled:opacity-60'
          : danger
            ? 'border-border bg-transparent text-danger hover:border-danger hover:bg-danger-subtle disabled:opacity-30'
            : 'border-border bg-transparent text-text hover:border-border-strong hover:bg-bg-hover disabled:opacity-30',
        busy && 'opacity-60',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  ),
)

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(({ className, ...rest }, ref) => (
  <input
    ref={ref}
    className={join('w-full rounded-md border border-border bg-bg px-2.5 py-1.5 text-[13px] text-text outline-none focus:border-accent', className)}
    {...rest}
  />
))

export function Badge({ variant, children, className, ...rest }: { variant: 'ok' | 'err' | 'warn' | 'aim' | 'muted'; children: ReactNode } & Omit<ComponentPropsWithoutRef<'span'>, 'children'>) {
  const cls =
    variant === 'ok' ? 'bg-ok-subtle text-ok-text'
    : variant === 'err' ? 'bg-danger-subtle text-danger-text'
    : variant === 'aim' ? 'bg-aim-subtle text-aim'
    : variant === 'muted' ? 'bg-bg-hover text-muted'
    : 'bg-warn-subtle text-warn-text'
  return (
    <span className={join('inline-flex items-center gap-1 px-2 py-[2px] rounded-full text-[13px] font-medium font-mono whitespace-nowrap', cls, className)} {...rest}>
      {children}
    </span>
  )
}
