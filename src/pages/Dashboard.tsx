import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { APP_IDS } from '@/types/app';
import type { StartupVerwaltung, ScoutingAktivitaeten, Loesungen, StartupErfassung, Marktsegmente } from '@/types/app';
import { Building2, TrendingUp, Target, Lightbulb, Activity, PlusCircle, AlertCircle, Calendar, Users, MapPin, Sparkles } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, parseISO, subMonths } from 'date-fns';
import { de } from 'date-fns/locale';

// Farbpalette für Charts
const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

interface DashboardStats {
  totalStartups: number;
  totalActivities: number;
  totalSolutions: number;
  avgInnovationScore: number;
  highPriorityActivities: number;
  recentDiscoveries: number;
}

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Data states
  const [startups, setStartups] = useState<StartupVerwaltung[]>([]);
  const [activities, setActivities] = useState<ScoutingAktivitaeten[]>([]);
  const [solutions, setSolutions] = useState<Loesungen[]>([]);
  const [marktsegmente, setMarktsegmente] = useState<Marktsegmente[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalStartups: 0,
    totalActivities: 0,
    totalSolutions: 0,
    avgInnovationScore: 0,
    highPriorityActivities: 0,
    recentDiscoveries: 0
  });

  // Dialog state for new startup
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<StartupErfassung['fields']>({
    new_company_name: '',
    new_website: '',
    new_country: '',
    new_city: '',
    new_company_stage: '',
    new_company_description: '',
    new_solution_name: '',
    new_solution_description: '',
    new_value_proposition: '',
    new_market_segments: undefined,
    discovery_date: format(new Date(), 'yyyy-MM-dd'),
    discovered_by_firstname: '',
    discovered_by_lastname: ''
  });

  // Load all data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [startupsData, activitiesData, solutionsData, segmenteData] = await Promise.all([
        LivingAppsService.getStartupVerwaltung(),
        LivingAppsService.getScoutingAktivitaeten(),
        LivingAppsService.getLoesungen(),
        LivingAppsService.getMarktsegmente()
      ]);

      setStartups(startupsData);
      setActivities(activitiesData);
      setSolutions(solutionsData);
      setMarktsegmente(segmenteData);

      // Calculate stats
      const oneMonthAgo = subMonths(new Date(), 1);
      const recentStartups = startupsData.filter(s =>
        s.createdat && parseISO(s.createdat) > oneMonthAgo
      );

      // Calculate average innovation score (1-5 scale)
      const scores = activitiesData
        .map(a => a.fields.innovation_score)
        .filter(score => score)
        .map(score => parseInt(score || '0'));
      const avgScore = scores.length > 0
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : 0;

      const highPriority = activitiesData.filter(a =>
        a.fields.priority_level === 'hoch' || a.fields.priority_level === 'high'
      );

      setStats({
        totalStartups: startupsData.length,
        totalActivities: activitiesData.length,
        totalSolutions: solutionsData.length,
        avgInnovationScore: avgScore,
        highPriorityActivities: highPriority.length,
        recentDiscoveries: recentStartups.length
      });

    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError('Fehler beim Laden der Dashboard-Daten. Bitte versuchen Sie es später erneut.');
    } finally {
      setLoading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      // Create new startup erfassung entry
      await LivingAppsService.createStartupErfassungEntry({
        ...formData,
        new_market_segments: formData.new_market_segments
          ? createRecordUrl(APP_IDS.MARKTSEGMENTE, formData.new_market_segments)
          : undefined
      });

      // Reset form and close dialog
      setFormData({
        new_company_name: '',
        new_website: '',
        new_country: '',
        new_city: '',
        new_company_stage: '',
        new_company_description: '',
        new_solution_name: '',
        new_solution_description: '',
        new_value_proposition: '',
        new_market_segments: undefined,
        discovery_date: format(new Date(), 'yyyy-MM-dd'),
        discovered_by_firstname: '',
        discovered_by_lastname: ''
      });

      setDialogOpen(false);

      // Reload data
      loadDashboardData();

    } catch (err) {
      console.error('Error creating startup:', err);
      alert('Fehler beim Erstellen des Startups. Bitte versuchen Sie es erneut.');
    } finally {
      setSubmitting(false);
    }
  };

  // Prepare chart data
  const getStageDistribution = () => {
    const distribution: { [key: string]: number } = {};
    startups.forEach(s => {
      const stage = s.fields.company_stage || 'Unbekannt';
      distribution[stage] = (distribution[stage] || 0) + 1;
    });
    return Object.entries(distribution).map(([name, value]) => ({ name, value }));
  };

  const getFundingDistribution = () => {
    const distribution: { [key: string]: number } = {};
    startups.forEach(s => {
      const status = s.fields.funding_status || 'Unbekannt';
      distribution[status] = (distribution[status] || 0) + 1;
    });
    return Object.entries(distribution).map(([name, value]) => ({ name, value }));
  };

  const getActivityTimeline = () => {
    const timeline: { [key: string]: number } = {};
    activities.forEach(a => {
      if (a.fields.activity_date) {
        const month = format(parseISO(a.fields.activity_date), 'MMM yyyy', { locale: de });
        timeline[month] = (timeline[month] || 0) + 1;
      }
    });
    return Object.entries(timeline)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([month, count]) => ({ month, count }));
  };

  const getTopCountries = () => {
    const countries: { [key: string]: number } = {};
    startups.forEach(s => {
      const country = s.fields.country || 'Unbekannt';
      countries[country] = (countries[country] || 0) + 1;
    });
    return Object.entries(countries)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([country, count]) => ({ country, count }));
  };

  const getRecentActivities = () => {
    return activities
      .sort((a, b) => {
        const dateA = a.fields.activity_date ? parseISO(a.fields.activity_date) : new Date(0);
        const dateB = b.fields.activity_date ? parseISO(b.fields.activity_date) : new Date(0);
        return dateB.getTime() - dateA.getTime();
      })
      .slice(0, 5);
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Dashboard wird geladen...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-blue-600" />
              Startup Scouting Dashboard
            </h1>
            <p className="text-slate-600 mt-1">Übersicht über alle Scouting-Aktivitäten und Startups</p>
          </div>

          {/* Main Action Button */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                <PlusCircle className="mr-2 h-5 w-5" />
                Neues Startup erfassen
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neues Startup erfassen</DialogTitle>
                <DialogDescription>
                  Erfassen Sie ein neu entdecktes Startup mit allen relevanten Informationen.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  {/* Company Info */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-slate-700">Unternehmensinformationen</h3>
                    <div className="grid gap-3">
                      <div>
                        <Label htmlFor="company_name">Firmenname *</Label>
                        <Input
                          id="company_name"
                          required
                          value={formData.new_company_name}
                          onChange={e => setFormData({...formData, new_company_name: e.target.value})}
                          placeholder="z.B. TechStartup GmbH"
                        />
                      </div>

                      <div>
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          type="url"
                          value={formData.new_website}
                          onChange={e => setFormData({...formData, new_website: e.target.value})}
                          placeholder="https://..."
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="country">Land</Label>
                          <Input
                            id="country"
                            value={formData.new_country}
                            onChange={e => setFormData({...formData, new_country: e.target.value})}
                            placeholder="z.B. Deutschland"
                          />
                        </div>
                        <div>
                          <Label htmlFor="city">Stadt</Label>
                          <Input
                            id="city"
                            value={formData.new_city}
                            onChange={e => setFormData({...formData, new_city: e.target.value})}
                            placeholder="z.B. Berlin"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="company_stage">Unternehmensstadium</Label>
                        <Select
                          value={formData.new_company_stage}
                          onValueChange={value => setFormData({...formData, new_company_stage: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Bitte wählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ideation">Ideation</SelectItem>
                            <SelectItem value="seed">Seed</SelectItem>
                            <SelectItem value="early">Early Stage</SelectItem>
                            <SelectItem value="growth">Growth</SelectItem>
                            <SelectItem value="expansion">Expansion</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="description">Kurzbeschreibung</Label>
                        <Textarea
                          id="description"
                          value={formData.new_company_description}
                          onChange={e => setFormData({...formData, new_company_description: e.target.value})}
                          placeholder="Beschreiben Sie das Startup..."
                          rows={3}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Solution Info */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-slate-700">Lösungsinformationen</h3>
                    <div className="grid gap-3">
                      <div>
                        <Label htmlFor="solution_name">Lösungsname</Label>
                        <Input
                          id="solution_name"
                          value={formData.new_solution_name}
                          onChange={e => setFormData({...formData, new_solution_name: e.target.value})}
                          placeholder="Name der Lösung/des Produkts"
                        />
                      </div>

                      <div>
                        <Label htmlFor="solution_description">Lösungsbeschreibung</Label>
                        <Textarea
                          id="solution_description"
                          value={formData.new_solution_description}
                          onChange={e => setFormData({...formData, new_solution_description: e.target.value})}
                          placeholder="Was macht die Lösung?"
                          rows={2}
                        />
                      </div>

                      <div>
                        <Label htmlFor="value_proposition">Alleinstellungsmerkmal</Label>
                        <Textarea
                          id="value_proposition"
                          value={formData.new_value_proposition}
                          onChange={e => setFormData({...formData, new_value_proposition: e.target.value})}
                          placeholder="Was macht diese Lösung einzigartig?"
                          rows={2}
                        />
                      </div>

                      <div>
                        <Label htmlFor="market_segments">Marktsegment</Label>
                        <Select
                          value={formData.new_market_segments}
                          onValueChange={value => setFormData({...formData, new_market_segments: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Bitte wählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            {marktsegmente.map(segment => (
                              <SelectItem key={segment.record_id} value={segment.record_id}>
                                {segment.fields.segment_name || 'Unbenannt'}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Discovery Info */}
                  <div className="space-y-2">
                    <h3 className="font-semibold text-sm text-slate-700">Entdeckungsinformationen</h3>
                    <div className="grid gap-3">
                      <div>
                        <Label htmlFor="discovery_date">Entdeckungsdatum</Label>
                        <Input
                          id="discovery_date"
                          type="date"
                          value={formData.discovery_date}
                          onChange={e => setFormData({...formData, discovery_date: e.target.value})}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <Label htmlFor="firstname">Entdecker Vorname</Label>
                          <Input
                            id="firstname"
                            value={formData.discovered_by_firstname}
                            onChange={e => setFormData({...formData, discovered_by_firstname: e.target.value})}
                            placeholder="Vorname"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastname">Entdecker Nachname</Label>
                          <Input
                            id="lastname"
                            value={formData.discovered_by_lastname}
                            onChange={e => setFormData({...formData, discovered_by_lastname: e.target.value})}
                            placeholder="Nachname"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700">
                    {submitting ? 'Wird gespeichert...' : 'Startup erfassen'}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Startups gesamt</CardTitle>
              <Building2 className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalStartups}</div>
              <p className="text-xs text-slate-500 mt-1">
                {stats.recentDiscoveries} im letzten Monat
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Scouting-Aktivitäten</CardTitle>
              <Activity className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalActivities}</div>
              <p className="text-xs text-slate-500 mt-1">
                {stats.highPriorityActivities} mit hoher Priorität
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Lösungen erfasst</CardTitle>
              <Lightbulb className="h-4 w-4 text-amber-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalSolutions}</div>
              <p className="text-xs text-slate-500 mt-1">
                Dokumentierte Innovationen
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Stage Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Startups nach Entwicklungsstadium</CardTitle>
              <CardDescription>Verteilung der Unternehmensphasen</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getStageDistribution()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({name, value}) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getStageDistribution().map((_entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Scouting-Aktivitäten Timeline</CardTitle>
              <CardDescription>Aktivitäten der letzten 6 Monate</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getActivityTimeline()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    name="Aktivitäten"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Countries */}
          <Card>
            <CardHeader>
              <CardTitle>Top 5 Länder</CardTitle>
              <CardDescription>Startups nach geografischer Verteilung</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getTopCountries()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="country" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#10b981" name="Anzahl Startups" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Funding Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Finanzierungsstatus</CardTitle>
              <CardDescription>Verteilung der Finanzierungssituationen</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getFundingDistribution()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#f59e0b" name="Anzahl" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Neueste Scouting-Aktivitäten</CardTitle>
            <CardDescription>Die letzten 5 erfassten Aktivitäten</CardDescription>
          </CardHeader>
          <CardContent>
            {getRecentActivities().length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Activity className="mx-auto h-12 w-12 mb-3 opacity-50" />
                <p>Noch keine Aktivitäten erfasst</p>
              </div>
            ) : (
              <div className="space-y-4">
                {getRecentActivities().map((activity) => {
                  const startupId = extractRecordId(activity.fields.startup_scouted);
                  const startup = startupId ? startups.find(s => s.record_id === startupId) : null;

                  return (
                    <div key={activity.record_id} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="flex-shrink-0">
                        <Calendar className="h-5 w-5 text-slate-400 mt-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">
                              {startup?.fields.company_name || 'Unbekanntes Startup'}
                            </p>
                            <p className="text-sm text-slate-600 mt-1">
                              Scout: {activity.fields.scout_firstname} {activity.fields.scout_lastname}
                            </p>
                            {activity.fields.evaluation_notes && (
                              <p className="text-sm text-slate-500 mt-2 line-clamp-2">
                                {activity.fields.evaluation_notes}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-2 flex-shrink-0">
                            <span className="text-xs text-slate-500">
                              {activity.fields.activity_date
                                ? format(parseISO(activity.fields.activity_date), 'dd.MM.yyyy', { locale: de })
                                : 'Kein Datum'}
                            </span>
                            {activity.fields.priority_level && (
                              <Badge variant={
                                activity.fields.priority_level === 'hoch' || activity.fields.priority_level === 'high'
                                  ? 'destructive'
                                  : 'secondary'
                              }>
                                {activity.fields.priority_level}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2 mt-3 flex-wrap">
                          {activity.fields.interaction_type && (
                            <Badge variant="outline" className="text-xs">
                              {activity.fields.interaction_type}
                            </Badge>
                          )}
                          {activity.fields.innovation_score && (
                            <Badge variant="outline" className="text-xs">
                              Innovation: {activity.fields.innovation_score}/5
                            </Badge>
                          )}
                          {activity.fields.market_fit_assessment && (
                            <Badge variant="outline" className="text-xs">
                              Market Fit: {activity.fields.market_fit_assessment}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer Info */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <TrendingUp className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">Startup Scouting System</h3>
                <p className="text-sm text-blue-700">
                  Erfassen und verwalten Sie alle Startup-Scouting-Aktivitäten zentral.
                  Nutzen Sie den Button oben rechts, um neue Startups zu erfassen und Ihre Pipeline zu erweitern.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
