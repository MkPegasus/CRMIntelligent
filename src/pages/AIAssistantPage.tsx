import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useCRMStore } from '@/store/crmStore'
import { cn, formatCurrency, getInitials } from '@/utils'
import { getUserById } from '@/services/mockData'
import type { Lead } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sparkles,
  Mail,
  FileText,
  TrendingUp,
  Users,
  Lightbulb,
  Send,
  Copy,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
  Building2,
  Clock,
  Target,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const priorityColors = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-600',
  high: 'bg-amber-100 text-amber-600',
  urgent: 'bg-red-100 text-red-600',
}

export function AIAssistantPage() {
  const { user } = useAuth()
  const { leads } = useCRMStore()
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [generatedEmail, setGeneratedEmail] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  if (!user) return null

  const userLeads = user.role === 'sales_rep'
    ? leads.filter(l => l.assignedTo === user.id)
    : leads

  // AI Recommendations - simulated
  const priorityLeads = userLeads
    .filter(l => !['won', 'lost'].includes(l.status))
    .sort((a, b) => {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
      return priorityOrder[a.priority] - priorityOrder[b.priority]
    })
    .slice(0, 5)

  const handleGenerateEmail = async () => {
    if (!selectedLead) return
    setIsGenerating(true)
    
    // Simulate AI generation
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const email = `Subject: Following up on our conversation - ${selectedLead.company}

Dear ${selectedLead.name},

I hope this email finds you well. I wanted to follow up on our recent conversation about how our solutions can help ${selectedLead.company} achieve its goals.

Based on our discussion, I understand that you're looking to:
- Streamline your current workflows
- Improve team collaboration
- Increase operational efficiency

I believe our enterprise solution would be a perfect fit for your needs. I'd love to schedule a brief 30-minute call this week to discuss the next steps and answer any questions you might have.

Would Tuesday at 2 PM or Thursday at 10 AM work for you?

Looking forward to hearing from you.

Best regards,
${user.name}`

    setGeneratedEmail(email)
    setIsGenerating(false)
  }

  const generateSummary = (lead: Lead) => {
    return `${lead.name} from ${lead.company} is a ${lead.priority} priority ${lead.status.replace('_', ' ')} lead with an estimated value of ${formatCurrency(lead.estimatedValue)}. The lead source was ${lead.source}. ${lead.lastInteraction ? 'Last interaction was recent.' : 'No recent interactions recorded.'} Based on engagement patterns and similar deals, there is a ${lead.priority === 'high' || lead.priority === 'urgent' ? 'high' : 'moderate'} likelihood of conversion.`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-6 w-6 text-accent" />
            <h1 className="text-2xl font-bold text-foreground">AI Assistant</h1>
          </div>
          <p className="text-muted-foreground">
            AI-powered tools to help you close more deals
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - AI Tools */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="email" className="space-y-4">
            <TabsList>
              <TabsTrigger value="email">
                <Mail className="h-4 w-4 mr-2" />
                Email Generator
              </TabsTrigger>
              <TabsTrigger value="summary">
                <FileText className="h-4 w-4 mr-2" />
                Lead Summary
              </TabsTrigger>
              <TabsTrigger value="insights">
                <TrendingUp className="h-4 w-4 mr-2" />
                Insights
              </TabsTrigger>
            </TabsList>

            {/* Email Generator */}
            <TabsContent value="email" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Generate Follow-up Email</CardTitle>
                  <CardDescription>
                    Select a lead to generate a personalized follow-up email
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-4">
                    <Select
                      value={selectedLead?.id || ''}
                      onValueChange={(id) => {
                        const lead = userLeads.find(l => l.id === id)
                        setSelectedLead(lead || null)
                        setGeneratedEmail('')
                      }}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Select a lead" />
                      </SelectTrigger>
                      <SelectContent>
                        {userLeads.map((lead) => (
                          <SelectItem key={lead.id} value={lead.id}>
                            {lead.name} - {lead.company}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleGenerateEmail}
                      disabled={!selectedLead || isGenerating}
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Generate Email
                        </>
                      )}
                    </Button>
                  </div>

                  {selectedLead && (
                    <div className="p-3 rounded-lg bg-muted/50 flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedLead.name}`} />
                        <AvatarFallback>{getInitials(selectedLead.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">{selectedLead.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {selectedLead.company} · {selectedLead.position}
                        </p>
                      </div>
                      <Badge className={priorityColors[selectedLead.priority]}>
                        {selectedLead.priority}
                      </Badge>
                    </div>
                  )}

                  {generatedEmail && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">Generated Email</p>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm">
                            <ThumbsUp className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <ThumbsDown className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigator.clipboard.writeText(generatedEmail)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <Textarea
                        value={generatedEmail}
                        onChange={(e) => setGeneratedEmail(e.target.value)}
                        className="min-h-[300px] font-mono text-sm"
                      />
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={handleGenerateEmail}>
                          <RefreshCw className="h-4 w-4" />
                          Regenerate
                        </Button>
                        <Button>
                          <Send className="h-4 w-4" />
                          Send Email
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Lead Summary */}
            <TabsContent value="summary" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>AI Lead Summaries</CardTitle>
                  <CardDescription>
                    Quick AI-generated summaries of your leads
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-4">
                      {priorityLeads.map((lead) => (
                        <Card key={lead.id} className="border-l-4 border-l-accent">
                          <CardContent className="pt-4">
                            <div className="flex items-start justify-between mb-3">
                              <Link 
                                to={`/leads/${lead.id}`}
                                className="flex items-center gap-3 hover:underline"
                              >
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${lead.name}`} />
                                  <AvatarFallback>{getInitials(lead.name)}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium">{lead.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    {lead.company}
                                  </p>
                                </div>
                              </Link>
                              <Badge className={priorityColors[lead.priority]}>
                                {lead.priority}
                              </Badge>
                            </div>
                            <div className="p-3 rounded-lg bg-muted/50">
                              <div className="flex items-center gap-2 mb-2">
                                <Sparkles className="h-4 w-4 text-accent" />
                                <span className="text-xs font-medium text-accent">AI Summary</span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {generateSummary(lead)}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Insights */}
            <TabsContent value="insights" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-green-600" />
                      <CardTitle className="text-base">Win Probability</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Top leads most likely to close based on AI analysis
                    </p>
                    <div className="space-y-3">
                      {priorityLeads.slice(0, 3).map((lead, i) => (
                        <div key={lead.id} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{lead.company}</span>
                          </div>
                          <Badge variant="outline" className="text-green-600">
                            {90 - i * 15}% likely
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-amber-600" />
                      <CardTitle className="text-base">Follow-up Needed</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Leads that need attention based on inactivity
                    </p>
                    <div className="space-y-3">
                      {userLeads
                        .filter(l => !l.lastInteraction)
                        .slice(0, 3)
                        .map((lead) => (
                          <div key={lead.id} className="flex items-center justify-between">
                            <span className="text-sm font-medium">{lead.company}</span>
                            <Badge variant="outline" className="text-amber-600">
                              No activity
                            </Badge>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-accent" />
                      <CardTitle className="text-base">Smart Recommendations</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="p-4 rounded-lg border bg-card">
                        <p className="font-medium mb-2">Best Time to Call</p>
                        <p className="text-sm text-muted-foreground">
                          Tuesday and Thursday between 2-4 PM have the highest connection rates.
                        </p>
                      </div>
                      <div className="p-4 rounded-lg border bg-card">
                        <p className="font-medium mb-2">Email Subject Lines</p>
                        <p className="text-sm text-muted-foreground">
                          Questions in subject lines have 30% higher open rates for your leads.
                        </p>
                      </div>
                      <div className="p-4 rounded-lg border bg-card">
                        <p className="font-medium mb-2">Deal Velocity</p>
                        <p className="text-sm text-muted-foreground">
                          Leads that receive a demo within 48h close 40% faster.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Right Column - Priority Leads */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <CardTitle className="text-base">AI Priority Queue</CardTitle>
              </div>
              <CardDescription>
                Leads ranked by AI for maximum impact
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {priorityLeads.map((lead, index) => {
                  const assignedUser = getUserById(lead.assignedTo)
                  return (
                    <Link
                      key={lead.id}
                      to={`/leads/${lead.id}`}
                      className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs font-medium text-accent">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{lead.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {lead.company}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatCurrency(lead.estimatedValue)}
                        </p>
                        <Badge className={cn('text-xs', priorityColors[lead.priority])}>
                          {lead.priority}
                        </Badge>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="border-accent/50">
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <Mail className="h-4 w-4" />
                Generate Bulk Follow-ups
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <FileText className="h-4 w-4" />
                Generate Weekly Report
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Users className="h-4 w-4" />
                Analyze Team Performance
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
