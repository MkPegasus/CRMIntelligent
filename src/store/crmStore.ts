import { create } from 'zustand'
import type { Lead, Task, LeadStatus, User } from '@/types'
import { mockLeads, mockTasks, mockUsers } from '@/services/mockData'

interface CRMState {
  leads: Lead[]
  tasks: Task[]
  users: User[]
  sidebarCollapsed: boolean
  
  // Lead actions
  updateLeadStatus: (leadId: string, status: LeadStatus) => void
  updateLead: (leadId: string, updates: Partial<Lead>) => void
  
  // Task actions
  updateTaskStatus: (taskId: string, status: Task['status']) => void
  
  // UI actions
  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
}

export const useCrmStore = create<CRMState>((set) => ({
  leads: mockLeads,
  tasks: mockTasks,
  users: mockUsers,
  sidebarCollapsed: false,
  
  updateLeadStatus: (leadId, status) =>
    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === leadId
          ? { ...lead, status, updatedAt: new Date().toISOString() }
          : lead
      ),
    })),
  
  updateLead: (leadId, updates) =>
    set((state) => ({
      leads: state.leads.map((lead) =>
        lead.id === leadId
          ? { ...lead, ...updates, updatedAt: new Date().toISOString() }
          : lead
      ),
    })),
  
  updateTaskStatus: (taskId, status) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status,
              completedAt: status === 'completed' ? new Date().toISOString() : undefined,
            }
          : task
      ),
    })),
  
  toggleSidebar: () =>
    set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  
  setSidebarCollapsed: (collapsed) =>
    set({ sidebarCollapsed: collapsed }),
}))
