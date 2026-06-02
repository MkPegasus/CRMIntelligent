// User roles
export type UserRole = 'admin' | 'manager' | 'sales_rep' | 'viewer'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  teamId?: string
  isActive: boolean
  lastActive: string
}

// Lead and Pipeline
export type LeadStatus = 'new' | 'contacted' | 'interested' | 'proposal_sent' | 'won' | 'lost'
export type Priority = 'low' | 'medium' | 'high' | 'urgent'

export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  company: string
  position: string
  status: LeadStatus
  priority: Priority
  estimatedValue: number
  assignedTo: string
  createdAt: string
  updatedAt: string
  lastInteraction?: string
  source: string
  notes?: string
  tags: string[]
}

// Contact
export interface Contact {
  id: string
  name: string
  email: string
  phone: string
  company: string
  position: string
  leadId?: string
  createdAt: string
  updatedAt: string
}

// Interactions
export type InteractionType = 'call' | 'email' | 'meeting' | 'note' | 'task'

export interface Interaction {
  id: string
  leadId: string
  userId: string
  type: InteractionType
  title: string
  content: string
  createdAt: string
  duration?: number
}

// Tasks
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'

export interface Task {
  id: string
  title: string
  description?: string
  status: TaskStatus
  priority: Priority
  dueDate: string
  assignedTo: string
  leadId?: string
  createdAt: string
  completedAt?: string
}

// Analytics
export interface SalesMetrics {
  totalLeads: number
  newLeads: number
  wonDeals: number
  lostDeals: number
  conversionRate: number
  totalRevenue: number
  averageDealSize: number
  pipelineValue: number
}

export interface TeamMember {
  id: string
  name: string
  email: string
  avatar?: string
  leadsCount: number
  wonDeals: number
  revenue: number
}

// Activity log
export interface ActivityLog {
  id: string
  userId: string
  userName: string
  action: string
  target: string
  targetType: 'lead' | 'contact' | 'task' | 'user' | 'system'
  createdAt: string
}

// Navigation
export interface NavItem {
  label: string
  path: string
  icon: string
  roles: UserRole[]
  badge?: number
}
