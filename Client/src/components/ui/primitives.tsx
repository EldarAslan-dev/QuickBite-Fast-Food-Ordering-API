import * as Dialog from '@radix-ui/react-dialog'
import { cva } from 'class-variance-authority'
import { LoaderCircle, X } from 'lucide-react'
import { cloneElement, isValidElement, useId, useRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva('btn', {
  variants: {
    variant: { primary: 'btn-primary', secondary: 'btn-secondary', ghost: 'btn-ghost', danger: 'btn-danger' },
  },
  defaultVariants: { variant: 'primary' },
})

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
}

export function Button({ className, variant, type = 'button', ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant }), className)} type={type} {...props} />
}

export function Modal({ open, onOpenChange, title, children, className }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
  className?: string
}) {
  const opener = useRef<HTMLElement | null>(null)
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay className="modal-overlay" />
      <Dialog.Content
        aria-describedby={undefined}
        className={cn('modal-content', className)}
        onOpenAutoFocus={() => {
          const active = document.activeElement
          if (active instanceof HTMLElement) opener.current = active
        }}
        onCloseAutoFocus={(event) => {
          const target = opener.current?.isConnected ? opener.current : (document.getElementById('main-content') ?? document.getElementById('admin-main'))
          if (target) {
            event.preventDefault()
            target.focus({ preventScroll: true })
          }
        }}>
        <div className="modal-header">
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Close className="icon-btn" aria-label="Bağla"><X size={20} /></Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}

export function State({ title, description, action }: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return <div className="empty-state">
    <strong>{title}</strong>
    {description && <p>{description}</p>}
    {action}
  </div>
}

export function Spinner() {
  return <span role="status" aria-label="Yüklənir" className="spinner"><LoaderCircle size={22} aria-hidden /></span>
}

type FieldControlProps = {
  id?: string
  'aria-describedby'?: string
  'aria-invalid'?: boolean | 'grammar' | 'spelling'
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  const generatedId = useId()
  if (isValidElement<FieldControlProps>(children) && typeof children.type === 'string' &&
      ['input', 'textarea', 'select'].includes(children.type)) {
    const id = children.props.id ?? generatedId
    const errorId = id + '-error'
    const describedBy = [children.props['aria-describedby'], error && errorId].filter(Boolean).join(' ')
    return <div className="field">
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : children.props['aria-invalid'],
        'aria-describedby': describedBy || undefined,
      })}
      {error && <small id={errorId} role="alert" className="field-error">{error}</small>}
    </div>
  }

  return <label className="field">
    <span>{label}</span>
    {children}
    {error && <small role="alert" className="field-error">{error}</small>}
  </label>
}
