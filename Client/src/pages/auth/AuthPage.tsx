import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button, Field } from '@/components/ui/primitives'
import { authenticate } from '@/features/auth/auth.api'
import { apiError } from '@/lib/api'
import { useAuth } from '@/stores/auth.store'
import { z } from 'zod'

const credentials = z.object({
  fullName: z.string().optional(),
  email: z.email('Düzgün e-poçt ünvanı daxil edin.').max(254),
  password: z.string().min(1, 'Şifrəni daxil edin.').max(72, 'Şifrə çox uzundur.'),
})

const registration = credentials.extend({
  fullName: z.string().trim().min(1, 'Ad və soyadı daxil edin.').max(150, 'Ad və soyad çox uzundur.'),
  password: z.string().min(8, 'Şifrə ən azı 8 simvol olmalıdır.')
    .refine((value) => new TextEncoder().encode(value).length <= 72 && !value.includes('\0'), 'Şifrə çox uzundur və ya uyğun olmayan simvol ehtiva edir.'),
})

type AuthFields = z.infer<typeof credentials>

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const registerMode = mode === 'register'
  const [showPassword, setShowPassword] = useState(false)
  const session = useAuth((state) => state.session)
  const setSession = useAuth((state) => state.setSession)
  const navigate = useNavigate()
  const location = useLocation()
  const next = new URLSearchParams(location.search).get('next')
  const destination = next && /^\/(?:checkout|orders(?:\/[\w-]+)?)$/.test(next) ? next : '/menu'
  const { register, handleSubmit, formState: { errors } } = useForm<AuthFields>({
    resolver: zodResolver(registerMode ? registration : credentials),
    defaultValues: { email: '', password: '', fullName: '' },
  })
  const mutation = useMutation({
    mutationFn: (fields: AuthFields) => authenticate(mode, {
      email: fields.email.trim(),
      password: fields.password,
      ...(registerMode ? { fullName: fields.fullName } : {}),
    }),

  })

  if (session) return <Navigate to={session.role === 'Admin' ? '/admin' : destination} replace />

  return <div className="shell auth-layout">
    <div className="auth-image" aria-hidden="true"><img src="/images/hero-small.webp" alt="" /></div>
    <section className="auth-form panel" aria-labelledby="auth-title">
      <p className="eyebrow">QuickBite hesabı</p>
      <h1 id="auth-title">{registerMode ? 'Hesab yarat' : 'Xoş gəldin'}</h1>
      <p className="muted">{registerMode ? 'Sifariş vermək və sifarişlərini izləmək üçün qeydiyyatdan keç.' : 'Sifarişlərini görmək üçün hesabına daxil ol.'}</p>
      <form className="stack" noValidate onSubmit={handleSubmit((fields) => {
        if (!mutation.isPending) mutation.mutate(fields, {
          onSuccess: (user) => {
            setSession(user)
            navigate(user.role === 'Admin' ? '/admin' : destination, { replace: true })
          },
        })
      })}>
        {registerMode && <Field label="Ad və soyad" error={errors.fullName?.message}>
          <input className="input" autoComplete="name" aria-invalid={!!errors.fullName} {...register('fullName')} />
        </Field>}
        <Field label="E-poçt" error={errors.email?.message}>
          <input className="input" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field label="Şifrə" error={errors.password?.message}>
          <span className="password-field">
            <input className="input" aria-label="Şifrə" type={showPassword ? 'text' : 'password'} autoComplete={registerMode ? 'new-password' : 'current-password'} aria-invalid={!!errors.password} {...register('password')} />
            <button type="button" className="icon-btn" aria-label={showPassword ? 'Şifrəni gizlət' : 'Şifrəni göstər'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button>
          </span>
        </Field>
        {mutation.isError && <p className="field-error" role="alert">{apiError(mutation.error)}</p>}
        <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Gözləyin…' : registerMode ? 'Qeydiyyatdan keç' : 'Daxil ol'} <ArrowRight size={17} /></Button>
      </form>
      <p className="auth-switch">
        {registerMode ? 'Artıq hesabın var?' : 'Hesabın yoxdur?'}{' '}
        <Link to={{ pathname: registerMode ? '/login' : '/register', search: location.search }}>{registerMode ? 'Daxil ol' : 'Qeydiyyatdan keç'}</Link>
      </p>
    </section>
  </div>
}
