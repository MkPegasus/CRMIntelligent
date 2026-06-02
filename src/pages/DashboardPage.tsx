import { useAuth } from '@/contexts/AuthContext'
import { useCrmStore } from '@/store/crmStore'
import { cn, formatCurrency, formatRelativeTime, getInitials } from '@/utils'
import { mockActivityLog, mockTeamMembers, getUserById } from '@/services/mockData'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Users,
  TrendingUp,
  DollarSign,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  Calendar,
  Sparkles,
  ChevronRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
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
} from 'recharts'

// Sample chart data
const revenueData = [
  { month: 'Jan', revenue: 45000, target: 50000 },
  { month: 'Feb', revenue: 52000, target: 50000 },
  { month: 'Mar', revenue: 48000, target: 55000 },
  { month: 'Apr', revenue: 61000, target: 55000 },
  { month: 'May', revenue: 55000, target: 60000 },
  { month: 'Jun', revenue: 67000, target: 60000 },
]

const pipelineData = [
  { stage: 'New', count: 12, value: 180000 },
  { stage: 'Contacted', count: 8, value: 240000 },
  { stage: 'Interested', count: 15, value: 450000 },
  { stage: 'Proposal', count: 6, value: 360000 },
  { stage: 'Won', count: 4, value: 285000 },
]

const priorityColors = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-amber-100 text-amber-700',
  urgent: 'bg-red-100 text-red-700',
}

const statusColors = {
  new: 'bg-slate-100 text-slate-700',
  contacted: 'bg-blue-100 text-blue-700',
  interested: 'bg-purple-100 text-purple-700',
  proposal_sent: 'bg-amber-100 text-amber-700',
  won: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
}

export function DashboardPage() {
  const { user, hasPermission } = useAuth()
  const { leads, tasks } = useCrmStore()

  if (!user) return null

  // Calculate metrics based on role
  const userLeads = user.role === 'sales_rep' 
    ? leads.filter(l => l.assignedTo === user.id)
    : leads

  const userTasks = user.role === 'sales_rep'
    ? tasks.filter(t => t.assignedTo === user.id)
    : tasks

  const pendingTasks = userTasks.filter(t => t.status === 'pending' || t.status === 'in_progress')
  const wonDeals = userLeads.filter(l => l.status === 'won')
  const pipelineLeads = userLeads.filter(l => !['won', 'lost'].includes(l.status))

  const totalRevenue = wonDeals.reduce((sum, l) => sum + l.estimatedValue, 0)
  const pipelineValue = pipelineLeads.reduce((sum, l) => sum + l.estimatedValue, 0)
  const conversionRate = userLeads.length > 0 
    ? Math.round((wonDeals.length / userLeads.length) * 100) 
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {user.role === 'sales_rep' && 'My Dashboard'}
            {user.role === 'sales_manager' && 'Team Dashboard'}
            {user.role === 'admin' && 'System Dashboard'}
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {user.name.split(' ')[0]}. {"Here's"} {"what's"} happening today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" asChild>
            <Link to="/leads">
              View All Leads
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
              {user.role === 'sales_rep' ? 'My Leads' : 'Total Leads'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userLeads.length}</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="h-3 w-3" />
              <span>+12% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pipeline Value
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(pipelineValue)}</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="h-3 w-3" />
              <span>+8% from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Won Deals
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <div className="flex items-center text-xs text-green-600">
              <ArrowUpRight className="h-3 w-3" />
              <span>{wonDeals.length} deals closed</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Conversion Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversionRate}%</div>
            <div className="flex items-center text-xs text-red-600">
              <ArrowDownRight className="h-3 w-3" />
              <span>-2% from last month</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Chart - Larger for managers */}
        <Card className={cn(hasPermission('view_analytics') ? 'lg:col-span-2' : 'lg:col-span-2')}>
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
            <CardDescription>Monthly revenue vs target</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(value) => `$${value / 1000}k`} />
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
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    fill="hsl(var(--primary) / 0.2)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates from your team</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockActivityLog.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${activity.userName}`} />
                    <AvatarFallback className="text-xs">
                      {getInitials(activity.userName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm">
                      <span className="font-medium">{activity.userName}</span>{' '}
                      <span className="text-muted-foreground">{activity.action}</span>{' '}
                      <span className="font-medium">{activity.target}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatRelativeTime(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pipeline Overview */}
        <Card>
          <CardHeader>
            <CardTitle>Pipeline by Stage</CardTitle>
            <CardDescription>Current distribution of leads</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" horizontal={false} />
                  <XAxis type="number" className="text-xs" tickFormatter={(value) => `$${value / 1000}k`} />
                  <YAxis dataKey="stage" type="category" className="text-xs" width={80} />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pending Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Pending Tasks</CardTitle>
              <CardDescription>{pendingTasks.length} tasks require attention</CardDescription>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/tasks">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingTasks.slice(0, 4).map((task) => {
                const lead = task.leadId ? leads.find(l => l.id === task.leadId) : null
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-lg border p-3"
                  >
                    <div className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                      task.status === 'in_progress' ? 'bg-blue-100' : 'bg-muted'
                    )}>
                      {task.status === 'in_progress' ? (
                        <Clock className="h-4 w-4 text-blue-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{task.title}</p>
                      {lead && (
                        <p className="text-xs text-muted-foreground">{lead.company}</p>
                      )}
                    </div>
                    <Badge className={priorityColors[task.priority]}>
                      {task.priority}
                    </Badge>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Performance - Only for managers and admins */}
      {hasPermission('view_team_performance') && (
        <Card>
          <CardHeader>
            <CardTitle>Team Performance</CardTitle>
            <CardDescription>Sales team metrics this month</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockTeamMembers.map((member) => (
                <div key={member.id} className="flex items-center gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium">{member.name}</p>
                      <span className="text-sm font-medium">{formatCurrency(member.revenue)}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{member.leadsCount} leads</span>
                      <span>{member.wonDeals} won</span>
                      <span className="text-green-600">
                        {Math.round((member.wonDeals / member.leadsCount) * 100)}% conversion
                      </span>
                    </div>
                    <Progress 
                      value={(member.revenue / 300000) * 100} 
                      className="mt-2 h-1.5"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insights - Available to all roles */}
      <Card className="border-accent/50 bg-gradient-to-r from-accent/5 to-transparent">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" />
            <CardTitle>AI Insights</CardTitle>
          </div>
          <CardDescription>Smart recommendations based on your activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Phone className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Follow-up Recommended</span>
              </div>
              <p className="text-sm text-muted-foreground">
                TechCorp Solutions {"hasn't"} been contacted in 5 days. Consider scheduling a call.
              </p>
              <Button variant="link" className="px-0 mt-2" size="sm">
                Schedule Call
              </Button>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Mail className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Email Draft Ready</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI has prepared a follow-up email for Globex Industries based on your last meeting.
              </p>
              <Button variant="link" className="px-0 mt-2" size="sm">
                Review Draft
              </Button>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Meeting Suggestion</span>
              </div>
              <p className="text-sm text-muted-foreground">
                RetailPlus Inc shows high engagement. Best time to propose: Tuesday 2-4 PM.
              </p>
              <Button variant="link" className="px-0 mt-2" size="sm">
                Create Meeting
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
