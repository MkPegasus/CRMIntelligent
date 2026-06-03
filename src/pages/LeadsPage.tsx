import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { leadService } from "@/lib/services";
import { cn, formatCurrency, formatRelativeTime, getInitials } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  Building2,
  ArrowUpDown,
} from "lucide-react";

// Mapping statuts backend → labels français
const statusLabels: Record<string, string> = {
  nouveau: "Nouveau",
  contacté: "Contacté",
  intéressé: "Intéressé",
  proposition: "Proposition",
  gagné: "Gagné",
  perdu: "Perdu",
};

const statusColors: Record<string, string> = {
  nouveau: "bg-slate-100 text-slate-700",
  contacté: "bg-blue-100 text-blue-700",
  intéressé: "bg-purple-100 text-purple-700",
  proposition: "bg-amber-100 text-amber-700",
  gagné: "bg-green-100 text-green-700",
  perdu: "bg-red-100 text-red-700",
};

export function LeadsPage() {
  const { user, hasPermission } = useAuth();
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const res = await leadService.getAll();
        setLeads(res.data);
      } catch (err) {
        console.error("Erreur chargement leads:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, []);

  if (!user) return null;

  // Filtres
  let filtered = leads;

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (l) =>
        l.title?.toLowerCase().includes(q) ||
        l.contactName?.toLowerCase().includes(q) ||
        l.accountName?.toLowerCase().includes(q),
    );
  }

  if (statusFilter !== "all") {
    filtered = filtered.filter((l) => l.status === statusFilter);
  }

  // Stats par statut
  const statStatuts = ["nouveau", "contacté", "intéressé", "proposition"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Leads</h1>
          <p className="text-muted-foreground">
            Gérez et suivez vos opportunités commerciales
          </p>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          Nouveau Lead
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        {statStatuts.map((status) => {
          const count = leads.filter((l) => l.status === status).length;
          const value = leads
            .filter((l) => l.status === status)
            .reduce((sum, l) => sum + (l.amount ?? 0), 0);
          return (
            <Card key={status}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {statusLabels[status]}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold">{count}</span>
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(value)}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Rechercher un lead..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <p className="text-muted-foreground">Chargement des leads...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center h-40">
              <p className="text-muted-foreground">Aucun lead trouvé.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">
                    <Button variant="ghost" className="h-8 px-2 -ml-2">
                      Lead
                      <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                  </TableHead>
                  <TableHead>Entreprise</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Assigné à</TableHead>
                  <TableHead>Créé le</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell>
                      <Link
                        to={`/leads/${lead.id}`}
                        className="flex items-center gap-3 hover:underline"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                          {lead.contactName?.charAt(0) ??
                            lead.title?.charAt(0) ??
                            "?"}
                        </div>
                        <div>
                          <p className="font-medium">{lead.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {lead.contactName ?? "Sans contact"}
                          </p>
                        </div>
                      </Link>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span>{lead.accountName ?? "—"}</span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        className={
                          statusColors[lead.status] ??
                          "bg-slate-100 text-slate-700"
                        }
                      >
                        {statusLabels[lead.status] ?? lead.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="font-medium">
                      {formatCurrency(lead.amount ?? 0)}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                          {lead.assignedUserName?.charAt(0) ?? "?"}
                        </div>
                        <span className="text-sm">
                          {lead.assignedUserName?.split(" ")[0] ?? "—"}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="text-sm text-muted-foreground">
                      {lead.createdAt
                        ? formatRelativeTime(lead.createdAt)
                        : "—"}
                    </TableCell>

                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <Link to={`/leads/${lead.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              Voir le détail
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Mail className="mr-2 h-4 w-4" />
                            Générer email IA
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Phone className="mr-2 h-4 w-4" />
                            Enregistrer un appel
                          </DropdownMenuItem>
                          {hasPermission("delete_leads") && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Supprimer
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
