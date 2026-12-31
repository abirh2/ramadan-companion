import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
/** A pick-one button. The chosen one has a check, a thicker border and a bolder label, so colour is not the only cue. */
export function Choice({ pressed, className, children, ...props }: React.ComponentProps<'button'> & { pressed: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        'type-nav relative min-h-touch w-full rounded-control border-2 px-3 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal',
        pressed ? 'border-teal bg-teal-muted font-semibold text-text-primary' : 'border-border-strong bg-surface-primary text-text-secondary hover:bg-surface-elevated',
        className,
      )}
      {...props}
    >
      {pressed && <Check className="absolute right-2 top-2 size-4 text-teal" aria-hidden="true" />}
      {children}
    </button>
  )
}
