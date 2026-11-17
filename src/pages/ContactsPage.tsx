import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { formatDate, getInitials } from '@/utils'
import { contactService, accountService } from '@/lib/services'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Search, Plus, MoreHorizontal, Mail, Phone, Building2, User, Loader2,
} from 'lucide-react'
import { useToast } from '@/../hooks/use-toast'

interface Contact {
  id: number
  name: string
  surname: string
  email: string
  telephone: string
  location: string
  poste: string
  accountId: number
  accountName: string
  createdAt: string
}

export function ContactsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [addContactOpen, setAddContactOpen] = useState(false)
  const [savingContact, setSavingContact] = useState(false)
  const [newContact, setNewContact] = useState({
    name: '', surname: '', email: '', telephone: '',
    location: '', poste: '', accountId: '',
  })

  useEffect(() => {
    contactService.getAll()
      .then(res => setContacts(res.data))
      .catch(() => toast({ title: 'Erreur', description: 'Impossible de charger les contacts.', variant: 'destructive' }))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!addContactOpen) return
    accountService.getAll()
      .then(res => setAccounts(res.data))
      .catch(() => {})
  }, [addContactOpen])

  if (!user) return null

  const filteredContacts = searchQuery
    ? contacts.filter(c => {
        const q = searchQuery.toLowerCase()
        return (
          c.name.toLowerCase().includes(q) ||
          c.surname?.toLowerCase().includes(q) ||
          c.accountName?.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
        )
      })
    : contacts

  const addedThisMonth = contacts.filter(c => {
    const d = new Date(c.createdAt)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingContact(true)
    try {
      const res = await contactService.create({
        name: newContact.name,
        surname: newContact.surname || null,
        email: newContact.email || null,
        telephone: newContact.telephone || null,
        location: newContact.location || null,
        poste: newContact.poste || null,
        accountId: newContact.accountId ? Number(newContact.accountId) : null,
      })
      setContacts(prev => [...prev, res.data])
      setNewContact({ name: '', surname: '', email: '', telephone: '', location: '', poste: '', accountId: '' })
      setAddContactOpen(false)
      toast({ title: 'Contact créé' })
    } catch {
      toast({ title: 'Erreur lors de la création', variant: 'destructive' })
    } finally {
      setSavingContact(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Contacts</h1>
          <p className="text-muted-foreground">Gérez votre base de contacts</p>
        </div>
        <Button onClick={() => setAddContactOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un contact
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total contacts</CardTitle>
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{contacts.length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avec compte</CardTitle>
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{contacts.filter(c => c.accountId).length}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Entreprises</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(contacts.map(c => c.accountName).filter(Boolean)).size}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Ajoutés ce mois</CardTitle>
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{addedThisMonth}</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher un contact..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">Contact</TableHead>
                  <TableHead>Entreprise</TableHead>
                  <TableHead>Poste</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Localisation</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredContacts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Aucun contact trouvé.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredContacts.map((contact) => (
                    <TableRow key={contact.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${contact.name}`} />
                            <AvatarFallback>{getInitials(`${contact.name} ${contact.surname}`)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{contact.name} {contact.surname}</p>
                            <p className="text-xs text-muted-foreground">Ajouté le {formatDate(contact.createdAt)}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span>{contact.accountName ?? '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell>{contact.poste ?? '—'}</TableCell>
                      <TableCell>
                        <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:underline">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          {contact.email}
                        </a>
                      </TableCell>
                      <TableCell>
                        {contact.telephone ? (
                          <a href={`tel:${contact.telephone}`} className="flex items-center gap-2 hover:underline">
                            <Phone className="h-4 w-4 text-muted-foreground" />
                            {contact.telephone}
                          </a>
                        ) : '—'}
                      </TableCell>
                      <TableCell>{contact.location ?? '—'}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <User className="mr-2 h-4 w-4" />
                              Voir le détail
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Mail className="mr-2 h-4 w-4" />
                              Envoyer un email
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Phone className="mr-2 h-4 w-4" />
                              Appeler
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={addContactOpen} onOpenChange={setAddContactOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau contact</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddContact} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prénom *</Label>
                <Input
                  value={newContact.name}
                  onChange={e => setNewContact({ ...newContact, name: e.target.value })}
                  placeholder="Jean"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input
                  value={newContact.surname}
                  onChange={e => setNewContact({ ...newContact, surname: e.target.value })}
                  placeholder="Dupont"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={newContact.email}
                onChange={e => setNewContact({ ...newContact, email: e.target.value })}
                placeholder="jean.dupont@entreprise.com"
              />
            </div>
            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input
                value={newContact.telephone}
                onChange={e => setNewContact({ ...newContact, telephone: e.target.value })}
                placeholder="+237 6 00 00 00 00"
              />
            </div>
            <div className="space-y-2">
              <Label>Poste</Label>
              <Input
                value={newContact.poste}
                onChange={e => setNewContact({ ...newContact, poste: e.target.value })}
                placeholder="Directeur Commercial"
              />
            </div>
            <div className="space-y-2">
              <Label>Localisation</Label>
              <Input
                value={newContact.location}
                onChange={e => setNewContact({ ...newContact, location: e.target.value })}
                placeholder="Douala, Cameroun"
              />
            </div>
            <div className="space-y-2">
              <Label>Compte associé</Label>
              <Select value={newContact.accountId} onValueChange={v => setNewContact({ ...newContact, accountId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un compte" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map(a => (
                    <SelectItem key={a.id} value={String(a.id)}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddContactOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={savingContact}>
                {savingContact && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Créer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}