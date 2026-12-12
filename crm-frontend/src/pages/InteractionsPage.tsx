import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { cn, formatDate, formatRelativeTime } from '@/utils'
import { interactionService, leadService } from '@/lib/services'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Search, Plus, Phone, Mail, Video, FileText, CheckSquare, Clock, Building2, Loader2,
} from 'lucide-react'
import { useToast } from '@/../hooks/use-toast'

type InteractionType = 'appel' | 'email' | 'rendez_vous' | 'note' | 'relance'

interface Interaction {
  id: number
  type: string
  contenu: string
  leadId: number
  userId: number
  userName: string
  createdAt: string
}

const interactionTypes = [
  { id: 'appel', label: 'Appel', icon: Phone },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'rendez_vous', label: 'Rendez-vous', icon: Video },
  { id: 'note', label: 'Note', icon: FileText },
  { id: 'relance', label: 'Relance', icon: CheckSquare },
]

const interactionColors: Record<string, string> = {
  appel: 'bg-green-100 text-green-700',
  email: 'bg-blue-100 text-blue-700',
  rendez_vous: 'bg-purple-100 text-purple-700',
  note: 'bg-slate-100 text-slate-700',
  relance: 'bg-amber-100 text-amber-700',
  // fallback pour anciens types anglais
  call: 'bg-green-100 text-green-700',
  meeting: 'bg-purple-100 text-purple-700',
  task: 'bg-amber-100 text-amber-700',
}

export function InteractionsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [interactions, setInteractions] = useState<Interaction[]>([])
  const [leads, setLeads] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [addOpen, setAddOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newInteraction, setNewInteraction] = useState({
    type: 'note',
    contenu: '',
    leadId: '',
  })

  useEffect(() => {
    interactionService.getAll()
      .then(res => setInteractions(res.data))
      .catch(() => toast({ title: 'Erreur', description: 'Impossible de charger les interactions.', variant: 'destructive' }))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!addOpen) return
    leadService.getAll()
      .then(res => setLeads(res.data))
      .catch(() => {})
  }, [addOpen])

  if (!user) return null

  const filtered = interactions
    .filter(i => typeFilter === 'all' || i.type === typeFilter)
    .filter(i => {
      if (!searchQuery) return true
      const q = searchQuery.toLowerCase()
      return i.contenu.toLowerCase().includes(q) || i.userName.toLowerCase().includes(q)
    })

  const count = (type: string) => interactions.filter(i => i.type === type).length

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newInteraction.leadId) {
      toast({ title: 'Veuillez sélectionner un lead', variant: 'destructive' })
      return
    }
    setSaving(true)
    try {
      const res = await interactionService.create({
        type: newInteraction.type,
        contenu: newInteraction.contenu,
        leadId: Number(newInteraction.leadId),
      })
      setInteractions(prev => [res.data, ...prev])
      setNewInteraction({ type: 'note', contenu: '', leadId: '' })
      setAddOpen(false)
      toast({ title: 'Interaction enregistrée' })
    } catch {
      toast({ title: 'Erreur lors de la création', variant: 'destructive' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Interactions</h1>
          <p className="text-muted-foreground">Suivez toutes les interactions avec vos clients</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Enregistrer une interaction
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Appels</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-green-600" />
              <span className="text-2xl font-bold">{count('appel')}</span>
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
            <CardTitle className="text-sm font-medium text-muted-foreground">Rendez-vous</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-purple-600" />
              <span className="text-2xl font-bold">{count('rendez_vous')}</span>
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
                placeholder="Rechercher une interaction..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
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
          <CardTitle className="text-base">Historique des interactions</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-6">
              {filtered.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">Aucune interaction trouvée.</p>
              ) : (
                filtered.map((interaction, index) => {
                  const typeDef = interactionTypes.find(t => t.id === interaction.type)
                  const Icon = typeDef?.icon || FileText
                  const color = interactionColors[interaction.type] ?? 'bg-slate-100 text-slate-700'

                  return (
                    <div key={interaction.id} className="relative flex gap-4">
                      {index < filtered.length - 1 && (
                        <div className="absolute left-5 top-12 bottom-0 w-px bg-border" />
                      )}
                      <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', color)}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between">
                          <Link
                            to={`/leads/${interaction.leadId}`}
                            className="flex items-center gap-1 text-sm text-primary hover:underline"
                          >
                            <Building2 className="h-3 w-3" />
                            Lead #{interaction.leadId}
                          </Link>
                          <div className="text-right">
                            <p className="text-sm text-muted-foreground">{formatRelativeTime(interaction.createdAt)}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(interaction.createdAt)}</p>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{interaction.contenu}</p>
                        <div className="flex items-center gap-4 pt-1">
                          <span className="text-xs text-muted-foreground">{interaction.userName}</span>
                          <Badge className={color}>{typeDef?.label ?? interaction.type}</Badge>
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

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouvelle interaction</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label>Type *</Label>
              <Select value={newInteraction.type} onValueChange={v => setNewInteraction({ ...newInteraction, type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {interactionTypes.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Lead associé *</Label>
              <Select value={newInteraction.leadId} onValueChange={v => setNewInteraction({ ...newInteraction, leadId: v })}>
                <SelectTrigger><SelectValue placeholder="Sélectionner un lead" /></SelectTrigger>
                <SelectContent>
                  {leads.map(l => (
                    <SelectItem key={l.id} value={String(l.id)}>{l.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newInteraction.contenu}
                onChange={e => setNewInteraction({ ...newInteraction, contenu: e.target.value })}
                placeholder="Décrivez l'interaction..."
                className="min-h-[100px]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Enregistrer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}