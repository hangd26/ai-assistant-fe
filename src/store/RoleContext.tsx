import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../services/api'

export type Role = 'sender' | 'support' | 'approver' | 'admin'

interface RoleContextValue {
  role: Role
  userId: string | null
  isAuthenticated: boolean
  setRole: (role: Role) => Promise<void>
  login: (username: string, password: string) => Promise<void>
  demoLogin: (role: Role) => Promise<void>
  logout: () => void
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined)

export function RoleProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(() => localStorage.getItem('user_id'))
  const [role, setRoleState] = useState<Role>(() => {
    const saved = localStorage.getItem('role')
    return (saved as Role | null) ?? 'support'
  })
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(localStorage.getItem('access_token')))

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    if (!token) {
      setUserId(null)
      setIsAuthenticated(false)
      return
    }

    authApi.me()
      .then((currentUser) => {
        setUserId(currentUser.id)
        localStorage.setItem('user_id', currentUser.id)
        setRoleState(currentUser.role)
        localStorage.setItem('role', currentUser.role)
        setIsAuthenticated(true)
      })
      .catch(() => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('user_id')
        setUserId(null)
        setIsAuthenticated(false)
      })
  }, [])

  const storeAuth = (auth: Awaited<ReturnType<typeof authApi.demoLogin>>) => {
    localStorage.setItem('access_token', auth.access_token)
    localStorage.setItem('user_id', auth.user_id)
    localStorage.setItem('role', auth.role)
    setUserId(auth.user_id)
    setRoleState(auth.role)
    setIsAuthenticated(true)
  }

  const login = async (username: string, password: string) => {
    const auth = await authApi.login(username, password)
    storeAuth(auth)
  }

  const demoLogin = async (nextRole: Role) => {
    const auth = await authApi.demoLogin(nextRole)
    storeAuth(auth)
  }

  const setRole = async (nextRole: Role) => {
    if (!isAuthenticated) {
      localStorage.setItem('role', nextRole)
      setRoleState(nextRole)
      return
    }
    await demoLogin(nextRole)
  }

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_id')
    setUserId(null)
    setIsAuthenticated(false)
  }

  const value = useMemo(
    () => ({ role, userId, isAuthenticated, setRole, login, demoLogin, logout }),
    [role, userId, isAuthenticated],
  )

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>
}

export function useRole(): RoleContextValue {
  const context = useContext(RoleContext)
  if (!context) throw new Error('useRole must be used inside RoleProvider')
  return context
}
