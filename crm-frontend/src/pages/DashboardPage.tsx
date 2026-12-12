import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { dashboardService, leadService, taskService } from '@/lib/services'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Users, TrendingUp, DollarSign, Target,
  ArrowUpRight, ArrowDownRight, Clock,
  AlertCircle, Phone, Mail, Calendar,
  Sparkles, ChevronRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar,
} from 'recharts'
import { formatCurrency, formatRelativeTime } from '@/utils'

// Chart data reste statique pour la démo
const revenueData = [
  { month: 'Jan', revenue: 45000, target: 50000 },
  { month: 'Fév', revenue: 52000, target: 50000 },
  { month: 'Mar', revenue: 48000, target: 55000 },
  { month: 'Avr', revenue: 61000, target: 55000 },
  { month: 'Mai', revenue: 55000, target: 60000 },
  { month: 'Jun', revenue: 67000, target: 60000 },
]

export function DashboardPage() {
  const { user, hasPermission } = useAuth()

  const [dashboardData, setDashboardData] = useState<any>(null)
  const [leads, setLeads] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashRes, leadsRes] = await Promise.all([
          dashboardService.get(),
          leadService.getAll(),
        ])
        setDashboardData(dashRes.data)
        setLeads(leadsRes.data)
        console.log(dashRes.data)
        console.log(leadsRes.data)

      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (!user) return null
  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-muted-foreground">Chargement...</p>
    </div>
  )

  // Métriques depuis le backend
  const totalLeads = dashboardData?.totalLeads ?? 0
  const leadsGagnes = dashboardData?.leadsGagnes ?? 0
  const leadsPerdus = dashboardData?.leadsPerdus ?? 0
  const leadsActifs = dashboardData?.leadsActifs ?? 0
  const recentActivity = dashboardData?.recentActivity ?? []

  const pipelineValue = leads
    .filter(l => !['gagné', 'perdu'].includes(l.status))
    .reduce((sum: number, l: any) => sum + (l.amount ?? 0), 0)

  const conversionRate = totalLeads > 0
    ? Math.round((leadsGagnes / totalLeads) * 100)
    : 0

  // Pipeline par statut pour le graphique
  const pipelineData = [
    { stage: 'Nouveau', count: leads.filter(l => l.status === 'nouveau').length, value: leads.filter(l => l.status === 'nouveau').reduce((s: number, l: any) => s + (l.amount ?? 0), 0) },
    { stage: 'Contacté', count: leads.filter(l => l.status === 'contacté').length, value: leads.filter(l => l.status === 'contacté').reduce((s: number, l: any) => s + (l.amount ?? 0), 0) },
    { stage: 'Intéressé', count: leads.filter(l => l.status === 'intéressé').length, value: leads.filter(l => l.status === 'intéressé').reduce((s: number, l: any) => s + (l.amount ?? 0), 0) },
    { stage: 'Proposition', count: leads.filter(l => l.status === 'proposition').length, value: leads.filter(l => l.status === 'proposition').reduce((s: number, l: any) => s + (l.amount ?? 0), 0) },
    { stage: 'Gagné', count: leadsGagnes, value: leads.filter(l => l.status === 'gagné').reduce((s: number, l: any) => s + (l.amount ?? 0), 0) },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {user.role === 'sales_rep' && 'Mon Dashboard'}
            {user.role === 'manager' && 'Dashboard Équipe'}
            {user.role === 'admin' && 'Dashboard Système'}
          </h1>
          <p className="text-muted-foreground">
            Bienvenue, {user.name.split(' ')[0]}. Voici l'activité du jour.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" asChild>
            <Link to="/leads">
              Tous les leads
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild>
            <Link to="/pipeline">
              <Target className="h-4 w-4" />
              Pipeline
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Leads
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalLeads}</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="h-3 w-3" />
              <span>{leadsActifs} actifs</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Valeur Pipeline
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(pipelineValue)}</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="h-3 w-3" />
              <span>{leadsActifs} opportunités</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Leads Gagnés
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leadsGagnes}</div>
            <div className="flex items-center text-xs text-red-600">
              <ArrowDownRight className="h-3 w-3" />
              <span>{leadsPerdus} perdus</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Taux de conversion
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate}%</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <span>sur {totalLeads} leads total</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Aperçu des revenus</CardTitle>
            <CardDescription>Revenus mensuels vs objectif</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `${v / 1000}k`} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Area type="monotone" dataKey="target" stroke="hsl(var(--muted-foreground))" fill="hsl(var(--muted))" strokeDasharray="5 5" />
                  <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fill="hsl(var(--primary) / 0.2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Activité récente depuis le backend */}
        <Card>
          <CardHeader>
            <CardTitle>Activité récente</CardTitle>
            <CardDescription>Derniers événements du système</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aucune activité récente.</p>
              ) : (
                recentActivity.slice(0, 5).map((activity: any) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                      {activity.userName?.charAt(0) ?? '?'}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm">
                        <span className="font-medium">{activity.userName}</span>{' '}
                        <span className="text-muted-foreground">{activity.event}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.createdAt ? formatRelativeTime(activity.createdAt) : ''}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline Chart */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Pipeline par étape</CardTitle>
            <CardDescription>Distribution actuelle des leads</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" className="text-xs" tickFormatter={(v) => `${v / 1000}k`} />
                  <YAxis dataKey="stage" type="category" className="text-xs" width={80} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* AI Insights */}
        <Card className="border-accent/50 bg-gradient-to-r from-accent/5 to-transparent">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" />
              <CardTitle>Suggestions IA</CardTitle>
            </div>
            <CardDescription>Recommandations basées sur votre activité</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="rounded-lg border bg-card p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Phone className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Relance recommandée</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Consultez vos leads actifs et générez un email de relance en 1 clic.
                </p>
                <Button variant="link" className="px-0 mt-1" size="sm" asChild>
                  <Link to="/leads">Voir les leads</Link>
                </Button>
              </div>
              <div className="rounded-lg border bg-card p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">Assistant IA disponible</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Générez des emails, résumés et priorités depuis la fiche de chaque lead.
                </p>
                <Button variant="link" className="px-0 mt-1" size="sm" asChild>
                  <Link to="/ai-assistant">Ouvrir l'assistant</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}