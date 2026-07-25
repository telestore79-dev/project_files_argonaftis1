import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { SEOHead } from "@/components/seo/seo-head";
import { StructuredData, maritimeBookingSystemSchema, organizationSchema } from "@/components/seo/structured-data";
import { 
  Ship, 
  Shield,
  CheckCircle,
  Users,
  Calendar,
  CreditCard,
  BarChart3,
  FileText,
  Settings,
  Lock,
  Globe,
  Smartphone,
  Clock,
  TrendingUp,
  Database,
  Zap
} from "lucide-react";

export default function PlatformShowcase() {
  // Φόρτωση πακέτων συνδρομής από τη βάση
  const { data: subscriptionPlans } = useQuery({
    queryKey: ['/api/subscription-plans'],
    queryFn: async () => {
      const response = await fetch('/api/subscription-plans');
      if (!response.ok) return [];
      return response.json();
    }
  });

  return (
    <>
      <SEOHead 
        title="E-Argonaftis - Σύστημα Κρατήσεων Πλοίων | Πλατφόρμα για Πλοιοκτήτες & Τουριστικά Γραφεία"
        description="Ολοκληρωμένη πλατφόρμα διαχείρισης κρατήσεων πλοίων για πλοιοκτήτες και τουριστικά γραφεία. Αυτοματοποίηση εισιτηρίων, διαχείριση επιβατών, real-time διαθεσιμότητα δρομολογίων."
        keywords="σύστημα κρατήσεων πλοίων, πλατφόρμα πλοιοκτητών, διαχείριση εισιτηρίων, τουριστικά γραφεία, κρατήσεις δρομολογίων, ηλεκτρονικά εισιτήρια, maritime booking system"
        canonicalUrl="https://e-argonaftis.com"
        ogImage="https://e-argonaftis.com/og-image-homepage.jpg"
      />
      <StructuredData data={maritimeBookingSystemSchema} />
      <StructuredData data={organizationSchema} />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-emerald-50 dark:from-slate-900 dark:via-blue-950 dark:to-emerald-950">
      {/* Professional Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-b border-blue-200/50 dark:border-slate-700/50 shadow-lg">
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl shadow-lg">
                <Ship className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  e-Argonaftis
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">Πλατφόρμα Κρατήσεων για Πρακτορεία & Πλοιοκτήτες</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-gradient-to-r from-green-600 to-emerald-600 text-white border-0 px-4 py-2 text-sm font-semibold">
                <Shield className="h-4 w-4 mr-2" />
                Προστατευμένη Πλατφόρμα
              </Badge>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  onClick={() => window.location.href = '/shipowner-registration'}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-4 py-2 rounded-xl font-semibold"
                >
                  Εγγραφή Πλοιοκτήτη
                </Button>
                <Button 
                  onClick={() => window.location.href = '/shipowner-login'}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-4 py-2 rounded-xl font-semibold"
                >
                  Σύνδεση Πλοιοκτήτη
                </Button>
                <Button 
                  onClick={() => window.location.href = '/agency-login'}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-4 py-2 rounded-xl font-semibold"
                >
                  Σύνδεση Πρακτορείου
                </Button>
                <Button 
                  onClick={() => window.location.href = '/admin/login'}
                  variant="outline"
                  className="border-slate-300 text-slate-700 hover:bg-slate-50 px-4 py-2 rounded-xl font-semibold"
                >
                  Admin
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-cyan-600/10 to-emerald-600/10"></div>
          <div className="absolute top-20 left-20 w-32 h-32 bg-blue-300/20 rounded-full blur-3xl"></div>
          <div className="absolute top-32 right-16 w-24 h-24 bg-cyan-300/20 rounded-full blur-2xl"></div>
          <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-emerald-300/20 rounded-full blur-3xl"></div>
        </div>

        <div className="container mx-auto px-8 relative">
          <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-3xl p-12 shadow-2xl border border-white/60 dark:border-slate-700/60">
            <div className="text-center space-y-8">
              <div className="space-y-4">
                <h2 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent">
                  🚢 Ναυτιλιακές Κρατήσεις
                </h2>
                <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
                  Επαγγελματική πλατφόρμα κρατήσεων για συνεργαζόμενα πρακτορεία ταξιδιών και πλοιοκτήτες.
                  Διαχειριστείτε κρατήσεις εισιτηρίων με ασφάλεια και αποδοτικότητα.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-6">
                <div className="flex items-center gap-3 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-6 py-3 rounded-xl">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-semibold">Ασφαλής Πρόσβαση</span>
                </div>
                <div className="flex items-center gap-3 bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 px-6 py-3 rounded-xl">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-semibold">Real-time Διαθεσιμότητα</span>
                </div>
                <div className="flex items-center gap-3 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-6 py-3 rounded-xl">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-semibold">Αυτοματοποιημένες Κρατήσεις</span>
                </div>
              </div>

              <div className="bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800 rounded-2xl p-6">
                <p className="text-lg text-orange-800 dark:text-orange-200 font-semibold">
                  🔒 <strong>Περιορισμένη Πρόσβαση:</strong> Αυτή η πλατφόρμα είναι διαθέσιμη αποκλειστικά για εξουσιοδοτημένα συνεργαζόμενα πρακτορεία ταξιδιών.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Features Section */}
      <div className="container mx-auto px-8 py-16">
        <div className="text-center mb-12">
          <h3 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent mb-6">
            Ιδιαίτερα Χαρακτηριστικά Πλατφόρμας
          </h3>
          <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
            Ανακαλύψτε γιατί το e-Argonaftis είναι η πιο προηγμένη πλατφόρμα για ναυτιλιακές κρατήσεις
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <Card className="border-2 border-blue-200 hover:border-blue-400 transition-all duration-300 hover:shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Ship className="w-8 h-8 text-blue-600" />
              </div>
              <CardTitle className="text-blue-800">Πλήρως Προσαρμόσιμα Δρομολόγια</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-600 mb-4">
                Δημιουργία custom δρομολογίων με προσαρμοσμένους προορισμούς, ωράρια και τιμολόγια
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-blue-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Ελεύθερη επιλογή προορισμών</span>
                </div>
                <div className="flex items-center gap-2 text-blue-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Προσαρμοσμένα ωράρια λειτουργίας</span>
                </div>
                <div className="flex items-center gap-2 text-blue-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Πολλαπλοί τύποι εισιτηρίων</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feature 2 */}
          <Card className="border-2 border-emerald-200 hover:border-emerald-400 transition-all duration-300 hover:shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-8 h-8 text-emerald-600" />
              </div>
              <CardTitle className="text-emerald-800">Ιεραρχικό Σύστημα Διαχείρισης</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-600 mb-4">
                Οργανωμένη δομή: Πλοιοκτήτες → Πρακτορεία → Πωλητές με ελεγχόμενα δικαιώματα
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-emerald-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Ασφαλής πρόσβαση ανά επίπεδο</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Διαχείριση δικαιωμάτων χρηστών</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Πλήρη ιχνηλάτηση ενεργειών</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feature 3 */}
          <Card className="border-2 border-purple-200 hover:border-purple-400 transition-all duration-300 hover:shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-purple-600" />
              </div>
              <CardTitle className="text-purple-800">Real-time Διαθεσιμότητα</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-600 mb-4">
                Άμεση ενημέρωση για διαθέσιμες θέσεις και αυτόματη διαχείριση χωρητικότητας
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-purple-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Ενημέρωση σε πραγματικό χρόνο</span>
                </div>
                <div className="flex items-center gap-2 text-purple-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Αυτόματη διαχείριση θέσεων</span>
                </div>
                <div className="flex items-center gap-2 text-purple-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Πρόληψη υπερκράτησης</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feature 4 */}
          <Card className="border-2 border-cyan-200 hover:border-cyan-400 transition-all duration-300 hover:shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-cyan-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-cyan-600" />
              </div>
              <CardTitle className="text-cyan-800">Προηγμένα Πακέτα Συνδρομών</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-600 mb-4">
                Ευέλικτα πακέτα από Basic έως Enterprise με δυνατότητα custom διαμόρφωσης
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-cyan-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>4 επίπεδα συνδρομής</span>
                </div>
                <div className="flex items-center gap-2 text-cyan-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Custom package builder</span>
                </div>
                <div className="flex items-center gap-2 text-cyan-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Ευέλικτη τιμολόγηση</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feature 5 */}
          <Card className="border-2 border-orange-200 hover:border-orange-400 transition-all duration-300 hover:shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-orange-600" />
              </div>
              <CardTitle className="text-orange-800">Επαγγελματική Εκτύπωση</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-600 mb-4">
                Εισιτήρια και boarding passes με QR codes, PDF export και bulk printing
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-orange-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>QR codes ασφαλείας</span>
                </div>
                <div className="flex items-center gap-2 text-orange-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Μαζική εκτύπωση εισιτηρίων</span>
                </div>
                <div className="flex items-center gap-2 text-orange-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Επαγγελματικό design</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Feature 6 */}
          <Card className="border-2 border-slate-200 hover:border-slate-400 transition-all duration-300 hover:shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-8 h-8 text-slate-600" />
              </div>
              <CardTitle className="text-slate-800">Ολοκληρωμένα Analytics</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-slate-600 mb-4">
                Λεπτομερείς αναφορές και στατιστικά για πωλήσεις, πληρότητα και απόδοση
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Στατιστικά πωλήσεων</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Αναφορές πληρότητας</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <CheckCircle className="h-4 w-4" />
                  <span>Dashboard με KPIs</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Technical Capabilities Section */}
      <div className="bg-slate-50 dark:bg-slate-900 py-16">
        <div className="container mx-auto px-8">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold bg-gradient-to-r from-slate-600 via-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              Τεχνικές Δυνατότητες & Καινοτομίες
            </h3>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Σύγχρονη τεχνολογία για μέγιστη απόδοση και αξιοπιστία
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 hover:shadow-lg transition-all">
              <CardHeader className="text-center pb-3">
                <div className="mx-auto w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-3">
                  <Database className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg text-blue-800">PostgreSQL Database</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600">Αξιόπιστη βάση δεδομένων με πλήρη ACID compliance</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200 hover:shadow-lg transition-all">
              <CardHeader className="text-center pb-3">
                <div className="mx-auto w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center mb-3">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg text-emerald-800">Real-time Updates</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600">Άμεση ενημέρωση δεδομένων σε όλα τα συνδεδεμένα τερματικά</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:shadow-lg transition-all">
              <CardHeader className="text-center pb-3">
                <div className="mx-auto w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-3">
                  <Smartphone className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg text-purple-800">Mobile Responsive</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600">Πλήρης υποστήριξη για κινητές συσκευές και tablets</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200 hover:shadow-lg transition-all">
              <CardHeader className="text-center pb-3">
                <div className="mx-auto w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center mb-3">
                  <Lock className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-lg text-orange-800">Ασφάλεια SSL</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-sm text-slate-600">Κρυπτογράφηση 256-bit για προστασία δεδομένων</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Business Benefits Section */}
      <div className="py-16">
        <div className="container mx-auto px-8">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent mb-6">
              Επιχειρηματικά Οφέλη & ROI
            </h3>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Μετρήσιμα αποτελέσματα που βελτιώνουν την απόδοση της επιχείρησής σας
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-green-800">Αύξηση Πωλήσεων 40%</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">
                    Αυτοματοποίηση διαδικασιών και καλύτερη διαχείριση αποθέματος οδηγεί σε σημαντική αύξηση εσόδων
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Μείωση χρόνου κράτησης κατά 75%</span>
                    </div>
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Εξάλειψη διπλών κρατήσεων</span>
                    </div>
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>24/7 διαθεσιμότητα συστήματος</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                      <Clock className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-blue-800">Εξοικονόμηση Χρόνου 60%</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">
                    Αυτοματοποιημένες διαδικασίες που μειώνουν δραστικά τον χρόνο διαχείρισης κρατήσεων
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-blue-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Αυτόματη εκτύπωση εισιτηρίων</span>
                    </div>
                    <div className="flex items-center gap-2 text-blue-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Bulk operations για μαζικές κρατήσεις</span>
                    </div>
                    <div className="flex items-center gap-2 text-blue-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Ενιαίο dashboard για όλες τις λειτουργίες</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-purple-800">Καλύτερη Εμπειρία Πελατών</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">
                    Υψηλότερη ικανοποίηση πελατών με γρήγορες και αξιόπιστες κρατήσεις
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-purple-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Άμεση επιβεβαίωση κράτησης</span>
                    </div>
                    <div className="flex items-center gap-2 text-purple-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Επαγγελματικά εισιτήρια με QR</span>
                    </div>
                    <div className="flex items-center gap-2 text-purple-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Ψηφιακή αποστολή εισιτηρίων</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 border-orange-200 bg-gradient-to-r from-orange-50 to-red-50">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
                      <BarChart3 className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-orange-800">Αναλυτικά Στοιχεία</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600 mb-4">
                    Λεπτομερείς αναφορές που βοηθούν στη λήψη στρατηγικών αποφάσεων
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-orange-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Στατιστικά πωλήσεων ανά δρομολόγιο</span>
                    </div>
                    <div className="flex items-center gap-2 text-orange-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Αναφορές πληρότητας πλοίων</span>
                    </div>
                    <div className="flex items-center gap-2 text-orange-600">
                      <CheckCircle className="h-4 w-4" />
                      <span>Προβλέψεις εσόδων</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Packages Preview */}
      <div className="bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-950 py-16">
        <div className="container mx-auto px-8">
          <div className="text-center mb-12">
            <h3 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
              Πακέτα Συνδρομής e-Argonaftis
            </h3>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Επιλέξτε το πακέτο που ταιριάζει στις ανάγκες της επιχείρησής σας
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subscriptionPlans && subscriptionPlans.map((plan: any, index: number) => {
              const formatPrice = (price: number) => {
                if (price === 0) return "Δωρεάν";
                return `€${(price / 100).toFixed(0)}`;
              };

              const getFeatures = (plan: any) => {
                try {
                  // Προσπάθεια να διαβάσουμε τα features από το JSON field
                  if (plan.features && typeof plan.features === 'string') {
                    return JSON.parse(plan.features);
                  } else if (plan.features && Array.isArray(plan.features)) {
                    return plan.features;
                  } else if (plan.features && typeof plan.features === 'object') {
                    // Fallback για object format
                    const features = [];
                    
                    if (plan.features.unlimited_ships) {
                      features.push("Απεριόριστα Πλοία");
                    } else if (plan.max_ships) {
                      features.push(`${plan.max_ships} Πλοία`);
                    }

                    if (plan.features.unlimited_routes) {
                      features.push("Απεριόριστα Δρομολόγια");
                    } else if (plan.max_routes) {
                      features.push(`${plan.max_routes} Δρομολόγια`);
                    }
                    
                    if (plan.features.unlimited_agencies) {
                      features.push("Απεριόριστα Πρακτορεία");
                    } else if (plan.max_agencies) {
                      features.push(`${plan.max_agencies} Πρακτορεία`);
                    }

                    if (plan.max_bookings_per_month) {
                      features.push(`${plan.max_bookings_per_month} Κρατήσεις/μήνα`);
                    }

                    if (plan.features.basic_analytics) {
                      features.push("Βασικά Analytics");
                    }
                    if (plan.features.advanced_analytics) {
                      features.push("Προηγμένα Analytics");
                    }
                    
                    return features;
                  } else {
                    return ["Επικοινωνήστε για λεπτομέρειες"];
                  }
                } catch (error) {
                  console.error('Error parsing features:', error);
                  return ["Επικοινωνήστε για λεπτομέρειες"];
                }
              };

              const getCardStyle = (index: number) => {
                const styles = [
                  "border-blue-300 hover:border-blue-500 bg-gradient-to-br from-blue-100 via-cyan-100 to-indigo-100 hover:shadow-blue-200/50",
                  "border-emerald-300 hover:border-emerald-500 bg-gradient-to-br from-emerald-100 via-green-100 to-teal-100 hover:shadow-emerald-200/50",
                  "border-purple-300 hover:border-purple-500 bg-gradient-to-br from-purple-100 via-pink-100 to-fuchsia-100 hover:shadow-purple-200/50",
                  "border-orange-300 hover:border-orange-500 bg-gradient-to-br from-orange-100 via-amber-100 to-yellow-100 hover:shadow-orange-200/50"
                ];
                return styles[index % styles.length];
              };

              const getTitleColor = (index: number) => {
                const colors = ["text-blue-900", "text-emerald-900", "text-purple-900", "text-orange-900"];
                return colors[index % colors.length];
              };

              const getPriceColor = (index: number) => {
                const colors = [
                  "text-transparent bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text",
                  "text-transparent bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text",
                  "text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text",
                  "text-transparent bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text"
                ];
                return colors[index % colors.length];
              };

              const getIconColor = (index: number) => {
                const colors = ["text-blue-700", "text-emerald-700", "text-purple-700", "text-orange-700"];
                return colors[index % colors.length];
              };

              return (
                <Card key={plan.id} className={`border-2 transition-all duration-300 hover:shadow-2xl hover:scale-105 transform hover:-translate-y-2 ${getCardStyle(index)} relative overflow-hidden group`}>
                  {/* Animated background glow */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 blur-xl"></div>
                  
                  <CardHeader className="text-center rounded-t-lg relative z-10">
                    <CardTitle className={`text-xl font-bold ${getTitleColor(index)} transform transition-transform group-hover:scale-110`}>
                      {plan.name}
                    </CardTitle>
                    <div className={`text-4xl font-extrabold ${getPriceColor(index)} transform transition-transform group-hover:scale-105`}>
                      {formatPrice(plan.monthly_price)}
                    </div>
                    {plan.monthly_price > 0 && <p className="text-sm text-slate-600 font-medium">/μήνα</p>}
                    <p className="text-xs text-slate-500 bg-white/70 px-2 py-1 rounded-full inline-block">
                      {plan.commission_percentage}% κομισιόν
                    </p>
                  </CardHeader>
                  <CardContent className="p-6 relative z-10">
                    <p className="text-sm text-slate-700 mb-4 font-medium">{plan.description}</p>
                    <div className="space-y-3 text-sm">
                      {getFeatures(plan).map((feature: string, featureIndex: number) => (
                        <div key={featureIndex} className="flex items-center gap-3 transform transition-transform hover:translate-x-2">
                          <CheckCircle className={`h-5 w-5 ${getIconColor(index)} drop-shadow-sm`} />
                          <span className="font-medium text-slate-700">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                  
                  {/* Decorative corner accent */}
                  <div className="absolute top-0 right-0 w-16 h-16 transform translate-x-8 -translate-y-8 rotate-45 bg-gradient-to-br from-white/20 to-transparent"></div>
                </Card>
              );
            })}
          </div>


        </div>
      </div>

      {/* Professional Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="container mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-600 rounded-xl">
                  <Ship className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="text-xl font-bold">e-Argonaftis</h4>
                  <p className="text-slate-300">Πλατφόρμα Ναυτιλιακών Κρατήσεων</p>
                </div>
              </div>
              <p className="text-slate-300">
                Επαγγελματική πλατφόρμα διαχείρισης κρατήσεων για συνεργαζόμενα πρακτορεία ταξιδιών και πλοιοκτήτες.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-lg font-semibold">🔒 Ασφάλεια</h4>
              <ul className="space-y-2 text-slate-300">
                <li>• Κρυπτογραφημένες συνδέσεις</li>
                <li>• Προστατευμένη πρόσβαση</li>
                <li>• Ελεγχόμενα δικαιώματα</li>
                <li>• Αυθεντικοποίηση χρηστών</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-lg font-semibold">📊 Στατιστικά Πλατφόρμας</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-blue-400">0</div>
                  <div className="text-xs text-slate-400">Ενεργά Δρομολόγια</div>
                </div>
                <div className="bg-slate-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-cyan-400">0</div>
                  <div className="text-xs text-slate-400">Τύποι Εισιτηρίων</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-700 text-center">
            <p className="text-slate-400">
              🚢 <strong>e-Argonaftis</strong> - Για συνεργαζόμενα πρακτορεία ταξιδιών & πλοιοκτήτες
            </p>
          </div>
        </div>
      </footer>
      </div>
    </>
  );
}