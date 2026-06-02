import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { User, UserRole } from '@/types'
import { mockUsers } from '@/services/mockData'

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  switchRole: (role: UserRole) => void
  hasPermission: (permission: string) => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Role-based permissions
const rolePermissions: Record<UserRole, string[]> = {
  sales_rep: [
    'view_own_leads',
    'edit_own_leads',
    'create_leads',
    'view_own_tasks',
    'edit_own_tasks',
    'create_tasks',
    'view_own_contacts',
    'create_contacts',
    'use_ai_assistant',
  ],
  sales_manager: [
    'view_own_leads',
    'edit_own_leads',
    'create_leads',
    'view_team_leads',
    'edit_team_leads',
    'reassign_leads',
    'view_own_tasks',
    'edit_own_tasks',
    'create_tasks',
    'view_team_tasks',
    'view_own_contacts',
    'view_team_contacts',
    'create_contacts',
    'view_analytics',
    'view_team_performance',
    'use_ai_assistant',
  ],
  admin: [
    'view_own_leads',
    'edit_own_leads',
    'create_leads',
    'view_team_leads',
    'edit_team_leads',
    'view_all_leads',
    'edit_all_leads',
    'delete_leads',
    'reassign_leads',
    'view_own_tasks',
    'edit_own_tasks',
    'create_tasks',
    'view_team_tasks',
    'view_all_tasks',
    'view_own_contacts',
    'view_team_contacts',
    'view_all_contacts',
    'create_contacts',
    'delete_contacts',
    'view_analytics',
    'view_team_performance',
    'view_system_analytics',
    'manage_users',
    'manage_roles',
    'manage_settings',
    'view_activity_logs',
    'use_ai_assistant',
  ],
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  // Default to sales rep for demo purposes
  const [user, setUser] = useState<User | null>(mockUsers[0])

  const isAuthenticated = user !== null

  const login = useCallback(async (email: string, _password: string): Promise<boolean> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const foundUser = mockUsers.find(u => u.email === email)
    if (foundUser) {
      setUser(foundUser)
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  // Demo function to switch between roles
  const switchRole = useCallback((role: UserRole) => {
    const userWithRole = mockUsers.find(u => u.role === role)
    if (userWithRole) {
      setUser(userWithRole)
    }
  }, [])

  const hasPermission = useCallback((permission: string): boolean => {
    if (!user) return false
    return rolePermissions[user.role]?.includes(permission) ?? false
  }, [user])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        switchRole,
        hasPermission,
      }}
    >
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
