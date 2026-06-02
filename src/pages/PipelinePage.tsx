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
  useDroppable,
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Clock,
  DollarSign,
  Plus,
} from 'lucide-react'

const pipelineStages: { id: LeadStatus; label: string; barColor: string }[] = [
  { id: 'new', label: 'New', barColor: 'bg-emerald-500' },
  { id: 'contacted', label: 'Contacted', barColor: 'bg-teal-500' },
  { id: 'interested', label: 'Interested', barColor: 'bg-violet-500' },
  { id: 'proposal_sent', label: 'Proposal Sent', barColor: 'bg-pink-500' },
  { id: 'won', label: 'Won', barColor: 'bg-green-600' },
  { id: 'lost', label: 'Lost', barColor: 'bg-red-500' },
]

const priorityConfig = {
  low: { label: 'low', className: 'bg-slate-100 text-slate-700' },
  medium: { label: 'medium', className: 'bg-blue-100 text-blue-700' },
  high: { label: 'high', className: 'bg-amber-100 text-amber-700' },
  urgent: { label: 'urgent', className: 'bg-rose-100 text-rose-700' },
}

// Company type badge based on estimated value
function getCompanyType(value: number): string {
  if (value >= 100000) return 'Enterprise'
  if (value >= 50000) return 'Mid-Market'
  return 'SMB'
}

function getCompanyTypeStyle(type: string): string {
  switch (type) {
    case 'Enterprise':
      return 'bg-violet-100 text-violet-700'
    case 'Mid-Market':
      return 'bg-blue-100 text-blue-700'
    default:
      return 'bg-slate-100 text-slate-700'
  }
}

interface LeadCardProps {
  lead: Lead
  isDragging?: boolean
}

function LeadCard({ lead, isDragging }: LeadCardProps) {
  const assignedUser = getUserById(lead.assignedTo)
  const companyType = getCompanyType(lead.estimatedValue)

  return (
    <div
      className={cn(
        'bg-white rounded-lg border border-slate-200 p-4 cursor-grab active:cursor-grabbing transition-all',
        isDragging && 'shadow-xl ring-2 ring-primary/30 rotate-2'
      )}
    >
      {/* Name and Company */}
      <div className="mb-3">
        <Link
          to={`/leads/${lead.id}`}
          className="font-semibold text-sm text-slate-900 hover:text-primary transition-colors block"
          onClick={(e) => isDragging && e.preventDefault()}
        >
          {lead.name}
        </Link>
        <p className="text-xs text-slate-500 mt-0.5">{lead.company}</p>
      </div>

      {/* Priority Badge */}
      <div className="mb-3">
        <span
          className={cn(
            'inline-block px-2 py-0.5 rounded text-xs font-medium',
            priorityConfig[lead.priority].className
          )}
        >
          {priorityConfig[lead.priority].label}
        </span>
      </div>

      {/* Value and Time */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-1.5 text-sm">
          <DollarSign className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-medium text-slate-700">
            ${lead.estimatedValue.toLocaleString()}
          </span>
        </div>
        {lead.lastInteraction && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            <span>{formatRelativeTime(lead.lastInteraction)}</span>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="border-t border-slate-100 my-3" />

      {/* Footer: Avatar + Name and Company Type */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {assignedUser && (
            <>
              <Avatar className="h-6 w-6">
                <AvatarImage src={assignedUser.avatar} />
                <AvatarFallback className="text-[10px] bg-slate-200 text-slate-600">
                  {getInitials(assignedUser.name)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-slate-600 truncate max-w-[80px]">
                {assignedUser.name.split(' ')[0]}...
              </span>
            </>
          )}
        </div>
        <span
          className={cn(
            'px-2 py-0.5 rounded text-xs font-medium',
            getCompanyTypeStyle(companyType)
          )}
        >
          {companyType}
        </span>
      </div>
    </div>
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
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 1000 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <LeadCard lead={lead} isDragging={isDragging} />
    </div>
  )
}

interface PipelineColumnProps {
  stage: (typeof pipelineStages)[0]
  leads: Lead[]
}

function PipelineColumn({ stage, leads }: PipelineColumnProps) {
  const totalValue = leads.reduce((sum, lead) => sum + lead.estimatedValue, 0)

  const { setNodeRef, isOver } = useDroppable({
    id: stage.id,
  })

  const formatValue = (value: number) => {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`
    return `$${value}`
  }

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col min-w-[280px] w-[280px] transition-colors',
        isOver && 'bg-primary/5 rounded-lg'
      )}
    >
      {/* Progress Bar */}
      <div className={cn('h-1.5 rounded-full mb-4', stage.barColor)} />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-900">{stage.label}</h3>
          <Badge
            variant="secondary"
            className="bg-slate-100 text-slate-600 hover:bg-slate-100 text-xs px-1.5 py-0"
          >
            {leads.length}
          </Badge>
        </div>
        <span className="text-sm text-slate-500 font-medium">
          {formatValue(totalValue)}
        </span>
      </div>

      {/* Cards Container */}
      <SortableContext
        items={leads.map((l) => l.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex-1 space-y-3 min-h-[200px]">
          {leads.length === 0 ? (
            <div className="flex items-center justify-center h-[120px] border-2 border-dashed border-slate-200 rounded-lg">
              <p className="text-sm text-slate-400">No leads</p>
            </div>
          ) : (
            leads.map((lead) => <SortableLeadCard key={lead.id} lead={lead} />)
          )}
        </div>
      </SortableContext>

      {/* Add Lead Button */}
      <Button
        variant="ghost"
        className="mt-4 w-full justify-start text-slate-500 hover:text-slate-700 hover:bg-slate-100"
      >
        <Plus className="h-4 w-4 mr-2" />
        Add lead
      </Button>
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
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  if (!user) return null

  // Filter leads based on role
  const filteredLeads =
    user.role === 'sales_rep'
      ? leads.filter((l) => l.assignedTo === user.id)
      : leads

  const activeLead = activeId
    ? filteredLeads.find((l) => l.id === activeId)
    : null

  const getLeadsByStatus = (status: LeadStatus) =>
    filteredLeads.filter((lead) => lead.status === status)

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const leadId = active.id as string
    const overId = over.id as string

    // Check if dropped over a column (stage)
    const targetStage = pipelineStages.find((s) => s.id === overId)
    if (targetStage) {
      const currentLead = filteredLeads.find((l) => l.id === leadId)
      if (currentLead && currentLead.status !== targetStage.id) {
        updateLeadStatus(leadId, targetStage.id)
      }
      return
    }

    // Check if dropped over another lead card
    const targetLead = filteredLeads.find((l) => l.id === overId)
    if (targetLead) {
      const currentLead = filteredLeads.find((l) => l.id === leadId)
      if (currentLead && currentLead.status !== targetLead.status) {
        updateLeadStatus(leadId, targetLead.status)
      }
    }
  }

  // Calculate total pipeline value (excluding won/lost)
  const totalPipelineValue = filteredLeads
    .filter((l) => !['won', 'lost'].includes(l.status))
    .reduce((sum, l) => sum + l.estimatedValue, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sales Pipeline</h1>
          <p className="text-slate-500 mt-1">
            Drag and drop to move leads through stages. Total pipeline:{' '}
            <span className="font-semibold text-slate-700">
              {formatCurrency(totalPipelineValue)}
            </span>
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Lead
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-6 overflow-x-auto pb-4">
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
    </div>
  )
}
