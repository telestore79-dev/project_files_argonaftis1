import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Calendar,
  Ship,
  Users,
  Settings,
  Clock,
  PieChart as PieChartIcon,
  BarChart as BarChartIcon
} from "lucide-react";
import { formatDateForDisplay } from "@/lib/utils/dates";

// Τύποι δεδομένων
type Booking = {
  id: number;
  bookingNumber: string;
  agencyId: number;
  agencyName?: string;
  userId: string;
  userName?: string;
  destination: string;
  date: string;
  status: "confirmed" | "pending" | "cancelled";
  passengerCount: number;
  createdAt: string;
};

type Agency = {
  id: number;
  name: string;
  email: string;
  createdAt: string;
  totalBookings: number;
};

type AgencyUser = {
  id: string;
  agencyId: number;
  name: string;
  email: string;
  role: "admin" | "user";
  status: "active" | "inactive";
  lastLogin: string | null;
};

type DestinationStats = {
  name: string;
  bookings: number;
  passengers: number;
  revenue: number;
  color: string;
};

type DailyStats = {
  date: string;
  bookings: number;
  passengers: number;
  revenue: number;
};

// Χρώματα για τα γραφήματα
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
const DESTINATIONS = {
  'skiathos': 'Σκιάθος',
  'skopelos': 'Σκόπελος',
  'alonnisos': 'Αλόννησος',
  'cruise': 'Κρουαζιέρα'
};

const DESTINATION_PRICES = {
  'skiathos': 25,
  'skopelos': 30,
  'alonnisos': 35,
  'cruise': 40
};

export default function OwnerDashboard() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("overview");
  
  // Φόρτωση όλων των κρατήσεων (χρήση των διαδρομών δοκιμής για ανάπτυξη)
  const { data: bookings = [], isLoading: isLoadingBookings } = useQuery({
    queryKey: ["/api/owner/bookings-dev"],
    retry: false
  });
  
  // Φόρτωση όλων των πρακτορείων (χρήση των διαδρομών δοκιμής για ανάπτυξη)
  const { data: agencies = [], isLoading: isLoadingAgencies } = useQuery({
    queryKey: ["/api/owner/agencies-dev"],
    retry: false
  });
  
  // Φόρτωση όλων των χρηστών (χρήση των διαδρομών δοκιμής για ανάπτυξη)
  const { data: users = [], isLoading: isLoadingUsers } = useQuery({
    queryKey: ["/api/owner/users-dev"],
    retry: false
  });
  
  // Δημιουργία στατιστικών δεδομένων για τα γραφήματα
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalPassengers: 0,
    totalRevenue: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    pendingBookings: 0,
    destinationStats: [] as DestinationStats[],
    dailyStats: [] as DailyStats[]
  });
  
  // Υπολογισμός στατιστικών όταν φορτωθούν τα δεδομένα
  useEffect(() => {
    const bookingsArray = Array.isArray(bookings) ? bookings : [];
    
    if (bookingsArray.length > 0) {
      // Αρχικοποίηση μετρητών
      let totalBookings = bookingsArray.length;
      let totalPassengers = 0;
      let totalRevenue = 0;
      let confirmedBookings = 0;
      let cancelledBookings = 0;
      let pendingBookings = 0;
      
      // Στατιστικά ανά προορισμό
      const destStats: Record<string, {bookings: number, passengers: number, revenue: number}> = {
        'skiathos': {bookings: 0, passengers: 0, revenue: 0},
        'skopelos': {bookings: 0, passengers: 0, revenue: 0},
        'alonnisos': {bookings: 0, passengers: 0, revenue: 0},
        'cruise': {bookings: 0, passengers: 0, revenue: 0}
      };
      
      // Στατιστικά ανά ημέρα (τελευταίες 15 ημέρες)
      const dailyMap = new Map<string, {bookings: number, passengers: number, revenue: number}>();
      
      // Υπολογισμός ημερομηνιών για τις τελευταίες 15 ημέρες
      const today = new Date();
      for (let i = 14; i >= 0; i--) {
        const date = new Date();
        date.setDate(today.getDate() - i);
        const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD
        dailyMap.set(dateString, {bookings: 0, passengers: 0, revenue: 0});
      }
      
      // Επεξεργασία κάθε κράτησης
      bookingsArray.forEach((booking: Booking) => {
        const passengerCount = booking.passengerCount || 0;
        totalPassengers += passengerCount;
        
        // Υπολογισμός εσόδων (απλοποιημένα - μέση τιμή εισιτηρίου ανά προορισμό)
        const avgPrice = DESTINATION_PRICES[booking.destination as keyof typeof DESTINATION_PRICES] || 0;
        const bookingRevenue = avgPrice * passengerCount;
        totalRevenue += bookingRevenue;
        
        // Μέτρηση ανά κατάσταση
        if (booking.status === 'confirmed') confirmedBookings++;
        else if (booking.status === 'cancelled') cancelledBookings++;
        else if (booking.status === 'pending') pendingBookings++;
        
        // Στατιστικά ανά προορισμό
        if (destStats[booking.destination]) {
          destStats[booking.destination].bookings++;
          destStats[booking.destination].passengers += passengerCount;
          destStats[booking.destination].revenue += bookingRevenue;
        }
        
        // Στατιστικά ανά ημέρα
        const bookingDate = booking.date.split('T')[0];
        if (dailyMap.has(bookingDate)) {
          const dailyData = dailyMap.get(bookingDate)!;
          dailyData.bookings++;
          dailyData.passengers += passengerCount;
          dailyData.revenue += bookingRevenue;
          dailyMap.set(bookingDate, dailyData);
        }
      });
      
      // Μετατροπή των στατιστικών προορισμού σε πίνακα για το γράφημα
      const destinationStats = Object.keys(destStats).map((dest, index) => ({
        name: DESTINATIONS[dest as keyof typeof DESTINATIONS] || dest,
        bookings: destStats[dest].bookings,
        passengers: destStats[dest].passengers,
        revenue: destStats[dest].revenue,
        color: COLORS[index % COLORS.length]
      }));
      
      // Μετατροπή των ημερήσιων στατιστικών σε πίνακα για το γράφημα
      const dailyStats = Array.from(dailyMap.entries()).map(([date, data]) => ({
        date,
        bookings: data.bookings,
        passengers: data.passengers,
        revenue: data.revenue
      }));
      
      // Ενημέρωση των στατιστικών
      setStats({
        totalBookings,
        totalPassengers,
        totalRevenue,
        confirmedBookings,
        cancelledBookings,
        pendingBookings,
        destinationStats,
        dailyStats
      });
    }
  }, [bookings]);
  
  // Φόρτωση σε εξέλιξη
  if (isLoadingBookings || isLoadingAgencies || isLoadingUsers) {
    return (
      <div className="flex items-center justify-center h-[80vh]">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-4">Φόρτωση δεδομένων...</h2>
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Πίνακας Ελέγχου Πλοιοκτήτη</h1>
        <Button variant="outline">
          <Settings className="h-4 w-4 mr-2" />
          Ρυθμίσεις
        </Button>
      </div>
      
      <Tabs defaultValue="overview" value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid grid-cols-5 w-full max-w-3xl">
          <TabsTrigger value="overview" className="flex items-center">
            <PieChartIcon className="h-4 w-4 mr-2" />
            Επισκόπηση
          </TabsTrigger>
          <TabsTrigger value="bookings" className="flex items-center">
            <Calendar className="h-4 w-4 mr-2" />
            Κρατήσεις
          </TabsTrigger>
          <TabsTrigger value="agencies" className="flex items-center">
            <Ship className="h-4 w-4 mr-2" />
            Πρακτορεία
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center">
            <Users className="h-4 w-4 mr-2" />
            Χρήστες
          </TabsTrigger>
          <TabsTrigger value="statistics" className="flex items-center">
            <BarChartIcon className="h-4 w-4 mr-2" />
            Στατιστικά
          </TabsTrigger>
        </TabsList>
        
        {/* Επισκόπηση */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Συνολικές Κρατήσεις</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalBookings}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  <Badge variant="outline" className="mr-1">{stats.confirmedBookings} επιβεβαιωμένες</Badge>
                  <Badge variant="outline" className="mr-1">{stats.pendingBookings} σε αναμονή</Badge>
                  <Badge variant="outline">{stats.cancelledBookings} ακυρωμένες</Badge>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Συνολικοί Επιβάτες</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalPassengers}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Μέσος όρος {(stats.totalBookings > 0 ? (stats.totalPassengers / stats.totalBookings).toFixed(1) : 0)} επιβάτες ανά κράτηση
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Συνολικά Έσοδα</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalRevenue.toFixed(2)}€</div>
                <div className="text-xs text-muted-foreground mt-1">
                  Μέσο έσοδο {(stats.totalBookings > 0 ? (stats.totalRevenue / stats.totalBookings).toFixed(2) : 0)}€ ανά κράτηση
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Κρατήσεις ανά Προορισμό</CardTitle>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.destinationStats}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="bookings"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {stats.destinationStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip formatter={(value) => [`${value} κρατήσεις`, '']} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Πρόσφατη Δραστηριότητα</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Array.isArray(bookings) && bookings.slice(0, 5).map((booking: Booking) => (
                    <div key={booking.id} className="flex items-center justify-between pb-3 border-b">
                      <div>
                        <p className="font-medium">{booking.bookingNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {DESTINATIONS[booking.destination as keyof typeof DESTINATIONS]} - {formatDateForDisplay(new Date(booking.date))}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge 
                          className="mb-1"
                          variant={
                            booking.status === 'confirmed' ? 'default' : 
                            booking.status === 'pending' ? 'outline' : 'destructive'
                          }
                        >
                          {booking.status === 'confirmed' ? 'Επιβεβαιωμένη' : 
                           booking.status === 'pending' ? 'Σε αναμονή' : 'Ακυρωμένη'}
                        </Badge>
                        <p className="text-sm text-muted-foreground flex items-center justify-end">
                          <Clock className="h-3 w-3 mr-1" />
                          {new Date(booking.createdAt).toLocaleString('el-GR', {
                            day: 'numeric', 
                            month: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {(!Array.isArray(bookings) || bookings.length === 0) && (
                    <p className="text-center text-muted-foreground py-4">
                      Δεν υπάρχουν πρόσφατες κρατήσεις
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Κρατήσεις */}
        <TabsContent value="bookings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Όλες οι Κρατήσεις</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Αριθμός</TableHead>
                    <TableHead>Πρακτορείο</TableHead>
                    <TableHead>Προορισμός</TableHead>
                    <TableHead>Ημερομηνία</TableHead>
                    <TableHead>Επιβάτες</TableHead>
                    <TableHead>Κατάσταση</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.isArray(bookings) && bookings.map((booking: Booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>{booking.bookingNumber}</TableCell>
                      <TableCell>{booking.agencyName || `Πρακτορείο #${booking.agencyId}`}</TableCell>
                      <TableCell>{DESTINATIONS[booking.destination as keyof typeof DESTINATIONS]}</TableCell>
                      <TableCell>{formatDateForDisplay(new Date(booking.date))}</TableCell>
                      <TableCell>{booking.passengerCount}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={
                            booking.status === 'confirmed' ? 'default' : 
                            booking.status === 'pending' ? 'outline' : 'destructive'
                          }
                        >
                          {booking.status === 'confirmed' ? 'Επιβεβαιωμένη' : 
                           booking.status === 'pending' ? 'Σε αναμονή' : 'Ακυρωμένη'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  
                  {(!Array.isArray(bookings) || bookings.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">
                        Δεν βρέθηκαν κρατήσεις
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Πρακτορεία */}
        <TabsContent value="agencies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Όλα τα Πρακτορεία</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Όνομα</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Κρατήσεις</TableHead>
                    <TableHead>Ημ/νία Εγγραφής</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.isArray(agencies) && agencies.map((agency: Agency) => (
                    <TableRow key={agency.id}>
                      <TableCell>{agency.id}</TableCell>
                      <TableCell>{agency.name}</TableCell>
                      <TableCell>{agency.email}</TableCell>
                      <TableCell>{agency.totalBookings}</TableCell>
                      <TableCell>{formatDateForDisplay(new Date(agency.createdAt))}</TableCell>
                    </TableRow>
                  ))}
                  
                  {(!Array.isArray(agencies) || agencies.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        Δεν βρέθηκαν πρακτορεία
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Χρήστες */}
        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Όλοι οι Χρήστες</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Όνομα</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Πρακτορείο</TableHead>
                    <TableHead>Ρόλος</TableHead>
                    <TableHead>Κατάσταση</TableHead>
                    <TableHead>Τελευταία Σύνδεση</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.isArray(users) && users.map((user: AgencyUser) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        {Array.isArray(agencies) && agencies.find((a: Agency) => a.id === user.agencyId)?.name || `Πρακτορείο #${user.agencyId}`}
                      </TableCell>
                      <TableCell>{user.role === 'admin' ? 'Διαχειριστής' : 'Χρήστης'}</TableCell>
                      <TableCell>
                        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
                          {user.status === 'active' ? 'Ενεργός' : 'Ανενεργός'}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.lastLogin ? new Date(user.lastLogin).toLocaleString('el-GR') : 'Ποτέ'}</TableCell>
                    </TableRow>
                  ))}
                  
                  {(!Array.isArray(users) || users.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center">
                        Δεν βρέθηκαν χρήστες
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        {/* Στατιστικά */}
        <TabsContent value="statistics" className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Κρατήσεις ανά Ημέρα (Τελευταίες 15 ημέρες)</CardTitle>
              </CardHeader>
              <CardContent className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.dailyStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="bookings" name="Κρατήσεις" fill="#0088FE" />
                    <Bar dataKey="passengers" name="Επιβάτες" fill="#00C49F" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Έσοδα ανά Προορισμό</CardTitle>
              </CardHeader>
              <CardContent className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.destinationStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`${value}€`, 'Έσοδα']} />
                    <Legend />
                    <Bar dataKey="revenue" name="Έσοδα (€)" fill="#FFBB28" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}