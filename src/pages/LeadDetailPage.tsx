import { useParams, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useCRMStore } from '@/store/crmStore'
import { cn, formatCurrency, formatDate, formatRelativeTime, getInitials } from '@/utils'
import { getLeadById, getUserById, getInteractionsByLead, getTasksByUser } from '@/services/mockData'
import type { LeadStatus, InteractionType } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  Globe,
  Calendar,
  Clock,
  Tag,
  DollarSign,
  User,
  MessageSquare,
  CheckSquare,
  Sparkles,
  Send,
  FileText,
  Video,
  Edit,
  MoreHorizontal,
  TrendingUp,
  AlertCircle,
} from 'lucide-react'

const statusLabels: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  interested: 'Interested',
  proposal_sent: 'Proposal Sent',
  won: 'Won',
  lost: 'Lost',
}

const statusColors: Record<LeadStatus, string> = {
  new: 'bg-slate-100 text-slate-700 border-slate-300',
  contacted: 'bg-blue-100 text-blue-700 border-blue-300',
  interested: 'bg-purple-100 text-purple-700 border-purple-300',
  proposal_sent: 'bg-amber-100 text-amber-700 border-amber-300',
  won: 'bg-green-100 text-green-700 border-green-300',
  lost: 'bg-red-100 text-red-700 border-red-300',
}

const interactionIcons: Record<InteractionType, typeof Phone> = {
  call: Phone,
  email: Mail,
  meeting: Video,
  note: FileText,
  task: CheckSquare,
}

const interactionColors: Record<InteractionType, string> = {
  call: 'bg-green-100 text-green-700',
  email: 'bg-blue-100 text-blue-700',
  meeting: 'bg-purple-100 text-purple-700',
  note: 'bg-slate-100 text-slate-700',
  task: 'bg-amber-100 text-amber-700',
}

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const { leads, tasks, updateLeadStatus } = useCRMStore()

  const lead = leads.find(l => l.id === id) || getLeadById(id || '')
  const assignedUser = lead ? getUserById(lead.assignedTo) : null
  const interactions = lead ? getInteractionsByLead(lead.id) : []
  const leadTasks = tasks.filter(t => t.leadId === id)

  if (!lead || !user) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Lead not found</h2>
        <Button asChild>
          <Link to="/leads">Back to Leads</Link>
        </Button>
      </div>
    )
  }

  const handleStatusChange = (newStatus: LeadStatus) => {
    updateLeadStatus(lead.id, newStatus)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/leads">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-foreground">{lead.name}</h1>
              <Badge className={cn('border', statusColors[lead.status])}>
                {statusLabels[lead.status]}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Building2 className="h-4 w-4" />
                {lead.company}
              </span>
              <span>{lead.position}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Edit className="h-4 w-4" />
            Edit
          </Button>
          <Button>
            <Mail className="h-4 w-4" />
            Send Email
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Details & Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Pipeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pipeline Stage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                {Object.entries(statusLabels).slice(0, 5).map(([status, label], index) => {
                  const isActive = status === lead.status
                  const isPast = Object.keys(statusLabels).indexOf(lead.status) > index
                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(status as LeadStatus)}
                      className={cn(
                        'flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors',
                        isActive && statusColors[status as LeadStatus],
                        isPast && 'bg-muted text-muted-foreground',
                        !isActive && !isPast && 'bg-muted/50 text-muted-foreground hover:bg-muted'
                      )}
                    >
                      {label}
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="activity" className="space-y-4">
            <TabsList>
              <TabsTrigger value="activity">Activity Timeline</TabsTrigger>
              <TabsTrigger value="tasks">Tasks ({leadTasks.length})</TabsTrigger>
              <TabsTrigger value="notes">Notes</TabsTrigger>
            </TabsList>

            <TabsContent value="activity" className="space-y-4">
              {/* Add Interaction */}
              <Card>
                <CardContent className="pt-4">
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar} />
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-3">
                      <Textarea placeholder="Add a note or log an interaction..." className="min-h-[80px]" />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm">
                            <Phone className="h-4 w-4" />
                            Call
                          </Button>
                          <Button variant="outline" size="sm">
                            <Mail className="h-4 w-4" />
                            Email
                          </Button>
                          <Button variant="outline" size="sm">
                            <Video className="h-4 w-4" />
                            Meeting
                          </Button>
                        </div>
                        <Button size="sm">
                          <Send className="h-4 w-4" />
                          Save
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Activity History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {interactions.map((interaction, index) => {
                      const Icon = interactionIcons[interaction.type]
                      const interactionUser = getUserById(interaction.userId)
                      return (
                        <div key={interaction.id} className="relative flex gap-4">
                          {index < interactions.length - 1 && (
                            <div className="absolute left-4 top-10 bottom-0 w-px bg-border" />
                          )}
                          <div className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                            interactionColors[interaction.type]
                          )}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium">{interaction.title}</p>
                              <span className="text-xs text-muted-foreground">
                                {formatRelativeTime(interaction.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">{interaction.content}</p>
                            {interactionUser && (
                              <div className="flex items-center gap-2 pt-1">
                                <Avatar className="h-5 w-5">
                                  <AvatarImage src={interactionUser.avatar} />
                                  <AvatarFallback className="text-[10px]">
                                    {getInitials(interactionUser.name)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-xs text-muted-foreground">
                                  {interactionUser.name}
                                </span>
                                {interaction.duration && (
                                  <span className="text-xs text-muted-foreground">
                                    · {interaction.duration} min
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tasks">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Related Tasks</CardTitle>
                  <Button size="sm">Add Task</Button>
                </CardHeader>
                <CardContent>
                  {leadTasks.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      No tasks associated with this lead
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {leadTasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex items-center gap-3 p-3 rounded-lg border"
                        >
                          <div className={cn(
                            'h-2 w-2 rounded-full',
                            task.status === 'completed' && 'bg-green-500',
                            task.status === 'in_progress' && 'bg-blue-500',
                            task.status === 'pending' && 'bg-amber-500'
                          )} />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{task.title}</p>
                            <p className="text-xs text-muted-foreground">
                              Due {formatDate(task.dueDate)}
                            </p>
                          </div>
                          <Badge variant="outline">{task.status}</Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="notes">
              <Card>
                <CardContent className="pt-6">
                  <Textarea 
                    placeholder="Add internal notes about this lead..." 
                    className="min-h-[200px]"
                    defaultValue={lead.notes || ''}
                  />
                  <div className="flex justify-end mt-4">
                    <Button>Save Notes</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${lead.email}`} className="text-sm hover:underline">
                  {lead.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <a href={`tel:${lead.phone}`} className="text-sm hover:underline">
                  {lead.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{lead.company}</span>
              </div>
              <Separator />
              <div className="flex items-center gap-3">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{formatCurrency(lead.estimatedValue)}</p>
                  <p className="text-xs text-muted-foreground">Estimated Value</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm">{formatDate(lead.createdAt)}</p>
                  <p className="text-xs text-muted-foreground">Created</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Tag className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm">{lead.source}</p>
                  <p className="text-xs text-muted-foreground">Source</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Assigned To */}
          {assignedUser && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Assigned To</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={assignedUser.avatar} />
                    <AvatarFallback>{getInitials(assignedUser.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{assignedUser.name}</p>
                    <p className="text-xs text-muted-foreground">{assignedUser.email}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tags */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {lead.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
                <Button variant="ghost" size="sm" className="h-6 px-2">
                  + Add
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* AI Summary */}
          <Card className="border-accent/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <CardTitle className="text-base">AI Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                {lead.name} from {lead.company} is a {lead.priority} priority lead interested in 
                enterprise solutions. Last interaction was a discovery call discussing infrastructure 
                challenges. High likelihood of conversion based on engagement patterns.
              </p>
              <Separator />
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-2">AI Recommendations</p>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <Mail className="h-4 w-4" />
                    Generate Follow-up Email
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start">
                    <TrendingUp className="h-4 w-4" />
                    View Win Probability
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
