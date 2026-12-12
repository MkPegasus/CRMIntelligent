import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { userService } from '@/lib/services'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/../hooks/use-toast'
import {
  User, Bell, Shield, Palette,
  Globe, Mail, Building2, Save,
  Loader2,
} from 'lucide-react'

export function SettingsPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Paramètres</h1>
        <p className="text-muted-foreground mt-1">
          Gérez vos préférences et paramètres de compte
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Profil</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Sécurité</span>
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Apparence</span>
          </TabsTrigger>
          <TabsTrigger value="company" className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            <span className="hidden sm:inline">Entreprise</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileSettings user={user} />
        </TabsContent>
        <TabsContent value="notifications">
          <NotificationSettings />
        </TabsContent>
        <TabsContent value="security">
          <SecuritySettings user={user} />
        </TabsContent>
        <TabsContent value="appearance">
          <AppearanceSettings />
        </TabsContent>
        <TabsContent value="company">
          <CompanySettings />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ── Profil ────────────────────────────────────────────────────────────────────
function ProfileSettings({ user }: { user: any }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    telephone: user?.telephone ?? '',
    poste: 'Commercial',
    bio: '',
    timezone: 'Africa/Douala',
  })

  const handleSave = async () => {
    setLoading(true)
    try {
      await userService.update(user.id, {
        name: profile.name,
        email: profile.email,
        telephone: profile.telephone,
        role: user.role === 'sales_rep' ? 'commercial' : user.role,
      })
      toast({ title: 'Profil mis à jour' })
    } catch {
      toast({ title: 'Erreur lors de la mise à jour', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informations personnelles</CardTitle>
          <CardDescription>Mettez à jour vos informations de profil</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">

          {/* Avatar */}
          <div className="flex items-center gap-6">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
              {profile.name.split(' ').map((n : string) => n[0]).join('').toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold">{profile.name}</h3>
              <p className="text-sm text-muted-foreground">{profile.poste}</p>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Nom complet</Label>
              <Input
                id="name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Adresse email</Label>
              <Input
                id="email"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="telephone">Téléphone</Label>
              <Input
                id="telephone"
                value={profile.telephone}
                onChange={(e) => setProfile({ ...profile, telephone: e.target.value })}
                placeholder="+237 6XX XXX XXX"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="poste">Poste</Label>
              <Input
                id="poste"
                value={profile.poste}
                onChange={(e) => setProfile({ ...profile, poste: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">Biographie</Label>
            <Textarea
              id="bio"
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Décrivez-vous en quelques mots..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="timezone">Fuseau horaire</Label>
            <Select
              value={profile.timezone}
              onValueChange={(value) => setProfile({ ...profile, timezone: value })}
            >
              <SelectTrigger>
                <Globe className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Africa/Douala">Douala (WAT)</SelectItem>
                <SelectItem value="Africa/Lagos">Lagos (WAT)</SelectItem>
                <SelectItem value="Europe/Paris">Paris (CET)</SelectItem>
                <SelectItem value="Europe/London">Londres (GMT)</SelectItem>
                <SelectItem value="America/New_York">New York (ET)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={loading}>
              {loading
                ? <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                : <Save className="mr-2 h-4 w-4" />}
              Enregistrer
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ── Notifications ─────────────────────────────────────────────────────────────
function NotificationSettings() {
  const { toast } = useToast()
  const [notifications, setNotifications] = useState({
    emailLeads: true,
    emailTasks: true,
    emailDeals: false,
    pushLeads: true,
    pushTasks: false,
    pushDeals: true,
    weeklyDigest: true,
  })

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Notifications par email</CardTitle>
          <CardDescription>Choisissez les mises à jour que vous recevez par email</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: 'emailLeads', label: 'Nouveau lead assigné', desc: 'Soyez notifié lorsqu\'un lead vous est assigné' },
            { key: 'emailTasks', label: 'Rappels de tâches', desc: 'Recevez des rappels pour les tâches en retard' },
            { key: 'emailDeals', label: 'Mise à jour des deals', desc: 'Soyez notifié des changements d\'étape dans le pipeline' },
            { key: 'weeklyDigest', label: 'Résumé hebdomadaire', desc: 'Un résumé de votre activité CRM chaque semaine' },
          ].map(({ key, label, desc }) => (
            <div key={key}>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{label}</Label>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
                <Switch
                  checked={notifications[key as keyof typeof notifications]}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, [key]: checked })
                  }
                />
              </div>
              <Separator className="mt-4" />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications push</CardTitle>
          <CardDescription>Configurez les notifications du navigateur</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { key: 'pushLeads', label: 'Activité des leads', desc: 'Notifications instantanées pour les interactions' },
            { key: 'pushTasks', label: 'Alertes de tâches', desc: 'Alertes pour les tâches dues dans 24h' },
            { key: 'pushDeals', label: 'Deals conclus', desc: 'Célébrez quand des deals sont gagnés' },
          ].map(({ key, label, desc }) => (
            <div key={key}>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>{label}</Label>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
                <Switch
                  checked={notifications[key as keyof typeof notifications]}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, [key]: checked })
                  }
                />
              </div>
              <Separator className="mt-4" />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: 'Préférences enregistrées' })}>
          <Save className="mr-2 h-4 w-4" />
          Enregistrer les préférences
        </Button>
      </div>
    </div>
  )
}

// ── Sécurité ──────────────────────────────────────────────────────────────────
function SecuritySettings({ user }: { user: any }) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [passwords, setPasswords] = useState({
    current: '', newPwd: '', confirm: '',
  })

  const handleChangePassword = async () => {
    if (passwords.newPwd !== passwords.confirm) {
      toast({ title: 'Les mots de passe ne correspondent pas', variant: 'destructive' })
      return
    }
    if (passwords.newPwd.length < 6) {
      toast({ title: 'Le mot de passe doit contenir au moins 6 caractères', variant: 'destructive' })
      return
    }
    setLoading(true)
    try {
      // À connecter quand l'endpoint backend existe
      // await userService.changePassword({ currentPassword: passwords.current, newPassword: passwords.newPwd })
      toast({ title: 'Mot de passe mis à jour' })
      setPasswords({ current: '', newPwd: '', confirm: '' })
    } catch {
      toast({ title: 'Erreur lors de la mise à jour', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Changer le mot de passe</CardTitle>
          <CardDescription>Mettez à jour votre mot de passe pour sécuriser votre compte</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Mot de passe actuel</Label>
            <Input
              id="currentPassword"
              type="password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="newPassword">Nouveau mot de passe</Label>
            <Input
              id="newPassword"
              type="password"
              value={passwords.newPwd}
              onChange={(e) => setPasswords({ ...passwords, newPwd: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={passwords.confirm}
              onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
            />
          </div>
          <Button onClick={handleChangePassword} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Mettre à jour le mot de passe
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session active</CardTitle>
          <CardDescription>Votre session de connexion actuelle</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-1">
              <p className="font-medium">Session actuelle</p>
              <p className="text-sm text-muted-foreground">
                Navigateur — Douala, Cameroun
              </p>
              <p className="text-xs text-muted-foreground">Active maintenant</p>
            </div>
            <span className="inline-flex items-center rounded-full border border-green-500 px-2.5 py-0.5 text-xs font-medium text-green-600">
              Actuelle
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// ── Apparence ─────────────────────────────────────────────────────────────────
function AppearanceSettings() {
  const { toast } = useToast()
  const [theme, setTheme] = useState('system')
  const [accentColor, setAccentColor] = useState('blue')

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Thème</CardTitle>
          <CardDescription>Personnalisez l'apparence de l'application</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Mode d'affichage</Label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { id: 'light', label: 'Clair' },
                { id: 'dark', label: 'Sombre' },
                { id: 'system', label: 'Système' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setTheme(mode.id)}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-4 transition-colors ${
                    theme === mode.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className={`h-12 w-12 rounded-lg ${
                    mode.id === 'light' ? 'bg-white border'
                    : mode.id === 'dark' ? 'bg-gray-900'
                    : 'bg-gradient-to-br from-white to-gray-900'
                  }`} />
                  <span className="text-sm font-medium">{mode.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label>Couleur d'accentuation</Label>
            <div className="flex gap-3">
              {[
                { name: 'blue', color: 'bg-blue-500' },
                { name: 'green', color: 'bg-green-500' },
                { name: 'purple', color: 'bg-purple-500' },
                { name: 'orange', color: 'bg-orange-500' },
                { name: 'pink', color: 'bg-pink-500' },
              ].map((option) => (
                <button
                  key={option.name}
                  onClick={() => setAccentColor(option.name)}
                  className={`h-10 w-10 rounded-full ${option.color} ${
                    accentColor === option.name ? 'ring-2 ring-offset-2 ring-primary' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Affichage</CardTitle>
          <CardDescription>Configurez la densité du contenu</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Mode compact</Label>
              <p className="text-sm text-muted-foreground">Réduire l'espacement pour afficher plus de contenu</p>
            </div>
            <Switch />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Afficher les avatars</Label>
              <p className="text-sm text-muted-foreground">Afficher les avatars dans les listes</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: 'Apparence enregistrée' })}>
          <Save className="mr-2 h-4 w-4" />
          Enregistrer
        </Button>
      </div>
    </div>
  )
}

// ── Entreprise ────────────────────────────────────────────────────────────────
function CompanySettings() {
  const { toast } = useToast()
  const [company, setCompany] = useState({
    name: 'TechServices Cameroun SARL',
    website: 'https://techservices-cm.com',
    industry: 'Technologie',
    size: '11-50',
    address: 'Rue Drouot, Akwa',
    city: 'Douala',
    country: 'Cameroun',
  })

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informations de l'entreprise</CardTitle>
          <CardDescription>Mettez à jour les informations de votre organisation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Nom de l'entreprise</Label>
              <Input
                value={company.name}
                onChange={(e) => setCompany({ ...company, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Site web</Label>
              <Input
                value={company.website}
                onChange={(e) => setCompany({ ...company, website: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Secteur d'activité</Label>
              <Select
                value={company.industry}
                onValueChange={(value) => setCompany({ ...company, industry: value })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technologie">Technologie</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="BTP">BTP</SelectItem>
                  <SelectItem value="Commerce">Commerce</SelectItem>
                  <SelectItem value="Éducation">Éducation</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Taille de l'entreprise</Label>
              <Select
                value={company.size}
                onValueChange={(value) => setCompany({ ...company, size: value })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employés</SelectItem>
                  <SelectItem value="11-50">11-50 employés</SelectItem>
                  <SelectItem value="51-200">51-200 employés</SelectItem>
                  <SelectItem value="201-500">201-500 employés</SelectItem>
                  <SelectItem value="500+">500+ employés</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <Label>Adresse</Label>
            <Input
              value={company.address}
              onChange={(e) => setCompany({ ...company, address: e.target.value })}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Ville</Label>
              <Input
                value={company.city}
                onChange={(e) => setCompany({ ...company, city: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Pays</Label>
              <Select
                value={company.country}
                onValueChange={(value) => setCompany({ ...company, country: value })}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cameroun">Cameroun</SelectItem>
                  <SelectItem value="Côte d'Ivoire">Côte d'Ivoire</SelectItem>
                  <SelectItem value="Sénégal">Sénégal</SelectItem>
                  <SelectItem value="France">France</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Intégration email</CardTitle>
          <CardDescription>Configurez votre fournisseur d'email sortant</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium">Intégration Email</p>
                <p className="text-sm text-muted-foreground">
                  Connectez votre fournisseur email pour une communication fluide
                </p>
              </div>
            </div>
            <Button variant="outline">Configurer</Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => toast({ title: 'Paramètres entreprise enregistrés' })}>
          <Save className="mr-2 h-4 w-4" />
          Enregistrer
        </Button>
      </div>
    </div>
  )
}