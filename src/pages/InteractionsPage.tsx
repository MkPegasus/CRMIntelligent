import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { cn, formatDate, formatRelativeTime, getInitials } from '@/utils'
import { mockInteractions, getUserById, getLeadById } from '@/services/mockData'
import type { InteractionType } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
} from 'lucide-react'

const interactionTypes: { id: InteractionType; label: string; icon: typeof Phone }[] = [
  { id: 'call', label: 'Call', icon: Phone },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'meeting', label: 'Meeting', icon: Video },
  { id: 'note', label: 'Note', icon: FileText },
  { id: 'task', label: 'Task', icon: CheckSquare },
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
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  if (!user) return null

  let filteredInteractions = [...mockInteractions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  if (searchQuery) {
    const query = searchQuery.toLowerCase()
    filteredInteractions = filteredInteractions.filter(
      i =>
        i.title.toLowerCase().includes(query) ||
        i.content.toLowerCase().includes(query)
    )
  }

  if (typeFilter !== 'all') {
    filteredInteractions = filteredInteractions.filter(i => i.type === typeFilter)
  }

  // Stats
  const callCount = mockInteractions.filter(i => i.type === 'call').length
  const emailCount = mockInteractions.filter(i => i.type === 'email').length
  const meetingCount = mockInteractions.filter(i => i.type === 'meeting').length
  const totalDuration = mockInteractions
    .filter(i => i.duration)
    .reduce((sum, i) => sum + (i.duration || 0), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Interactions</h1>
          <p className="text-muted-foreground">
            Track all customer interactions and communications
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          Log Interaction
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Calls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-green-600" />
              <span className="text-2xl font-bold">{callCount}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Emails
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <span className="text-2xl font-bold">{emailCount}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Meetings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-purple-600" />
              <span className="text-2xl font-bold">{meetingCount}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Time
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-600" />
              <span className="text-2xl font-bold">{totalDuration}m</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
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
                {interactionTypes.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Interactions Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Interaction Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {filteredInteractions.map((interaction, index) => {
              const interactionType = interactionTypes.find(t => t.id === interaction.type)
              const Icon = interactionType?.icon || FileText
              const interactionUser = getUserById(interaction.userId)
              const lead = getLeadById(interaction.leadId)

              return (
                <div key={interaction.id} className="relative flex gap-4">
                  {index < filteredInteractions.length - 1 && (
                    <div className="absolute left-5 top-12 bottom-0 w-px bg-border" />
                  )}
                  <div className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-full',
                    interactionColors[interaction.type]
                  )}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{interaction.title}</p>
                        {lead && (
                          <Link 
                            to={`/leads/${lead.id}`}
                            className="flex items-center gap-1 text-sm text-primary hover:underline mt-0.5"
                          >
                            <Building2 className="h-3 w-3" />
                            {lead.company} - {lead.name}
                          </Link>
                        )}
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
                    <p className="text-sm text-muted-foreground">{interaction.content}</p>
                    <div className="flex items-center gap-4 pt-1">
                      {interactionUser && (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={interactionUser.avatar} />
                            <AvatarFallback className="text-[10px]">
                              {getInitials(interactionUser.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-muted-foreground">
                            {interactionUser.name}
                          </span>
                        </div>
                      )}
                      {interaction.duration && (
                        <Badge variant="secondary" className="text-xs">
                          <Clock className="h-3 w-3 mr-1" />
                          {interaction.duration} min
                        </Badge>
                      )}
                      <Badge className={interactionColors[interaction.type]}>
                        {interactionType?.label}
                      </Badge>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
