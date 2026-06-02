import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useCrmStore } from '@/store/crmStore'
import { cn, formatDate, getInitials } from '@/utils'
import { getUserById, getLeadById } from '@/services/mockData'
import type { Task, TaskStatus, Priority } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Search,
  Plus,
  MoreHorizontal,
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
  AlertCircle,
  Link as LinkIcon,
  Edit,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const statusLabels: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

const statusColors: Record<TaskStatus, string> = {
  pending: 'bg-amber-100 text-amber-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-slate-100 text-slate-700',
}

const priorityColors: Record<Priority, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-600',
  high: 'bg-amber-100 text-amber-600',
  urgent: 'bg-red-100 text-red-600',
}

const statusIcons: Record<TaskStatus, typeof Circle> = {
  pending: Circle,
  in_progress: Clock,
  completed: CheckCircle2,
  cancelled: AlertCircle,
}

export function TasksPage() {
  const { user } = useAuth()
  const { tasks, updateTaskStatus } = useCrmStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState('all')

  if (!user) return null

  // Filter tasks based on role
  let filteredTasks = user.role === 'sales_rep'
    ? tasks.filter(t => t.assignedTo === user.id)
    : tasks

  // Apply search
  if (searchQuery) {
    const query = searchQuery.toLowerCase()
    filteredTasks = filteredTasks.filter(t =>
      t.title.toLowerCase().includes(query)
    )
  }

  // Apply status filter
  if (statusFilter !== 'all') {
    filteredTasks = filteredTasks.filter(t => t.status === statusFilter)
  }

  // Apply tab filter
  if (activeTab === 'today') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    filteredTasks = filteredTasks.filter(t => {
      const dueDate = new Date(t.dueDate)
      return dueDate >= today && dueDate < tomorrow
    })
  } else if (activeTab === 'overdue') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    filteredTasks = filteredTasks.filter(t => {
      const dueDate = new Date(t.dueDate)
      return dueDate < today && t.status !== 'completed'
    })
  } else if (activeTab === 'upcoming') {
    const today = new Date()
    filteredTasks = filteredTasks.filter(t => {
      const dueDate = new Date(t.dueDate)
      return dueDate > today && t.status !== 'completed'
    })
  }

  const handleToggleComplete = (taskId: string, currentStatus: TaskStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed'
    updateTaskStatus(taskId, newStatus)
  }

  // Stats
  const pendingCount = tasks.filter(t => t.status === 'pending').length
  const inProgressCount = tasks.filter(t => t.status === 'in_progress').length
  const completedCount = tasks.filter(t => t.status === 'completed').length
  const overdueCount = tasks.filter(t => {
    const dueDate = new Date(t.dueDate)
    return dueDate < new Date() && t.status !== 'completed'
  }).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground">
            Manage your tasks and follow-ups
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inProgressCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Filters */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="overdue">Overdue</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-4">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {filteredTasks.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    No tasks found
                  </div>
                ) : (
                  filteredTasks.map((task) => {
                    const assignedUser = getUserById(task.assignedTo)
                    const linkedLead = task.leadId ? getLeadById(task.leadId) : null
                    const StatusIcon = statusIcons[task.status]
                    const isOverdue = new Date(task.dueDate) < new Date() && task.status !== 'completed'

                    return (
                      <div
                        key={task.id}
                        className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors"
                      >
                        <Checkbox
                          checked={task.status === 'completed'}
                          onCheckedChange={() => handleToggleComplete(task.id, task.status)}
                          className="h-5 w-5"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className={cn(
                              'font-medium',
                              task.status === 'completed' && 'line-through text-muted-foreground'
                            )}>
                              {task.title}
                            </p>
                            <Badge className={priorityColors[task.priority]}>
                              {task.priority}
                            </Badge>
                          </div>
                          {task.description && (
                            <p className="text-sm text-muted-foreground truncate">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            <span className={cn(
                              'flex items-center gap-1',
                              isOverdue && 'text-red-600'
                            )}>
                              <Calendar className="h-3 w-3" />
                              {formatDate(task.dueDate)}
                              {isOverdue && ' (Overdue)'}
                            </span>
                            {linkedLead && (
                              <Link 
                                to={`/leads/${linkedLead.id}`}
                                className="flex items-center gap-1 text-primary hover:underline"
                              >
                                <LinkIcon className="h-3 w-3" />
                                {linkedLead.company}
                              </Link>
                            )}
                          </div>
                        </div>
                        <Badge className={statusColors[task.status]}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusLabels[task.status]}
                        </Badge>
                        {assignedUser && (
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={assignedUser.avatar} />
                            <AvatarFallback className="text-xs">
                              {getInitials(assignedUser.name)}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Task
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => updateTaskStatus(task.id, 'in_progress')}
                            >
                              <Clock className="mr-2 h-4 w-4" />
                              Mark In Progress
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => updateTaskStatus(task.id, 'completed')}
                            >
                              <CheckCircle2 className="mr-2 h-4 w-4" />
                              Mark Complete
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Task
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
