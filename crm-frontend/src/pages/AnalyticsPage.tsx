import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { cn, formatCurrency, getInitials } from '@/utils'
import { leadService, dashboardService } from '@/lib/services'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Target,
  Download,
  Loader2,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts'

// Données statiques conservées (pas d'endpoint analytics détaillé côté backend)
const revenueData = [
  { month: 'Jan', revenue: 45000, target: 50000 },
  { month: 'Fév', revenue: 52000, target: 50000 },
  { month: 'Mar', revenue: 48000, target: 55000 },
  { month: 'Avr', revenue: 61000, target: 55000 },
  { month: 'Mai', revenue: 55000, target: 60000 },
  { month: 'Jun', revenue: 67000, target: 60000 },
]

const conversionData = [
  { month: 'Jan', rate: 18 },
  { month: 'Fév', rate: 22 },
  { month: 'Mar', rate: 19 },
  { month: 'Avr', rate: 25 },
  { month: 'Mai', rate: 23 },
  { month: 'Jun', rate: 28 },
]

const leadSourceData = [
  { name: 'Site web',    value: 35, color: '#6366f1' },
  { name: 'Référence',   value: 25, color: '#8b5cf6' },
  { name: 'LinkedIn',    value: 20, color: '#a855f7' },
  { name: 'Salon',       value: 12, color: '#d946ef' },
  { name: 'Cold Email',  value:  8, color: '#ec4899' },
]

const activityData = [
  { day: 'Lun', calls: 12, emails: 25, meetings: 3 },
  { day: 'Mar', calls: 15, emails: 30, meetings: 5 },
  { day: 'Mer', calls: 10, emails: 22, meetings: 2 },
  { day: 'Jeu', calls: 18, emails: 35, meetings: 4 },
  { day: 'Ven', calls: 14, emails: 28, meetings: 6 },
]

const statusLabels: Record<string, string> = {
  nouveau:     'Nouveau',
  contacté:    'Contacté',
  intéressé:   'Intéressé',
  proposition: 'Proposition',
  gagné:       'Gagné',
  perdu:       'Perdu',
}

export function AnalyticsPage() {
  const { user, hasPermission } = useAuth()

  const [leads, setLeads]               = useState<any[]>([])
  const [dashboardData, setDashboardData] = useState<any>(null)
  const [loading, setLoading]           = useState(true)

  useEffect(() => {
    Promise.all([
      leadService.getAll(),
      dashboardService.get(),
    ])
      .then(([leadsRes, dashRes]) => {
        setLeads(leadsRes.data)
        setDashboardData(dashRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (!user || !hasPermission('view_analytics')) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
        <Target className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">Accès restreint</h2>
        <p className="text-muted-foreground">Vous n'avez pas la permission de consulter les analytics.</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // KPIs calculés depuis les données réelles
  const totalRevenue   = leads.filter(l => l.status === 'gagné').reduce((sum, l) => sum + (l.amount ?? 0), 0)
  const wonLeads       = leads.filter(l => l.status === 'gagné')
  const avgDealSize    = wonLeads.length > 0 ? totalRevenue / wonLeads.length : 0
  const conversionRate = leads.length > 0 ? Math.round((wonLeads.length / leads.length) * 100) : 0
  const activeLeads    = leads.filter(l => !['gagné', 'perdu'].includes(l.status))

  // Pipeline par statut depuis les leads réels
  const pipelineByStage = ['nouveau', 'contacté', 'intéressé', 'proposition'].map(status => ({
    stage: statusLabels[status],
    count: leads.filter(l => l.status === status).length,
    value: leads.filter(l => l.status === status).reduce((sum, l) => sum + (l.amount ?? 0), 0),
  }))

  const totalRevenueSample = revenueData.reduce((sum, d) => sum + d.revenue, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics & Rapports</h1>
          <p className="text-muted-foreground">Suivez vos métriques de performance</p>
        </div>
        <div className="flex items-center gap-3">
          <Select defaultValue="6m">
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1m">Dernier mois</SelectItem>
              <SelectItem value="3m">3 derniers mois</SelectItem>
              <SelectItem value="6m">6 derniers mois</SelectItem>
              <SelectItem value="1y">Dernière année</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Exporter
          </Button>
        </div>
      </div>

      {/* KPI Cards — données réelles */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Revenu total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Deals gagnés</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Taille moy. des deals</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(avgDealSize)}</div>
            <p className="text-xs text-muted-foreground mt-1">Par deal gagné</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Taux de conversion</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {wonLeads.length} gagnés / {leads.length} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Leads actifs</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeLeads.length}</div>
            <p className="text-xs text-muted-foreground mt-1">En cours de traitement</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenu vs Objectif</CardTitle>
            <CardDescription>Revenu mensuel comparé aux objectifs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `${v / 1000}k€`} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="target"
                    stroke="hsl(var(--muted-foreground))"
                    fill="hsl(var(--muted))"
                    strokeDasharray="5 5"
                    name="Objectif"
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary) / 0.2)"
                    name="Revenu"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tendance du taux de conversion</CardTitle>
            <CardDescription>Conversion lead → deal dans le temps</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={conversionData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `${v}%`} />
                  <Tooltip
                    formatter={(value: number) => `${value}%`}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="hsl(var(--accent))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--accent))' }}
                    name="Taux de conversion"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Sources de leads</CardTitle>
            <CardDescription>Provenance de vos leads</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={leadSourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {leadSourceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => `${value}%`}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pipeline par statut — données réelles */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pipeline par statut</CardTitle>
            <CardDescription>Valeur réelle du pipeline par étape</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineByStage}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="stage" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `${v / 1000}k€`} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Valeur pipeline" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activité hebdomadaire */}
      <Card>
        <CardHeader>
          <CardTitle>Activité hebdomadaire</CardTitle>
          <CardDescription>Activité de l'équipe par type</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="day" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="calls"    fill="#22c55e" name="Appels"    radius={[2, 2, 0, 0]} />
                <Bar dataKey="emails"   fill="#3b82f6" name="Emails"    radius={[2, 2, 0, 0]} />
                <Bar dataKey="meetings" fill="#a855f7" name="Réunions"  radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}