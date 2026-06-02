import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAuth } from '@/contexts/AuthContext'
import { useCrmStore } from '@/store/crmStore'
import { cn, formatCurrency, formatRelativeTime, getInitials } from '@/utils'
import { getUserById } from '@/services/mockData'
import type { Lead, LeadStatus } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Building2,
  Clock,
  DollarSign,
  GripVertical,
  Plus,
  MoreHorizontal,
  User,
} from 'lucide-react'

const pipelineStages: { id: LeadStatus; label: string; color: string }[] = [
  { id: 'new', label: 'New', color: 'border-t-slate-400' },
  { id: 'contacted', label: 'Contacted', color: 'border-t-blue-400' },
  { id: 'interested', label: 'Interested', color: 'border-t-purple-400' },
  { id: 'proposal_sent', label: 'Proposal Sent', color: 'border-t-amber-400' },
  { id: 'won', label: 'Won', color: 'border-t-green-400' },
  { id: 'lost', label: 'Lost', color: 'border-t-red-400' },
]

const priorityColors = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-600',
  high: 'bg-amber-100 text-amber-600',
  urgent: 'bg-red-100 text-red-600',
}

interface LeadCardProps {
  lead: Lead
  isDragging?: boolean
}

function LeadCard({ lead, isDragging }: LeadCardProps) {
  const assignedUser = getUserById(lead.assignedTo)

  return (
    <Card
      className={cn(
        'cursor-grab active:cursor-grabbing transition-shadow',
        isDragging && 'shadow-lg ring-2 ring-primary/20'
      )}
    >
      <CardContent className="p-3 space-y-3">
        <div className="flex items-start justify-between">
          <Link 
            to={`/leads/${lead.id}`} 
            className="font-medium text-sm hover:underline"
            onClick={(e) => isDragging && e.preventDefault()}
          >
            {lead.name}
          </Link>
          <Badge className={cn('text-xs', priorityColors[lead.priority])}>
            {lead.priority}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Building2 className="h-3 w-3" />
          <span className="truncate">{lead.company}</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs font-medium">
            <DollarSign className="h-3 w-3 text-green-600" />
            {formatCurrency(lead.estimatedValue)}
          </div>
          {assignedUser && (
            <Avatar className="h-6 w-6">
              <AvatarImage src={assignedUser.avatar} />
              <AvatarFallback className="text-[10px]">
                {getInitials(assignedUser.name)}
              </AvatarFallback>
            </Avatar>
          )}
        </div>

        {lead.lastInteraction && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {formatRelativeTime(lead.lastInteraction)}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

interface SortableLeadCardProps {
  lead: Lead
}

function SortableLeadCard({ lead }: SortableLeadCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <LeadCard lead={lead} isDragging={isDragging} />
    </div>
  )
}

interface PipelineColumnProps {
  stage: typeof pipelineStages[0]
  leads: Lead[]
}

function PipelineColumn({ stage, leads }: PipelineColumnProps) {
  const totalValue = leads.reduce((sum, lead) => sum + lead.estimatedValue, 0)

  return (
    <div className="flex flex-col min-w-[280px] w-[280px] bg-muted/30 rounded-lg">
      <div className={cn('p-3 border-t-4 rounded-t-lg', stage.color)}>
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-sm">{stage.label}</h3>
          <Badge variant="secondary" className="text-xs">
            {leads.length}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {formatCurrency(totalValue)}
        </p>
      </div>

      <ScrollArea className="flex-1 p-2">
        <SortableContext
          items={leads.map(l => l.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2 min-h-[200px]">
            {leads.map((lead) => (
              <SortableLeadCard key={lead.id} lead={lead} />
            ))}
          </div>
        </SortableContext>
      </ScrollArea>

      <div className="p-2 border-t">
        <Button variant="ghost" size="sm" className="w-full justify-start text-muted-foreground">
          <Plus className="h-4 w-4" />
          Add Lead
        </Button>
      </div>
    </div>
  )
}

export function PipelinePage() {
  const { user } = useAuth()
  const { leads, updateLeadStatus } = useCrmStore()
  const [activeId, setActiveId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  if (!user) return null

  // Filter leads based on role
  const filteredLeads = user.role === 'sales_rep'
    ? leads.filter(l => l.assignedTo === user.id)
    : leads

  const activeLead = activeId ? filteredLeads.find(l => l.id === activeId) : null

  const getLeadsByStatus = (status: LeadStatus) =>
    filteredLeads.filter(lead => lead.status === status)

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const leadId = active.id as string
    const overId = over.id as string

    // Check if dropped over a column
    const targetStage = pipelineStages.find(s => s.id === overId)
    if (targetStage) {
      updateLeadStatus(leadId, targetStage.id)
      return
    }

    // Check if dropped over another lead
    const targetLead = filteredLeads.find(l => l.id === overId)
    if (targetLead) {
      updateLeadStatus(leadId, targetLead.status)
    }
  }

  // Calculate totals
  const totalPipelineValue = filteredLeads
    .filter(l => !['won', 'lost'].includes(l.status))
    .reduce((sum, l) => sum + l.estimatedValue, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pipeline</h1>
          <p className="text-muted-foreground">
            Drag and drop leads to update their status
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Total Pipeline Value</p>
            <p className="text-xl font-bold">{formatCurrency(totalPipelineValue)}</p>
          </div>
          <Button>
            <Plus className="h-4 w-4" />
            Add Lead
          </Button>
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {pipelineStages.map((stage) => (
            <PipelineColumn
              key={stage.id}
              stage={stage}
              leads={getLeadsByStatus(stage.id)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeLead && <LeadCard lead={activeLead} isDragging />}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
