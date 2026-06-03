import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { cn, formatDate, formatRelativeTime } from '@/utils'
import { interactionService } from '@/lib/services'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  Plus,
  Phone,
  Mail,
  Video,
  FileText,
  CheckSquare,
  Clock,
  Building2,
  Loader2,
} from 'lucide-react'
import { useToast } from '@/../hooks/use-toast'

type InteractionType = 'call' | 'email' | 'meeting' | 'note' | 'task'

interface Interaction {
  id: number
  type: InteractionType
  contenu: string
  leadId: number
  userId: number
  userName: string
  createdAt: string
}

const interactionTypes = [
  { id: 'call' as InteractionType, label: 'Call', icon: Phone },
  { id: 'email' as InteractionType, label: 'Email', icon: Mail },
  { id: 'meeting' as InteractionType, label: 'Meeting', icon: Video },
  { id: 'note' as InteractionType, label: 'Note', icon: FileText },
  { id: 'task' as InteractionType, label: 'Task', icon: CheckSquare },
]

const interactionColors: Record<InteractionType, string> = {
  call: 'bg-green-100 text-green-700',
  email: 'bg-blue-100 text-blue-700',
  meeting: 'bg-purple-100 text-purple-700',
  note: 'bg-slate-100 text-slate-700',
  task: 'bg-amber-100 text-amber-700',
}

export function InteractionsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [interactions, setInteractions] = useState<Interaction[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  useEffect(() => {
    interactionService.getAll()
      .then(res => setInteractions(res.data))
      .catch(() => toast({ title: 'Erreur', description: 'Impossible de charger les interactions.', variant: 'destructive' }))
      .finally(() => setLoading(false))
  }, [])

  if (!user) return null

  const filtered = interactions
    .filter(i => typeFilter === 'all' || i.type === typeFilter)
    .filter(i => {
      if (!searchQuery) return true
      const q = searchQuery.toLowerCase()
      return i.contenu.toLowerCase().includes(q) || i.userName.toLowerCase().includes(q)
    })

  const count = (type: InteractionType) => interactions.filter(i => i.type === type).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Interactions</h1>
          <p className="text-muted-foreground">Track all customer interactions and communications</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Log Interaction
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Calls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-green-600" />
              <span className="text-2xl font-bold">{count('call')}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Emails</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <span className="text-2xl font-bold">{count('email')}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-purple-600" />
              <span className="text-2xl font-bold">{count('meeting')}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600" />
              <span className="text-2xl font-bold">{interactions.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search interactions..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {interactionTypes.map(t => (
                  <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Interaction Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-6">
              {filtered.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No interactions found.</p>
              ) : (
                filtered.map((interaction, index) => {
                  const typeDef = interactionTypes.find(t => t.id === interaction.type)
                  const Icon = typeDef?.icon || FileText

                  return (
                    <div key={interaction.id} className="relative flex gap-4">
                      {index < filtered.length - 1 && (
                        <div className="absolute left-5 top-12 bottom-0 w-px bg-border" />
                      )}
                      <div className={cn(
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                        interactionColors[interaction.type]
                      )}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <Link
                              to={`/leads/${interaction.leadId}`}
                              className="flex items-center gap-1 text-sm text-primary hover:underline"
                            >
                              <Building2 className="h-3 w-3" />
                              Lead #{interaction.leadId}
                            </Link>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">
                              {formatRelativeTime(interaction.createdAt)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(interaction.createdAt)}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{interaction.contenu}</p>
                        <div className="flex items-center gap-4 pt-1">
                          <span className="text-xs text-muted-foreground">{interaction.userName}</span>
                          <Badge className={interactionColors[interaction.type]}>
                            {typeDef?.label}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}