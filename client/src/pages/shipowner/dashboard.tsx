import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  BarChart3, 
  ArrowLeft,
  Ship,
  Building2,
  Users,
  TrendingUp,
  TrendingDown,
  Euro,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Plus,
  Eye,
  ArrowRight,
  Package
} from "lucide-react";

interface DashboardStats {
  totalShips: number;
  activeAgencies: number;
  monthlyBookings: number;
  monthlyRevenue: number;
  occupancyRate: number;
  pendingRequests: number;
}

interface RecentActivity {
  id: number;
  type: "booking" | "agency" | "ship" | "request";
  title: string;
  description: string;
  timestamp: string;
  status: "success" | "pending" | "warning";
}



const mockActivities: RecentActivity[] = [
  {
    id: 1,
    type: "booking",
    title: "Νέα κράτηση",
    description: "e-Argonaftis → Σκιάθος, 15 επιβάτες",
    timestamp: "Πριν 2 ώρες",
    status: "success"
  },
  {
    id: 2,
    type: "request",
    title: "Αίτηση συνεργασίας",
    description: "Cyclades Travel Agency",
    timestamp: "Πριν 4 ώρες",
    status: "pending"
  },
  {
    id: 3,
    type: "agency",
    title: "Ενεργοποίηση πρακτορείου",
    description: "Blue Sea Tours",
    timestamp: "Πριν 1 ημέρα",
    status: "success"
  },
  {
    id: 4,
    type: "ship",
    title: "Ενημέρωση στοιχείων πλοίου",
    description: "e-Argonaftis - Χωρητικότητα",
    timestamp: "Πριν 2 ημέρες",
    status: "success"
  }
];

export default function ShipownerDashboard() {
  const { toast } = useToast();
  const [shipownerId, setShipownerId] = useState<number | null>(null);

  // Παίρνουμε το shipowner ID από το session ή από admin access
  useEffect(() => {
    // Έλεγχος για πρόσβαση από διαχειριστή
    const adminAccessId = sessionStorage.getItem('adminAccessShipownerId');
    if (adminAccessId) {
      setShipownerId(parseInt(adminAccessId));
      return;
    }

    // Κανονική πρόσβαση πλοιοκτήτη
    const shipownerSession = sessionStorage.getItem('shipowner_session');
    if (shipownerSession) {
      try {
        const sessionData = JSON.parse(shipownerSession);
        if (sessionData.shipownerId) {
          setShipownerId(sessionData.shipownerId);
        }
      } catch (error) {
        console.error('Error parsing shipowner session:', error);
      }
    } else {
      // Fallback: προσπαθούμε να πάρουμε από το URL
      const urlParams = new URLSearchParams(window.location.search);
      const id = urlParams.get('shipowner');
      if (id) {
        setShipownerId(parseInt(id));
      }
    }
  }, []);

  // Φόρτωση στοιχείων πλοιοκτήτη
  const { data: shipowner } = useQuery({
    queryKey: ['/api/shipowners', shipownerId],
    enabled: !!shipownerId
  });

  // Φόρτωση πλοίων
  const { data: ships = [] } = useQuery({
    queryKey: [`/api/ships/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId
  });

  // Φόρτωση πρακτορείων
  const { data: agencies = [] } = useQuery({
    queryKey: [`/api/agencies/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId
  });

  // Φόρτωση κρατήσεων για στατιστικά
  const { data: bookings = [] } = useQuery({
    queryKey: [`/api/bookings/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId
  });

  // Υπολογισμός πραγματικών στατιστικών
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyBookings = Array.isArray(bookings) ? bookings.filter((booking: any) => {
    const bookingDate = new Date(booking.createdAt);
    return bookingDate.getMonth() === currentMonth && bookingDate.getFullYear() === currentYear;
  }) : [];

  const stats: DashboardStats = {
    totalShips: Array.isArray(ships) ? ships.length : 0,
    activeAgencies: Array.isArray(agencies) ? agencies.filter((agency: any) => agency.isActive).length : 0,
    monthlyBookings: monthlyBookings.length,
    monthlyRevenue: monthlyBookings.reduce((total: number, booking: any) => {
      return total + (booking.totalPrice || 0);
    }, 0),
    occupancyRate: 0,
    pendingRequests: 0
  };

  // Debug log για να δούμε τι επιστρέφει
  console.log('Ships data:', ships);
  console.log('Ships length:', Array.isArray(ships) ? ships.length : 'Not an array');

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'booking': return <Calendar className="h-4 w-4" />;
      case 'agency': return <Building2 className="h-4 w-4" />;
      case 'ship': return <Ship className="h-4 w-4" />;
      case 'request': return <Users className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'warning': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleQuickAction = (action: string, route: string) => {
    window.location.href = route;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/dashboard"
        shipownerName={(shipowner as any)?.name || "Πλοιοκτήτης"}
        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">Dashboard Πλοιοκτήτη</h1>
            </div>
            {sessionStorage.getItem('adminAccessShipownerId') && (
              <Button 
                variant="outline" 
                onClick={() => {
                  sessionStorage.removeItem('adminAccessShipownerId');
                  sessionStorage.removeItem('adminAccessShipownerEmail');
                  window.location.href = '/admin';
                }}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Επιστροφή στο Admin Panel
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Καλώς ήρθατε, {(shipowner as any)?.name || "Πλοιοκτήτης"}!
          </h2>
          <p className="text-gray-600">
            Διαχειριστείτε τα πλοία, τα πρακτορεία και τις κρατήσεις σας από ένα μέρος.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Πλοία</CardTitle>
              <Ship className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalShips}</div>
              <p className="text-xs text-muted-foreground">
                Ενεργά πλοία στόλου
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Πρακτορεία</CardTitle>
              <Building2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeAgencies}</div>
              <p className="text-xs text-muted-foreground">
                Ενεργά συνεργαζόμενα
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Μηνιαίες Κρατήσεις</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.monthlyBookings}</div>
              <p className="text-xs text-muted-foreground">
                +12% από τον προηγούμενο μήνα
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Μηνιαία Έσοδα</CardTitle>
              <Euro className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{stats.monthlyRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +8% από τον προηγούμενο μήνα
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Performance Overview */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Επισκόπηση Απόδοσης</CardTitle>
                <CardDescription>
                  Βασικοί δείκτες για τον τρέχοντα μήνα
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Πληρότητα Πλοίων</span>
                    <span className="text-sm text-gray-600">{stats.occupancyRate}%</span>
                  </div>
                  <Progress value={stats.occupancyRate} className="h-2" />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Χρήση Πακέτου</span>
                    <span className="text-sm text-gray-600">2/10 Πρακτορεία</span>
                  </div>
                  <Progress value={20} className="h-2" />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Στόχος Μηνιαίων Εσόδων</span>
                    <span className="text-sm text-gray-600">€31,750 / €35,000</span>
                  </div>
                  <Progress value={91} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Revenue Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-500" />
                  Μηνιαία Έσοδα
                </CardTitle>
                <CardDescription>
                  Τάση εσόδων τελευταίων 6 μηνών
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-32 flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 rounded-lg mb-4">
                  <div className="text-center">
                    <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-1" />
                    <p className="text-xs text-gray-600">Γράφημα εσόδων</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Τρέχων μήνας</span>
                    <span className="font-semibold text-green-600">€4,250</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Προηγούμενος</span>
                    <span className="text-gray-600">€3,890</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Αύξηση</span>
                    <span className="text-green-600 font-semibold">+9.3%</span>
                  </div>
                </div>
              </CardContent>
            </Card>


          </div>

          {/* Recent Activity & Alerts */}
          <div className="space-y-6">
            {/* Alerts */}
            {stats.pendingRequests > 0 && (
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-800">
                    <AlertCircle className="h-5 w-5" />
                    Ειδοποιήσεις
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-orange-700">
                        {stats.pendingRequests} εκκρεμείς αιτήσεις συνεργασίας
                      </span>
                      <Button size="sm" variant="outline">
                        Προβολή
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Bookings Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-500" />
                  Κρατήσεις ανά Δρομολόγιο
                </CardTitle>
                <CardDescription>
                  Δημοφιλέστερα δρομολόγια τον τρέχοντα μήνα
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-32 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg mb-4">
                  <div className="text-center">
                    <BarChart3 className="h-8 w-8 text-blue-500 mx-auto mb-1" />
                    <p className="text-xs text-gray-600">Στατιστικά δρομολογίων</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Πευκί - Σκιάθος</span>
                    <span className="font-semibold text-blue-600">142 κρατήσεις</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Πευκί - Σκόπελος</span>
                    <span className="text-gray-600">98 κρατήσεις</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Πευκί - Αλόννησος</span>
                    <span className="text-gray-600">76 κρατήσεις</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Πρόσφατη Δραστηριότητα</CardTitle>
                <CardDescription>
                  Τελευταίες ενέργειες στο σύστημα
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${getActivityColor(activity.status)}`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          {activity.title}
                        </p>
                        <p className="text-sm text-gray-600">
                          {activity.description}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {activity.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <Button variant="ghost" className="w-full mt-4">
                  Προβολή Όλων
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Subscription Info */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-blue-600" />
                  Πακέτο Συνδρομής
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Τρέχον Πακέτο:</span>
                    <Badge className="bg-green-100 text-green-800">
                      RECOMMENDED
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Μηνιαία Χρέωση:</span>
                    <span className="font-semibold">€900</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Επόμενη Ανανέωση:</span>
                    <span className="text-sm text-gray-600">15 Ιουν 2024</span>
                  </div>
                  <Button variant="outline" size="sm" className="w-full mt-2">
                    Αναβάθμιση Πακέτου
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}