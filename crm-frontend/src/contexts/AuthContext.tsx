import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { User, UserRole } from '@/types'
import { authService } from '@/lib/services'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  switchRole: (role: UserRole) => void
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Role-based permissions — inchangé
const rolePermissions: Record<UserRole, string[]> = {
  sales_rep: [
    'view_own_leads', 'edit_own_leads', 'create_leads',
    'view_own_tasks', 'edit_own_tasks', 'create_tasks',
    'view_own_contacts', 'create_contacts', 'use_ai_assistant',
  ],
  manager: [
    'view_own_leads', 'edit_own_leads', 'create_leads',
    'view_team_leads', 'edit_team_leads', 'reassign_leads',
    'view_own_tasks', 'edit_own_tasks', 'create_tasks', 'view_team_tasks',
    'view_own_contacts', 'view_team_contacts', 'create_contacts',
    'view_analytics', 'view_team_performance', 'use_ai_assistant',
  ],
  admin: [
    'view_own_leads', 'edit_own_leads', 'create_leads',
    'view_team_leads', 'edit_team_leads', 'view_all_leads',
    'edit_all_leads', 'delete_leads', 'reassign_leads',
    'view_own_tasks', 'edit_own_tasks', 'create_tasks',
    'view_team_tasks', 'view_all_tasks',
    'view_own_contacts', 'view_team_contacts', 'view_all_contacts',
    'create_contacts', 'delete_contacts',
    'view_analytics', 'view_team_performance', 'view_system_analytics',
    'manage_users', 'manage_roles', 'manage_settings',
    'view_activity_logs', 'use_ai_assistant',
  ],
}

// Mapping rôles backend → rôles frontend
const roleMapping: Record<string, UserRole> = {
  admin: 'admin',
  manager: 'manager',
  commercial: 'sales_rep',
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => {
    // Restaure la session depuis localStorage au démarrage
    try {
      const stored = localStorage.getItem('crm_user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  const isAuthenticated = user !== null

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authService.login(email, password)
      const data = response.data

      // Mappe le rôle backend vers le rôle frontend
      const frontendRole = roleMapping[data.role] ?? 'sales_rep'

      const loggedUser: User = {
        id: data.id ?? 1,
        name: data.name,
        email: data.email,
        role: frontendRole,
        avatar: data.name?.charAt(0).toUpperCase(),
      }

      // Persiste token et user
      localStorage.setItem('crm_token', data.token)
      localStorage.setItem('crm_user', JSON.stringify(loggedUser))

      setUser(loggedUser)
      return true
    } catch (error) {
      console.error('Login failed:', error)
      return false
    }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('crm_token')
    localStorage.removeItem('crm_user')
    setUser(null)
  }, [])

  // Garde le switchRole pour la démo — utile en soutenance
  const switchRole = useCallback((role: UserRole) => {
    if (!user) return
    const updated = { ...user, role }
    localStorage.setItem('crm_user', JSON.stringify(updated))
    setUser(updated)
  }, [user])

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false
    return rolePermissions[user.role]?.includes(permission) ?? false
  }, [user])

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      login,
      logout,
      switchRole,
      hasPermission,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}