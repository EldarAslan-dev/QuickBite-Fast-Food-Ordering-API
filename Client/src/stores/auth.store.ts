import { create } from 'zustand'

export type Role = 'Customer' | 'Admin'

export interface AuthSession {
  userId: string
  fullName: string
  email: string
  role: Role
  accessToken: string
}

interface AuthState {
  session: AuthSession | null
  setSession: (session: AuthSession) => void
  logout: () => void
}

export const useAuth = create<AuthState>((set) => ({
  session: null,
  setSession: (session) => set({ session }),
  logout: () => set({ session: null }),
}))
