import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  DndContext, DragOverlay, closestCorners,
  KeyboardSensor, PointerSensor,
  useSensor, useSensors, useDroppable,
  type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext, sortableKeyboardCoordinates,
  useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useAuth } from '@/contexts/AuthContext'
import { leadService } from '@/lib/services'
import { cn, formatCurrency, formatRelativeTime } from '@/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, DollarSign, Plus } from 'lucide-react'
import { useToast } from '@/../hooks/use-toast'

// Statuts backend
const pipelineStages = [
  { id: 'nouveau',     label: 'Nouveau',     barColor: 'bg-emerald-500' },
  { id: 'contacté',   label: 'Contacté',    barColor: 'bg-teal-500' },
  { id: 'intéressé',  label: 'Intéressé',   barColor: 'bg-violet-500' },
  { id: 'proposition',label: 'Proposition', barColor: 'bg-pink-500' },
  { id: 'gagné',      label: 'Gagné',       barColor: 'bg-green-600' },
  { id: 'perdu',      label: 'Perdu',       barColor: 'bg-red-500' },
]

function getCompanyType(amount: number): string {
  if (amount >= 1000000) return 'Enterprise'
  if (amount >= 500000) return 'Mid-Market'
  return 'PME'
}

function getCompanyTypeStyle(type: string): string {
  switch (type) {
    case 'Enterprise': return 'bg-violet-100 text-violet-700'
    case 'Mid-Market': return 'bg-blue-100 text-blue-700'
    default: return 'bg-slate-100 text-slate-700'
  }
}

// ── LeadCard ────────────────────────────────────────────────────────────────
interface LeadCardProps {
  lead: any
  isDragging?: boolean
}

function LeadCard({ lead, isDragging }: LeadCardProps) {
  const companyType = getCompanyType(lead.amount ?? 0)
  
  return (
    <div className={cn(
      'bg-white rounded-lg border border-slate-200 p-4 cursor-grab active:cursor-grabbing transition-all',
      isDragging && 'shadow-xl ring-2 ring-primary/30 rotate-2'
    )}>
      {/* Titre + contact */}
      <div className="mb-3">
        <Link
          to={`/leads/${lead.id}`}
          className="font-semibold text-sm text-slate-900 hover:text-primary transition-colors block"
          onClick={(e) => isDragging && e.preventDefault()}
        >
          {lead.title}
        </Link>
        <p className="text-xs text-slate-500 mt-0.5">
          {lead.contactName ?? lead.accountName ?? '—'}
        </p>
      </div>

      {/* Montant */}
      <div className="flex items-center gap-1.5 text-sm mb-3">
        <DollarSign className="h-3.5 w-3.5 text-slate-400" />
        <span className="font-medium text-slate-700">
          {formatCurrency(lead.amount ?? 0)}
        </span>
      </div>

      {/* Date */}
      {lead.createdAt && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
          <Clock className="h-3.5 w-3.5" />
          <span>{formatRelativeTime(lead.createdAt)}</span>
        </div>
      )}

      <div className="border-t border-slate-100 my-3" />

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
            {lead.assignedUserName?.charAt(0) ?? '?'}
          </div>
          <span className="text-xs text-slate-600 truncate max-w-[80px]">
            {lead.assignedUserName?.split(' ')[0] ?? '—'}
          </span>
        </div>
        <span className={cn('px-2 py-0.5 rounded text-xs font-medium', getCompanyTypeStyle(companyType))}>
          {companyType}
        </span>
      </div>
    </div>
  )
}

// ── SortableLeadCard ─────────────────────────────────────────────────────────
function SortableLeadCard({ lead }: { lead: any }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: lead.id })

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

// ── PipelineColumn ───────────────────────────────────────────────────────────
function PipelineColumn({ stage, leads }: { stage: typeof pipelineStages[0]; leads: any[] }) {
  const totalValue = leads.reduce((sum, l) => sum + (l.amount ?? 0), 0)

  const { setNodeRef, isOver } = useDroppable({ id: stage.id })

  const formatValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M FCFA`
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K FCFA`
    return `${value} FCFA`
  }

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex flex-col min-w-[280px] w-[280px] transition-colors',
        isOver && 'bg-primary/5 rounded-lg'
      )}
    >
      <div className={cn('h-1.5 rounded-full mb-4', stage.barColor)} />

      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-slate-900">{stage.label}</h3>
          <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-xs px-1.5 py-0">
            {leads.length}
          </Badge>
        </div>
        <span className="text-sm text-slate-500 font-medium">{formatValue(totalValue)}</span>
      </div>

      <SortableContext items={leads.map(l => l.id)} strategy={verticalListSortingStrategy}>
        <div className="flex-1 space-y-3 min-h-[200px]">
          {leads.length === 0 ? (
            <div className="flex items-center justify-center h-[120px] border-2 border-dashed border-slate-200 rounded-lg">
              <p className="text-sm text-slate-400">Aucun lead</p>
            </div>
          ) : (
            leads.map(lead => <SortableLeadCard key={lead.id} lead={lead} />)
          )}
        </div>
      </SortableContext>

      <Button variant="ghost" className="mt-4 w-full justify-start text-slate-500 hover:text-slate-700 hover:bg-slate-100">
        <Plus className="h-4 w-4 mr-2" />
        Ajouter un lead
      </Button>
    </div>
  )
}

// ── PipelinePage ─────────────────────────────────────────────────────────────
export function PipelinePage() {
  const { user } = useAuth()
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [activeId, setActiveId] = useState<number | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const res = await leadService.getAll()
        setLeads(res.data)
      } catch (err) {
        console.error('Erreur chargement pipeline:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchLeads()
  }, [])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  if (!user) return null
  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-muted-foreground">Chargement du pipeline...</p>
    </div>
  )

  const activeLead = activeId ? leads.find(l => l.id === activeId) : null
  const getLeadsByStatus = (status: string) => leads.filter(l => l.status === status)

  const totalPipelineValue = leads
    .filter(l => !['gagné', 'perdu'].includes(l.status))
    .reduce((sum, l) => sum + (l.amount ?? 0), 0)

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as number)
  }

 const handleDragEnd = async (event: DragEndEvent) => {
  const { active, over } = event
  setActiveId(null)
  if (!over) return

  const leadId = active.id as number
  const overId = over.id as string

  const targetStage = pipelineStages.find(s => s.id === overId)
  const targetLead = leads.find(l => l.id === Number(overId))
  const newStatus = targetStage?.id ?? targetLead?.status

  if (!newStatus) return

  const currentLead = leads.find(l => l.id === leadId)
  if (!currentLead || currentLead.status === newStatus) return

  // Mise à jour optimiste
  setLeads(prev =>
    prev.map(l => l.id === leadId ? { ...l, status: newStatus } : l)
  )

  try {
    await leadService.updateStatus(leadId, newStatus)
    toast({
      title: "Statut mis à jour",
      description: `Lead déplacé vers "${newStatus}"`,
    })
  } catch (err: any) {
    // Rollback
    setLeads(prev =>
      prev.map(l => l.id === leadId ? { ...l, status: currentLead.status } : l)
    )
    toast({
      title: "Erreur",
      description: err.response?.data?.message ?? "Impossible de mettre à jour le statut",
      variant: "destructive",
    })
  }
}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pipeline Commercial</h1>
          <p className="text-slate-500 mt-1">
            Glissez les cartes pour faire avancer vos leads. Valeur totale :{' '}
            <span className="font-semibold text-slate-700">
              {formatCurrency(totalPipelineValue)}
            </span>
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Nouveau Lead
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
            {pipelineStages.map(stage => (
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