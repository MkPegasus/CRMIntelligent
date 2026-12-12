import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { leadService, interactionService, taskService, aiService } from '@/lib/services'
import { cn, formatCurrency, formatDate, formatRelativeTime } from '@/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  ArrowLeft, Building2, Mail, Phone, Calendar, DollarSign,
  MessageSquare, CheckSquare, Sparkles, Send, FileText, Video,
  AlertCircle, TrendingUp, Loader2, Copy, Check,
} from 'lucide-react'

const statusLabels: Record<string, string> = {
  nouveau: 'Nouveau',
  contacté: 'Contacté',
  intéressé: 'Intéressé',
  proposition: 'Proposition',
  gagné: 'Gagné',
  perdu: 'Perdu',
}

const statusColors: Record<string, string> = {
  nouveau: 'bg-slate-100 text-slate-700 border-slate-300',
  contacté: 'bg-blue-100 text-blue-700 border-blue-300',
  intéressé: 'bg-purple-100 text-purple-700 border-purple-300',
  proposition: 'bg-amber-100 text-amber-700 border-amber-300',
  gagné: 'bg-green-100 text-green-700 border-green-300',
  perdu: 'bg-red-100 text-red-700 border-red-300',
}

const interactionTypeIcons: Record<string, any> = {
  appel: Phone,
  email: Mail,
  rendez_vous: Video,
  note: FileText,
  relance: MessageSquare,
}

const interactionTypeColors: Record<string, string> = {
  appel: 'bg-green-100 text-green-700',
  email: 'bg-blue-100 text-blue-700',
  rendez_vous: 'bg-purple-100 text-purple-700',
  note: 'bg-slate-100 text-slate-700',
  relance: 'bg-amber-100 text-amber-700',
}

export function LeadDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()

  const [lead, setLead] = useState<any>(null)
  const [interactions, setInteractions] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const [newInteractionContent, setNewInteractionContent] = useState('')
  const [newInteractionType, setNewInteractionType] = useState('note')
  const [savingInteraction, setSavingInteraction] = useState(false)

  const [aiEmail, setAiEmail] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  const [aiPriority, setAiPriority] = useState('')
  const [loadingEmail, setLoadingEmail] = useState(false)
  const [loadingSummary, setLoadingSummary] = useState(false)
  const [loadingPriority, setLoadingPriority] = useState(false)
  const [copiedEmail, setCopiedEmail] = useState(false)

  const [addTaskOpen, setAddTaskOpen] = useState(false)
  const [newTask, setNewTask] = useState({ titre: '', deadline: '' })
  const [savingTask, setSavingTask] = useState(false)

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  useEffect(() => {
    const fetchAll = async () => {
      if (!id) return
      try {
        const [leadRes, interactionsRes, tasksRes] = await Promise.all([
          leadService.getById(Number(id)),
          interactionService.getByLead(Number(id)),
          taskService.getByLead(Number(id)),
        ])
        setLead(leadRes.data)
        setInteractions(interactionsRes.data)
        setTasks(tasksRes.data)
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [id])

  const handleStatusChange = async (newStatus: string) => {
    if (!lead) return
    const oldStatus = lead.status
    setLead({ ...lead, status: newStatus })
    try {
      await leadService.updateStatus(lead.id, newStatus)
      showToast(`Statut mis à jour : ${statusLabels[newStatus]}`)
    } catch (err: any) {
      setLead({ ...lead, status: oldStatus })
      showToast(err.response?.data?.message ?? 'Erreur mise à jour statut', 'error')
    }
  }

  const handleAddInteraction = async () => {
    if (!newInteractionContent.trim() || !lead) return
    setSavingInteraction(true)
    try {
      const res = await interactionService.create({
        type: newInteractionType,
        contenu: newInteractionContent,
        leadId: lead.id,
      })
      setInteractions(prev => [res.data, ...prev])
      setNewInteractionContent('')
      showToast('Interaction enregistrée')
    } catch {
      showToast("Erreur lors de l'enregistrement", 'error')
    } finally {
      setSavingInteraction(false)
    }
  }

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTask.titre.trim() || !lead) return
    setSavingTask(true)
    try {
      const res = await taskService.create({
        titre: newTask.titre,
        deadline: newTask.deadline || null,
        leadId: lead.id,
        userId: user?.id ?? null,
      })
      setTasks(prev => [...prev, res.data])
      setNewTask({ titre: '', deadline: '' })
      setAddTaskOpen(false)
      showToast('Tâche créée')
    } catch {
      showToast('Erreur lors de la création', 'error')
    } finally {
      setSavingTask(false)
    }
  }

  const handleCompleteTask = async (taskId: number) => {
    try {
      await taskService.complete(taskId)
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, statut: 'fait' } : t))
      showToast('Tâche complétée')
    } catch {
      showToast('Erreur', 'error')
    }
  }

  const handleGenerateEmail = async () => {
    setLoadingEmail(true)
    setAiEmail('')
    try {
      const res = await aiService.generateEmail(lead.id)
      setAiEmail(res.data.content)
      showToast("Email généré par l'IA")
    } catch {
      showToast('Erreur génération email IA', 'error')
    } finally {
      setLoadingEmail(false)
    }
  }

  const handleSummarize = async () => {
    setLoadingSummary(true)
    setAiSummary('')
    try {
      const res = await aiService.summarize(lead.id)
      setAiSummary(res.data.content)
      showToast("Résumé généré par l'IA")
    } catch {
      showToast('Erreur génération résumé IA', 'error')
    } finally {
      setLoadingSummary(false)
    }
  }

  const handlePriority = async () => {
    setLoadingPriority(true)
    try {
      const res = await aiService.getPriority(lead.id)
      setAiPriority(res.data.content)
    } catch {
      showToast('Erreur analyse priorité', 'error')
    } finally {
      setLoadingPriority(false)
    }
  }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(aiEmail)
    setCopiedEmail(true)
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
    </div>
  )

  if (notFound || !lead || !user) return (
    <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
      <AlertCircle className="h-12 w-12 text-muted-foreground" />
      <h2 className="text-xl font-semibold">Lead introuvable</h2>
      <Button asChild><Link to="/leads">Retour aux leads</Link></Button>
    </div>
  )

  return (
    <div className="space-y-6">

      {toast && (
        <div className={cn(
          'fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg text-white text-sm font-medium',
          toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
        )}>
          {toast.message}
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/leads"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-foreground">{lead.title}</h1>
              <Badge className={cn('border', statusColors[lead.status] ?? 'bg-slate-100 text-slate-700')}>
                {statusLabels[lead.status] ?? lead.status}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Building2 className="h-4 w-4" />
                {lead.accountName ?? '—'}
              </span>
              <span>{lead.contactName ?? '—'}</span>
            </div>
          </div>
        </div>
        <Button onClick={handleGenerateEmail} disabled={loadingEmail}>
          {loadingEmail ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
          Email IA
        </Button>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">

          {/* Pipeline Stage */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Étape du pipeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 flex-wrap">
                {Object.entries(statusLabels).slice(0, 5).map(([status, label], index) => {
                  const isActive = status === lead.status
                  const statusKeys = Object.keys(statusLabels)
                  const isPast = statusKeys.indexOf(lead.status) > index
                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      className={cn(
                        'flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors',
                        isActive && statusColors[status],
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
              <TabsTrigger value="activity">
                <MessageSquare className="h-4 w-4 mr-2" />
                Activité ({interactions.length})
              </TabsTrigger>
              <TabsTrigger value="tasks">
                <CheckSquare className="h-4 w-4 mr-2" />
                Tâches ({tasks.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="activity" className="space-y-4">
              <Card>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Select value={newInteractionType} onValueChange={setNewInteractionType}>
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="note">Note</SelectItem>
                          <SelectItem value="appel">Appel</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="rendez_vous">Rendez-vous</SelectItem>
                          <SelectItem value="relance">Relance</SelectItem>
                        </SelectContent>
                      </Select>
                      <span className="text-sm text-muted-foreground">Enregistrer une interaction</span>
                    </div>
                    <Textarea
                      placeholder="Décrivez l'interaction..."
                      className="min-h-[80px]"
                      value={newInteractionContent}
                      onChange={(e) => setNewInteractionContent(e.target.value)}
                    />
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={handleAddInteraction}
                        disabled={savingInteraction || !newInteractionContent.trim()}
                      >
                        {savingInteraction
                          ? <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          : <Send className="h-4 w-4 mr-2" />}
                        Enregistrer
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Historique</CardTitle>
                </CardHeader>
                <CardContent>
                  {interactions.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">Aucune interaction enregistrée.</p>
                  ) : (
                    <div className="space-y-6">
                      {interactions.map((interaction, index) => {
                        const Icon = interactionTypeIcons[interaction.type] ?? FileText
                        return (
                          <div key={interaction.id} className="relative flex gap-4">
                            {index < interactions.length - 1 && (
                              <div className="absolute left-4 top-10 bottom-0 w-px bg-border" />
                            )}
                            <div className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                              interactionTypeColors[interaction.type] ?? 'bg-slate-100 text-slate-700'
                            )}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium capitalize">{interaction.type}</p>
                                <span className="text-xs text-muted-foreground">
                                  {interaction.createdAt ? formatRelativeTime(interaction.createdAt) : ''}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">{interaction.contenu}</p>
                              <p className="text-xs text-muted-foreground">par {interaction.userName ?? '—'}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tasks">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-base">Tâches associées</CardTitle>
                  <Button size="sm" onClick={() => setAddTaskOpen(true)}>Ajouter une tâche</Button>
                </CardHeader>
                <CardContent>
                  {tasks.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">Aucune tâche pour ce lead.</p>
                  ) : (
                    <div className="space-y-3">
                      {tasks.map((task) => (
                        <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg border">
                          <div className={cn(
                            'h-2 w-2 rounded-full',
                            task.statut === 'fait' ? 'bg-green-500' : 'bg-amber-500'
                          )} />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{task.titre}</p>
                            {task.deadline && (
                              <p className="text-xs text-muted-foreground">
                                Échéance : {formatDate(task.deadline)}
                              </p>
                            )}
                          </div>
                          <Badge variant="outline">{task.statut}</Badge>
                          {task.statut !== 'fait' && (
                            <Button size="sm" variant="outline" onClick={() => handleCompleteTask(task.id)}>
                              Terminer
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Colonne droite */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {lead.contactName && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{lead.contactName}</span>
                </div>
              )}
              {lead.accountName && (
                <div className="flex items-center gap-3">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{lead.accountName}</span>
                </div>
              )}
              <Separator />
              <div className="flex items-center gap-3">
                <DollarSign className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{formatCurrency(lead.amount ?? 0)}</p>
                  <p className="text-xs text-muted-foreground">Montant estimé</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm">{formatDate(lead.createdAt)}</p>
                  <p className="text-xs text-muted-foreground">Date de création</p>
                </div>
              </div>
              {lead.assignedUserName && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                    {lead.assignedUserName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{lead.assignedUserName}</p>
                    <p className="text-xs text-muted-foreground">Commercial assigné</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-accent/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <CardTitle className="text-base">Assistant IA</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleGenerateEmail} disabled={loadingEmail}>
                  {loadingEmail ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
                  Générer email de relance
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" onClick={handleSummarize} disabled={loadingSummary}>
                  {loadingSummary ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileText className="h-4 w-4 mr-2" />}
                  Résumé intelligent
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" onClick={handlePriority} disabled={loadingPriority}>
                  {loadingPriority ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TrendingUp className="h-4 w-4 mr-2" />}
                  Analyser la priorité
                </Button>
              </div>

              {aiPriority && (
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Priorité IA</p>
                  <p className="text-sm">{aiPriority}</p>
                </div>
              )}

              {aiSummary && (
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Résumé IA</p>
                  <p className="text-sm">{aiSummary}</p>
                </div>
              )}

              {aiEmail && (
                <div className="rounded-lg border bg-card p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground">Email généré</p>
                    <Button variant="ghost" size="sm" className="h-6 px-2" onClick={handleCopyEmail}>
                      {copiedEmail ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                    </Button>
                  </div>
                  <Textarea
                    value={aiEmail}
                    onChange={(e) => setAiEmail(e.target.value)}
                    className="min-h-[160px] text-sm"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog Ajouter une tâche */}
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
                placeholder="Ex: Envoyer la proposition"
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