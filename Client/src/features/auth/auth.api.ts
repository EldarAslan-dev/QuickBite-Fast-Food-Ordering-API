import { api } from '@/lib/api'
import { z } from 'zod'

const sessionSchema = z.object({
  userId: z.uuid(),
  fullName: z.string().min(1),
  email: z.string().min(1),
  role: z.enum(['Customer', 'Admin']),
  accessToken: z.string().regex(/^[\w-]+\.[\w-]+\.[\w-]+$/),
})

export interface Credentials {
  email: string
  password: string
}

export function authenticate(mode: 'login' | 'register', credentials: Credentials & { fullName?: string }) {
  return api.post<unknown>(`/auth/${mode}`, credentials).then((result) => sessionSchema.parse(result.data))
}
