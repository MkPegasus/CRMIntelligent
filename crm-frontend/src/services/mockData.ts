import type { User, Lead, Contact, Task, Interaction, ActivityLog, TeamMember } from '@/types'

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    role: 'sales_rep',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    teamId: 'team-1',
    isActive: true,
    lastActive: '2024-01-23T14:30:00Z',
  },
  {
    id: 'user-2',
    name: 'Michael Chen',
    email: 'michael.chen@company.com',
    role: 'sales_rep',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    teamId: 'team-1',
    isActive: true,
    lastActive: '2024-01-23T12:15:00Z',
  },
  {
    id: 'user-3',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@company.com',
    role: 'manager',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    teamId: 'team-1',
    isActive: true,
    lastActive: '2024-01-23T10:00:00Z',
  },
  {
    id: 'user-4',
    name: 'David Kim',
    email: 'david.kim@company.com',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    isActive: true,
    lastActive: '2024-01-23T09:45:00Z',
  },
  {
    id: 'user-5',
    name: 'Rachel Green',
    email: 'rachel.green@company.com',
    role: 'viewer',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rachel',
    teamId: 'team-1',
    isActive: false,
    lastActive: '2024-01-10T16:00:00Z',
  },
]

// Mock Leads
export const mockLeads: Lead[] = [
  {
    id: 'lead-1',
    name: 'John Smith',
    email: 'john.smith@techcorp.com',
    phone: '+1 (555) 123-4567',
    company: 'TechCorp Solutions',
    position: 'CTO',
    status: 'interested',
    priority: 'high',
    estimatedValue: 75000,
    assignedTo: 'user-1',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:22:00Z',
    lastInteraction: '2024-01-20T14:22:00Z',
    source: 'Website',
    tags: ['Enterprise', 'Tech'],
  },
  {
    id: 'lead-2',
    name: 'Amanda White',
    email: 'amanda.white@globex.com',
    phone: '+1 (555) 234-5678',
    company: 'Globex Industries',
    position: 'VP of Operations',
    status: 'proposal_sent',
    priority: 'urgent',
    estimatedValue: 120000,
    assignedTo: 'user-1',
    createdAt: '2024-01-10T09:15:00Z',
    updatedAt: '2024-01-19T11:45:00Z',
    lastInteraction: '2024-01-19T11:45:00Z',
    source: 'Referral',
    tags: ['Enterprise', 'Manufacturing'],
  },
  {
    id: 'lead-3',
    name: 'Robert Martinez',
    email: 'robert.m@startupxyz.io',
    phone: '+1 (555) 345-6789',
    company: 'StartupXYZ',
    position: 'Founder',
    status: 'new',
    priority: 'medium',
    estimatedValue: 25000,
    assignedTo: 'user-2',
    createdAt: '2024-01-22T16:00:00Z',
    updatedAt: '2024-01-22T16:00:00Z',
    source: 'LinkedIn',
    tags: ['Startup', 'SaaS'],
  },
  {
    id: 'lead-4',
    name: 'Lisa Thompson',
    email: 'lisa.t@retailplus.com',
    phone: '+1 (555) 456-7890',
    company: 'RetailPlus Inc',
    position: 'Head of Digital',
    status: 'contacted',
    priority: 'high',
    estimatedValue: 85000,
    assignedTo: 'user-2',
    createdAt: '2024-01-18T08:30:00Z',
    updatedAt: '2024-01-21T10:15:00Z',
    lastInteraction: '2024-01-21T10:15:00Z',
    source: 'Trade Show',
    tags: ['Retail', 'E-commerce'],
  },
  {
    id: 'lead-5',
    name: 'James Wilson',
    email: 'jwilson@financeco.com',
    phone: '+1 (555) 567-8901',
    company: 'FinanceCo',
    position: 'CFO',
    status: 'won',
    priority: 'high',
    estimatedValue: 150000,
    assignedTo: 'user-1',
    createdAt: '2023-12-01T11:00:00Z',
    updatedAt: '2024-01-15T09:30:00Z',
    lastInteraction: '2024-01-15T09:30:00Z',
    source: 'Cold Email',
    tags: ['Finance', 'Enterprise'],
  },
  {
    id: 'lead-6',
    name: 'Patricia Lee',
    email: 'patricia@healthtech.io',
    phone: '+1 (555) 678-9012',
    company: 'HealthTech Solutions',
    position: 'CEO',
    status: 'lost',
    priority: 'medium',
    estimatedValue: 45000,
    assignedTo: 'user-2',
    createdAt: '2023-11-20T14:45:00Z',
    updatedAt: '2024-01-10T16:20:00Z',
    lastInteraction: '2024-01-10T16:20:00Z',
    source: 'Website',
    notes: 'Went with competitor due to pricing',
    tags: ['Healthcare', 'Tech'],
  },
  {
    id: 'lead-7',
    name: 'Daniel Brown',
    email: 'daniel.b@mediagroup.com',
    phone: '+1 (555) 789-0123',
    company: 'Media Group International',
    position: 'Marketing Director',
    status: 'interested',
    priority: 'medium',
    estimatedValue: 55000,
    assignedTo: 'user-1',
    createdAt: '2024-01-17T13:20:00Z',
    updatedAt: '2024-01-22T09:10:00Z',
    lastInteraction: '2024-01-22T09:10:00Z',
    source: 'Webinar',
    tags: ['Media', 'Marketing'],
  },
  {
    id: 'lead-8',
    name: 'Jennifer Davis',
    email: 'jdavis@logisticspro.com',
    phone: '+1 (555) 890-1234',
    company: 'LogisticsPro',
    position: 'Operations Manager',
    status: 'new',
    priority: 'low',
    estimatedValue: 35000,
    assignedTo: 'user-2',
    createdAt: '2024-01-23T07:45:00Z',
    updatedAt: '2024-01-23T07:45:00Z',
    source: 'Partner Referral',
    tags: ['Logistics', 'SMB'],
  },
]

// Mock Contacts
export const mockContacts: Contact[] = [
  {
    id: 'contact-1',
    name: 'John Smith',
    email: 'john.smith@techcorp.com',
    phone: '+1 (555) 123-4567',
    company: 'TechCorp Solutions',
    position: 'CTO',
    leadId: 'lead-1',
    createdAt: '2024-01-15T10:30:00Z',
    updatedAt: '2024-01-20T14:22:00Z',
  },
  {
    id: 'contact-2',
    name: 'Amanda White',
    email: 'amanda.white@globex.com',
    phone: '+1 (555) 234-5678',
    company: 'Globex Industries',
    position: 'VP of Operations',
    leadId: 'lead-2',
    createdAt: '2024-01-10T09:15:00Z',
    updatedAt: '2024-01-19T11:45:00Z',
  },
  {
    id: 'contact-3',
    name: 'Mark Johnson',
    email: 'mark.j@techcorp.com',
    phone: '+1 (555) 111-2222',
    company: 'TechCorp Solutions',
    position: 'IT Director',
    leadId: 'lead-1',
    createdAt: '2024-01-16T14:00:00Z',
    updatedAt: '2024-01-16T14:00:00Z',
  },
]

// Mock Tasks
export const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Follow up with TechCorp on proposal',
    description: 'Send revised pricing and schedule demo call',
    status: 'pending',
    priority: 'high',
    dueDate: '2024-01-25T17:00:00Z',
    assignedTo: 'user-1',
    leadId: 'lead-1',
    createdAt: '2024-01-20T14:22:00Z',
  },
  {
    id: 'task-2',
    title: 'Prepare contract for Globex',
    description: 'Draft final contract based on agreed terms',
    status: 'in_progress',
    priority: 'urgent',
    dueDate: '2024-01-24T12:00:00Z',
    assignedTo: 'user-1',
    leadId: 'lead-2',
    createdAt: '2024-01-19T11:45:00Z',
  },
  {
    id: 'task-3',
    title: 'Initial discovery call with StartupXYZ',
    description: 'Understand requirements and budget',
    status: 'pending',
    priority: 'medium',
    dueDate: '2024-01-26T10:00:00Z',
    assignedTo: 'user-2',
    leadId: 'lead-3',
    createdAt: '2024-01-22T16:00:00Z',
  },
  {
    id: 'task-4',
    title: 'Send product demo to RetailPlus',
    status: 'completed',
    priority: 'high',
    dueDate: '2024-01-21T15:00:00Z',
    assignedTo: 'user-2',
    leadId: 'lead-4',
    createdAt: '2024-01-18T08:30:00Z',
    completedAt: '2024-01-21T10:15:00Z',
  },
  {
    id: 'task-5',
    title: 'Quarterly sales review preparation',
    description: 'Compile Q4 numbers and projections',
    status: 'pending',
    priority: 'medium',
    dueDate: '2024-01-28T09:00:00Z',
    assignedTo: 'user-3',
    createdAt: '2024-01-20T08:00:00Z',
  },
]

// Mock Interactions
export const mockInteractions: Interaction[] = [
  {
    id: 'int-1',
    leadId: 'lead-1',
    userId: 'user-1',
    type: 'call',
    title: 'Discovery Call',
    content: 'Discussed their current infrastructure challenges. They need a solution that integrates with their existing ERP system. Very interested in our enterprise tier.',
    createdAt: '2024-01-20T14:22:00Z',
    duration: 45,
  },
  {
    id: 'int-2',
    leadId: 'lead-1',
    userId: 'user-1',
    type: 'email',
    title: 'Sent pricing proposal',
    content: 'Shared enterprise pricing with 15% volume discount based on 3-year commitment.',
    createdAt: '2024-01-18T11:00:00Z',
  },
  {
    id: 'int-3',
    leadId: 'lead-2',
    userId: 'user-1',
    type: 'meeting',
    title: 'On-site Demo',
    content: 'Presented solution to their leadership team. CFO had questions about ROI - sent follow-up materials.',
    createdAt: '2024-01-19T11:45:00Z',
    duration: 90,
  },
  {
    id: 'int-4',
    leadId: 'lead-4',
    userId: 'user-2',
    type: 'call',
    title: 'Product Walkthrough',
    content: 'Showed e-commerce integration features. They were impressed with the inventory sync capabilities.',
    createdAt: '2024-01-21T10:15:00Z',
    duration: 30,
  },
  {
    id: 'int-5',
    leadId: 'lead-7',
    userId: 'user-1',
    type: 'note',
    title: 'Internal Note',
    content: 'Need to loop in technical team for custom API requirements.',
    createdAt: '2024-01-22T09:10:00Z',
  },
]

// Mock Activity Log
export const mockActivityLog: ActivityLog[] = [
  {
    id: 'act-1',
    userId: 'user-1',
    userName: 'Sarah Johnson',
    action: 'updated status to Interested',
    target: 'TechCorp Solutions',
    targetType: 'lead',
    createdAt: '2024-01-22T14:22:00Z',
  },
  {
    id: 'act-2',
    userId: 'user-1',
    userName: 'Sarah Johnson',
    action: 'added a call note',
    target: 'TechCorp Solutions',
    targetType: 'lead',
    createdAt: '2024-01-22T14:20:00Z',
  },
  {
    id: 'act-3',
    userId: 'user-2',
    userName: 'Michael Chen',
    action: 'completed task',
    target: 'Send product demo to RetailPlus',
    targetType: 'task',
    createdAt: '2024-01-21T10:15:00Z',
  },
  {
    id: 'act-4',
    userId: 'user-1',
    userName: 'Sarah Johnson',
    action: 'sent proposal',
    target: 'Globex Industries',
    targetType: 'lead',
    createdAt: '2024-01-19T11:45:00Z',
  },
  {
    id: 'act-5',
    userId: 'user-3',
    userName: 'Emily Rodriguez',
    action: 'reassigned lead',
    target: 'StartupXYZ',
    targetType: 'lead',
    createdAt: '2024-01-22T16:00:00Z',
  },
]

// Mock Team Members (for manager view)
export const mockTeamMembers: TeamMember[] = [
  {
    id: 'user-1',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    leadsCount: 12,
    wonDeals: 4,
    revenue: 285000,
  },
  {
    id: 'user-2',
    name: 'Michael Chen',
    email: 'michael.chen@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    leadsCount: 8,
    wonDeals: 2,
    revenue: 125000,
  },
]

// Helper function to get user by ID
export function getUserById(id: string): User | undefined {
  return mockUsers.find(user => user.id === id)
}

// Helper function to get lead by ID
export function getLeadById(id: string): Lead | undefined {
  return mockLeads.find(lead => lead.id === id)
}

// Helper function to get leads by user
export function getLeadsByUser(userId: string): Lead[] {
  return mockLeads.filter(lead => lead.assignedTo === userId)
}

// Helper function to get tasks by user
export function getTasksByUser(userId: string): Task[] {
  return mockTasks.filter(task => task.assignedTo === userId)
}

// Helper function to get interactions by lead
export function getInteractionsByLead(leadId: string): Interaction[] {
  return mockInteractions.filter(int => int.leadId === leadId)
}
