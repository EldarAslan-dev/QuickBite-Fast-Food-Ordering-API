import axios from 'axios'
import { messages } from '@/constants/messages'
import { useAuth } from '@/stores/auth.store'

interface ProblemDetails {
  detail?: string
  errors?: Record<string, string[]>
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15_000,
})

api.interceptors.request.use((config) => {
  const session = useAuth.getState().session
  if (session && config.headers.get('Authorization') !== false) config.headers.set('Authorization', `Bearer ${session.accessToken}`)
  return config
})

api.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    const session = useAuth.getState().session
    if (session && error.config?.headers.get('Authorization') === `Bearer ${session.accessToken}`) {
      useAuth.getState().logout()
    }
  }
  return Promise.reject(error)
})

export function apiStatus(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function apiError(error: unknown): string {
  if (!axios.isAxiosError<ProblemDetails>(error)) return messages.unknown
  if (!error.response) return messages.network
  const { status, data } = error.response
  const path = error.config?.url
  if (status === 400) return data?.detail || Object.values(data?.errors || {}).flat()[0] || messages.invalid
  if (status === 401) return path === '/auth/login' ? messages.authInvalid : messages.unauthorized
  if (status === 403) return messages.forbidden
  if (status === 404) return messages.notFound
  if (status === 409) return path === '/auth/register' ? messages.emailTaken : messages.conflict
  return status >= 500 ? messages.server : messages.unknown
}
