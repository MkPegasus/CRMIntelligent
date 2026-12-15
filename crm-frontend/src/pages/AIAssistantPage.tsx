import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { cn, formatCurrency } from "@/utils";
import { leadService, aiService } from "@/lib/services";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sparkles,
  Mail,
  FileText,
  TrendingUp,
  Lightbulb,
  Send,
  Copy,
  RefreshCw,
  Building2,
  Clock,
  Target,
  Loader2,
  Check,
} from "lucide-react";
import { Link } from "react-router-dom";

const statusColors: Record<string, string> = {
  nouveau: "bg-slate-100 text-slate-700",
  contacté: "bg-blue-100 text-blue-700",
  intéressé: "bg-purple-100 text-purple-700",
  proposition: "bg-amber-100 text-amber-700",
  gagné: "bg-green-100 text-green-700",
  perdu: "bg-red-100 text-red-700",
};

const statusLabels: Record<string, string> = {
  nouveau: "Nouveau",
  contacté: "Contacté",
  intéressé: "Intéressé",
  proposition: "Proposition",
  gagné: "Gagné",
  perdu: "Perdu",
};

type PriorityData = {
  niveau: string;
  score: number;
  raison: string;
  action: string;
};

const priorityColors: Record<string, string> = {
  HAUTE: "bg-red-100 text-red-700",
  MOYENNE: "bg-amber-100 text-amber-700",
  FAIBLE: "bg-slate-100 text-slate-700",
};

// Extrait le JSON même si l'IA ajoute du texte ou des ``` autour
function parsePriority(text: string): PriorityData | null {
  try {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    const d = JSON.parse(text.slice(start, end + 1));
    if (!d.niveau) return null;
    return {
      niveau: String(d.niveau).toUpperCase(),
      score: Number(d.score),
      raison: String(d.raison ?? ""),
      action: String(d.action ?? ""),
    };
  } catch {
    return null;
  }
}
export function AIAssistantPage() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);

  // Contrôle de l'onglet actif via state
  const [activeTab, setActiveTab] = useState("email");

  // Email generator
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Summary
  const [summaryLeadId, setSummaryLeadId] = useState("");
  const [generatedSummary, setGeneratedSummary] = useState("");
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  // Priority
  const [priorityLeadId, setPriorityLeadId] = useState("");
  const [priorityResult, setPriorityResult] = useState("");
  const [priorityData, setPriorityData] = useState<PriorityData | null>(null);
  const [isLoadingPriority, setIsLoadingPriority] = useState(false);

  useEffect(() => {
    leadService
      .getAll()
      .then((res) => setLeads(res.data))
      .catch(() => {})
      .finally(() => setLoadingLeads(false));
  }, []);

  if (!user) return null;

  //enlève tous les éléments qui sont
  const activeLeads = leads.filter(
    (l) => !["gagné", "perdu"].includes(l.status),
  );

  const handleGenerateEmail = async () => {
    if (!selectedLeadId) return;
    setIsGeneratingEmail(true);
    setGeneratedEmail("");
    try {
      const res = await aiService.generateEmail(Number(selectedLeadId));
      setGeneratedEmail(res.data.content);
    } catch {
      setGeneratedEmail("Erreur lors de la génération. Veuillez réessayer.");
    } finally {
      setIsGeneratingEmail(false);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(generatedEmail);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSummarize = async () => {
    if (!summaryLeadId) return;
    setIsGeneratingSummary(true);
    setGeneratedSummary("");
    try {
      const res = await aiService.summarize(Number(summaryLeadId));
      setGeneratedSummary(res.data.content);
    } catch {
      setGeneratedSummary("Erreur lors de la génération. Veuillez réessayer.");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const handleGetPriority = async () => {
    if (!priorityLeadId) return;
    setIsLoadingPriority(true);
    setPriorityResult("");
    setPriorityData(null);
    try {
      const res = await aiService.getPriority(Number(priorityLeadId));
      const content: string = res.data.content;
      const parsed = parsePriority(content);
      if (parsed) setPriorityData(parsed);
      else setPriorityResult(content); // repli : texte brut
    } catch {
      setPriorityResult("Erreur lors de l'analyse. Veuillez réessayer.");
    } finally {
      setIsLoadingPriority(false);
    }
  };

  const selectedLead = leads.find((l) => String(l.id) === selectedLeadId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-6 w-6 text-accent" />
            <h1 className="text-2xl font-bold text-foreground">Assistant IA</h1>
          </div>
          <p className="text-muted-foreground">
            Outils IA pour vous aider à conclure plus de deals
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Colonne gauche */}
        <div className="lg:col-span-2 space-y-6">
          {/*  value et onValueChange pilotés par activeTab */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="space-y-4"
          >
            <TabsList>
              <TabsTrigger value="email">
                <Mail className="h-4 w-4 mr-2" />
                Email
              </TabsTrigger>
              <TabsTrigger value="summary">
                <FileText className="h-4 w-4 mr-2" />
                Résumé
              </TabsTrigger>
              <TabsTrigger value="priority">
                <TrendingUp className="h-4 w-4 mr-2" />
                Priorité
              </TabsTrigger>
              <TabsTrigger value="insights">
                <Lightbulb className="h-4 w-4 mr-2" />
                Insights
              </TabsTrigger>
            </TabsList>

            {/* Email Generator */}
            <TabsContent value="email" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Générer un email de relance</CardTitle>
                  <CardDescription>
                    Sélectionnez un lead pour générer un email personnalisé
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-4">
                    <Select
                      value={selectedLeadId}
                      onValueChange={(id) => {
                        setSelectedLeadId(id);
                        setGeneratedEmail("");
                      }}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Sélectionner un lead" />
                      </SelectTrigger>
                      <SelectContent>
                        {leads.map((l) => (
                          <SelectItem key={l.id} value={String(l.id)}>
                            {l.title}{" "}
                            {l.accountName ? `— ${l.accountName}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleGenerateEmail}
                      disabled={!selectedLeadId || isGeneratingEmail}
                    >
                      {isGeneratingEmail ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Génération...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Générer
                        </>
                      )}
                    </Button>
                  </div>

                  {selectedLead && (
                    <div className="p-3 rounded-lg bg-muted/50 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                        {selectedLead.title?.charAt(0) ?? "?"}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{selectedLead.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {selectedLead.accountName ?? "—"} ·{" "}
                          {selectedLead.contactName ?? "—"}
                        </p>
                      </div>
                      <Badge
                        className={statusColors[selectedLead.status] ?? ""}
                      >
                        {statusLabels[selectedLead.status] ??
                          selectedLead.status}
                      </Badge>
                    </div>
                  )}

                  {generatedEmail && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">Email généré</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={handleCopyEmail}
                        >
                          {copiedEmail ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <Textarea
                        value={generatedEmail}
                        onChange={(e) => setGeneratedEmail(e.target.value)}
                        className="min-h-[300px] font-mono text-sm"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          onClick={handleGenerateEmail}
                          disabled={isGeneratingEmail}
                        >
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Regénérer
                        </Button>
                        <Button
                          onClick={() => {
                            const mailto = `mailto:?body=${encodeURIComponent(generatedEmail)}`;
                            window.open(mailto);
                          }}
                        >
                          <Send className="h-4 w-4 mr-2" />
                          Ouvrir dans Mail
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Résumé */}
            <TabsContent value="summary" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Résumé intelligent d'un lead</CardTitle>
                  <CardDescription>
                    Obtenez une analyse IA complète d'un lead
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-4">
                    <Select
                      value={summaryLeadId}
                      onValueChange={(id) => {
                        setSummaryLeadId(id);
                        setGeneratedSummary("");
                      }}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Sélectionner un lead" />
                      </SelectTrigger>
                      <SelectContent>
                        {leads.map((l) => (
                          <SelectItem key={l.id} value={String(l.id)}>
                            {l.title}{" "}
                            {l.accountName ? `— ${l.accountName}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleSummarize}
                      disabled={!summaryLeadId || isGeneratingSummary}
                    >
                      {isGeneratingSummary ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Analyse...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Analyser
                        </>
                      )}
                    </Button>
                  </div>

                  {generatedSummary && (
                    <div className="rounded-lg bg-muted/50 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-4 w-4 text-accent" />
                        <span className="text-xs font-medium text-accent">
                          Résumé IA
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {generatedSummary}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Priorité */}
            <TabsContent value="priority" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Analyse de priorité</CardTitle>
                  <CardDescription>
                    L'IA évalue la priorité et le potentiel d'un lead
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-4">
                    <Select
                      value={priorityLeadId}
                      onValueChange={(id) => {
                        setPriorityLeadId(id);
                        setPriorityResult("");
                        setPriorityData(null);
                      }}
                    >
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Sélectionner un lead" />
                      </SelectTrigger>
                      <SelectContent>
                        {leads.map((l) => (
                          <SelectItem key={l.id} value={String(l.id)}>
                            {l.title}{" "}
                            {l.accountName ? `— ${l.accountName}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={handleGetPriority}
                      disabled={!priorityLeadId || isLoadingPriority}
                    >
                      {isLoadingPriority ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Analyse...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="h-4 w-4 mr-2" />
                          Analyser
                        </>
                      )}
                    </Button>
                  </div>

                  {priorityData && (
                    <div className="rounded-lg bg-muted/50 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-accent" />
                          <span className="text-xs font-medium text-accent">
                            Analyse de priorité
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold">
                            {Number.isFinite(priorityData.score)
                              ? `${priorityData.score}/10`
                              : "-"}
                          </span>
                          <Badge
                            className={
                              priorityColors[priorityData.niveau] ?? ""
                            }
                          >
                            {priorityData.niveau}
                          </Badge>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          Raison
                        </p>
                        <p className="text-sm">{priorityData.raison}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          Action recommandée
                        </p>
                        <p className="text-sm">{priorityData.action}</p>
                      </div>
                    </div>
                  )}
                  {priorityResult && (
                    <div className="rounded-lg bg-muted/50 p-4">
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                        {priorityResult}
                      </p>
                    </div>
                  )}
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
                      <CardTitle className="text-base">
                        Pipeline actif
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Répartition de vos leads actifs par statut
                    </p>
                    <div className="space-y-3">
                      {["nouveau", "contacté", "intéressé", "proposition"].map(
                        (status) => {
                          const count = leads.filter(
                            (l) => l.status === status,
                          ).length;
                          return (
                            <div
                              key={status}
                              className="flex items-center justify-between"
                            >
                              <span className="text-sm font-medium">
                                {statusLabels[status]}
                              </span>
                              <Badge className={statusColors[status]}>
                                {count} lead{count > 1 ? "s" : ""}
                              </Badge>
                            </div>
                          );
                        },
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-amber-600" />
                      <CardTitle className="text-base">
                        Valeur du pipeline
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      Valeur totale par statut
                    </p>
                    <div className="space-y-3">
                      {["nouveau", "contacté", "intéressé", "proposition"].map(
                        (status) => {
                          const value = leads
                            .filter((l) => l.status === status)
                            .reduce((sum, l) => sum + (l.amount ?? 0), 0);
                          return (
                            <div
                              key={status}
                              className="flex items-center justify-between"
                            >
                              <span className="text-sm font-medium">
                                {statusLabels[status]}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                {formatCurrency(value)}
                              </span>
                            </div>
                          );
                        },
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="md:col-span-2">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-accent" />
                      <CardTitle className="text-base">
                        Recommandations
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="p-4 rounded-lg border bg-card">
                        <p className="font-medium mb-2">
                          Meilleur moment pour appeler
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Mardi et jeudi entre 14h et 16h ont les meilleurs taux
                          de connexion.
                        </p>
                      </div>
                      <div className="p-4 rounded-lg border bg-card">
                        <p className="font-medium mb-2">Objets d'emails</p>
                        <p className="text-sm text-muted-foreground">
                          Les questions en objet ont 30% de taux d'ouverture en
                          plus.
                        </p>
                      </div>
                      <div className="p-4 rounded-lg border bg-card">
                        <p className="font-medium mb-2">
                          Vitesse de conclusion
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Les leads qui reçoivent une démo sous 48h closent 40%
                          plus vite.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Colonne droite */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <CardTitle className="text-base">File de priorité IA</CardTitle>
              </div>
              <CardDescription>Leads actifs classés par valeur</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingLeads ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-3">
                  {activeLeads.slice(0, 5).map((lead, index) => (
                    <Link
                      key={lead.id}
                      to={`/leads/${lead.id}`}
                      className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs font-medium text-accent">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {lead.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {lead.accountName ?? "—"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatCurrency(lead.amount ?? 0)}
                        </p>
                        <Badge
                          className={cn(
                            "text-xs",
                            statusColors[lead.status] ?? "",
                          )}
                        >
                          {statusLabels[lead.status] ?? lead.status}
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions rapides : setActiveTab au lieu de dispatchEvent */}
          <Card className="border-accent/50">
            <CardHeader>
              <CardTitle className="text-base">Actions rapides</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setActiveTab("email")}
              >
                <Mail className="h-4 w-4 mr-2" />
                Générer un email de relance
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setActiveTab("summary")}
              >
                <FileText className="h-4 w-4 mr-2" />
                Résumer un lead
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setActiveTab("priority")}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Analyser la priorité
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
