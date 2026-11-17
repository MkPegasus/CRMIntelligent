import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { cn, formatDate } from '@/utils'
import { taskService, leadService } from '@/lib/services'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
  Loader2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useToast } from '@/../hooks/use-toast'

interface Task {
  id: number
  titre: string
  deadline: string
  statut: string
  leadId: number
  userId: number
  userName: string
  createdAt: string
}

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
  fait: 'Completed',
}

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-slate-100 text-slate-700',
  fait: 'bg-green-100 text-green-700',
}

const statusIcons: Record<string, typeof Circle> = {
  pending: Circle,
  in_progress: Clock,
  completed: CheckCircle2,
  cancelled: AlertCircle,
  fait: CheckCircle2,
}

export function TasksPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [tasks, setTasks] = useState<Task[]>([])
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('all')
  const [addTaskOpen, setAddTaskOpen] = useState(false)
  const [newTask, setNewTask] = useState({ titre: '', deadline: '', leadId: '' })
  const [savingTask, setSavingTask] = useState(false)

  useEffect(() => {
    taskService.getAll()
      .then(res => setTasks(res.data))
      .catch(() => toast({ title: 'Erreur', description: 'Impossible de charger les tâches.', variant: 'destructive' }))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    leadService.getAll()
      .then(res => setLeads(res.data))
      .catch(() => {})
  }, [])

  if (!user) return null

  const isCompleted = (statut: string) => statut === 'completed' || statut === 'fait'

  const handleComplete = async (task: Task) => {
    if (isCompleted(task.statut)) return
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, statut: 'fait' } : t))
    try {
      await taskService.complete(task.id)
      toast({ title: 'Tâche complétée' })
    } catch {
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, statut: task.statut } : t))
      toast({ title: 'Erreur', variant: 'destructive' })
    }
  }

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingTask(true)
    try {
      const res = await taskService.create({
        titre: newTask.titre,
        deadline: newTask.deadline || null,
        leadId: newTask.leadId ? Number(newTask.leadId) : null,
        userId: user.id ?? null,
      })
      setTasks(prev => [...prev, res.data])
      setNewTask({ titre: '', deadline: '', leadId: '' })
      setAddTaskOpen(false)
      toast({ title: 'Tâche créée' })
    } catch {
      toast({ title: 'Erreur lors de la création', variant: 'destructive' })
    } finally {
      setSavingTask(false)
    }
  }

  let filtered = tasks

  if (searchQuery) {
    const q = searchQuery.toLowerCase()
    filtered = filtered.filter(t => t.titre.toLowerCase().includes(q))
  }

  if (statusFilter !== 'all') {
    filtered = filtered.filter(t => t.statut === statusFilter)
  }

  if (activeTab === 'today') {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1)
    filtered = filtered.filter(t => {
      const d = new Date(t.deadline)
      return d >= today && d < tomorrow
    })
  } else if (activeTab === 'overdue') {
    const today = new Date(); today.setHours(0, 0, 0, 0)
    filtered = filtered.filter(t => new Date(t.deadline) < today && !isCompleted(t.statut))
  } else if (activeTab === 'upcoming') {
    filtered = filtered.filter(t => new Date(t.deadline) > new Date() && !isCompleted(t.statut))
  }

  const count = (statut: string) => tasks.filter(t => t.statut === statut).length
  const completedCount = tasks.filter(t => isCompleted(t.statut)).length
  const overdueCount = tasks.filter(t => new Date(t.deadline) < new Date() && !isCompleted(t.statut)).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
          <p className="text-muted-foreground">Manage your tasks and follow-ups</p>
        </div>
        <Button onClick={() => setAddTaskOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{count('pending')}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">In Progress</CardTitle>
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{count('in_progress')}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Completed</CardTitle>
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-green-600">{completedCount}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue</CardTitle>
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-red-600">{overdueCount}</div></CardContent>
        </Card>
      </div>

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
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-6">
          <Card>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="divide-y">
                  {filtered.length === 0 ? (
                    <div className="py-12 text-center text-muted-foreground">No tasks found</div>
                  ) : (
                    filtered.map((task) => {
                      const StatusIcon = statusIcons[task.statut] ?? Circle
                      const isOverdue = new Date(task.deadline) < new Date() && !isCompleted(task.statut)

                      return (
                        <div key={task.id} className="flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors">
                          <Checkbox
                            checked={isCompleted(task.statut)}
                            onCheckedChange={() => handleComplete(task)}
                            className="h-5 w-5"
                          />
                          <div className="flex-1 min-w-0">
                            <p className={cn('font-medium', isCompleted(task.statut) && 'line-through text-muted-foreground')}>
                              {task.titre}
                            </p>
                            <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                              <span className={cn('flex items-center gap-1', isOverdue && 'text-red-600')}>
                                <Calendar className="h-3 w-3" />
                                {formatDate(task.deadline)}
                                {isOverdue && ' (Overdue)'}
                              </span>
                              {task.leadId && (
                                <Link to={`/leads/${task.leadId}`} className="flex items-center gap-1 text-primary hover:underline">
                                  <LinkIcon className="h-3 w-3" />
                                  Lead #{task.leadId}
                                </Link>
                              )}
                              <span>{task.userName}</span>
                            </div>
                          </div>
                          <Badge className={statusColors[task.statut] ?? ''}>
                            <StatusIcon className="h-3 w-3 mr-1" />
                            {statusLabels[task.statut] ?? task.statut}
                          </Badge>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleComplete(task)}>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Mark Complete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      )
                    })
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={addTaskOpen} onOpenChange={setAddTaskOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle tâche</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddTask} className="space-y-4">
            <div className="space-y-2">
              <Label>Titre *</Label>
              <Input
                value={newTask.titre}
                onChange={e => setNewTask({ ...newTask, titre: e.target.value })}
                placeholder="Ex: Rappeler le client"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Échéance</Label>
              <Input
                type="date"
                value={newTask.deadline}
                onChange={e => setNewTask({ ...newTask, deadline: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Lead associé</Label>
              <Select value={newTask.leadId} onValueChange={v => setNewTask({ ...newTask, leadId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un lead" />
                </SelectTrigger>
                <SelectContent>
                  {leads.map(l => (
                    <SelectItem key={l.id} value={String(l.id)}>{l.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAddTaskOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={savingTask}>
                {savingTask && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Créer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}