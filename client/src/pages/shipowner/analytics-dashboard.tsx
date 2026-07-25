import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, TrendingUp, TrendingDown, Users, Ship, Euro, Calendar, Download, BarChart3 } from "lucide-react";
import { format, subDays, startOfMonth, endOfMonth } from "date-fns";
import { el } from "date-fns/locale";

interface Analytics {
  totalBookings: number;
  totalRevenue: number;
  averageBookingValue: number;
  popularDestinations: Array<{
    destination: string;
    bookings: number;
    revenue: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    bookings: number;
    revenue: number;
  }>;
  agencyPerformance: Array<{
    agencyName: string;
    bookings: number;
    revenue: number;
    growth: number;
  }>;
  shipUtilization: Array<{
    shipName: string;
    capacity: number;
    averageOccupancy: number;
    totalTrips: number;
  }>;
}

export default function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState("30");
  const [selectedShip, setSelectedShip] = useState("all");

  // Φόρτωση στατιστικών
  const { data: analytics, isLoading } = useQuery<Analytics>({
    queryKey: ["/api/shipowner/analytics", timeRange, selectedShip],
    retry: 2,
  });

  // Φόρτωση σκαφών για το φίλτρο
  const { data: ships } = useQuery({
    queryKey: ["/api/shipowner/ships"],
    retry: 2,
  });

  const getDestinationName = (dest: string) => {
    const destinations: Record<string, string> = {
      skiathos: "Σκιάθος",
      skopelos: "Σκόπελος", 
      alonnisos: "Αλόννησος",
      cruise: "Κρουαζιέρα"
    };
    return destinations[dest] || dest;
  };

  const getGrowthBadge = (growth: number) => {
    if (growth > 0) {
      return (
        <Badge className="bg-green-100 text-green-800">
          <TrendingUp className="h-3 w-3 mr-1" />
          +{growth}%
        </Badge>
      );
    } else if (growth < 0) {
      return (
        <Badge className="bg-red-100 text-red-800">
          <TrendingDown className="h-3 w-3 mr-1" />
          {growth}%
        </Badge>
      );
    }
    return <Badge variant="secondary">0%</Badge>;
  };

  const exportReport = () => {
    // Λειτουργία εξαγωγής αναφοράς
    console.log("Exporting analytics report...");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Αναλυτικά Στοιχεία</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Αναλυτικά Στοιχεία</h1>
          <p className="text-muted-foreground">
            Παρακολουθήστε την απόδοση των σκαφών και πρακτορείων σας
          </p>
        </div>
        
        <div className="flex gap-4">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Τελευταίες 7 ημέρες</SelectItem>
              <SelectItem value="30">Τελευταίες 30 ημέρες</SelectItem>
              <SelectItem value="90">Τελευταίες 3 μήνες</SelectItem>
              <SelectItem value="365">Τελευταίος χρόνος</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedShip} onValueChange={setSelectedShip}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Όλα τα σκάφη</SelectItem>
              {ships?.map((ship: any) => (
                <SelectItem key={ship.id} value={ship.id.toString()}>
                  {ship.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Button variant="outline" onClick={exportReport}>
            <Download className="h-4 w-4 mr-2" />
            Εξαγωγή
          </Button>
        </div>
      </div>

      {/* Κύρια στατιστικά */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Συνολικές Κρατήσεις</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.totalBookings || 0}</div>
            <p className="text-xs text-muted-foreground">
              τελευταίες {timeRange} ημέρες
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Συνολικά Έσοδα</CardTitle>
            <Euro className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{analytics?.totalRevenue || 0}</div>
            <p className="text-xs text-muted-foreground">
              τελευταίες {timeRange} ημέρες
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Μέση Αξία Κράτησης</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">€{analytics?.averageBookingValue || 0}</div>
            <p className="text-xs text-muted-foreground">
              ανά κράτηση
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Μέση Πληρότητα</CardTitle>
            <Ship className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analytics?.shipUtilization ? 
                Math.round(analytics.shipUtilization.reduce((sum, ship) => sum + ship.averageOccupancy, 0) / analytics.shipUtilization.length) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              όλων των σκαφών
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Δημοφιλείς προορισμοί */}
        <Card>
          <CardHeader>
            <CardTitle>Δημοφιλείς Προορισμοί</CardTitle>
            <CardDescription>
              Κατανομή κρατήσεων ανά προορισμό
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics?.popularDestinations?.map((dest, index) => (
                <div key={dest.destination} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      index === 0 ? 'bg-blue-500' : 
                      index === 1 ? 'bg-green-500' : 
                      index === 2 ? 'bg-yellow-500' : 'bg-gray-300'
                    }`} />
                    <span className="font-medium">{getDestinationName(dest.destination)}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{dest.bookings} κρατήσεις</div>
                    <div className="text-sm text-muted-foreground">€{dest.revenue}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Απόδοση πρακτορείων */}
        <Card>
          <CardHeader>
            <CardTitle>Απόδοση Πρακτορείων</CardTitle>
            <CardDescription>
              Top πρακτορεία βάσει εσόδων
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics?.agencyPerformance?.map((agency, index) => (
                <div key={agency.agencyName} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{agency.agencyName}</div>
                    <div className="text-sm text-muted-foreground">
                      {agency.bookings} κρατήσεις
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2">
                    <div>
                      <div className="font-semibold">€{agency.revenue}</div>
                      {getGrowthBadge(agency.growth)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Αξιοποίηση σκαφών */}
      <Card>
        <CardHeader>
          <CardTitle>Αξιοποίηση Σκαφών</CardTitle>
          <CardDescription>
            Στατιστικά χρήσης και πληρότητας για κάθε σκάφος
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics?.shipUtilization?.map((ship) => (
              <div key={ship.shipName} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{ship.shipName}</h3>
                  <Badge variant="outline">{ship.capacity} θέσεις</Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Μέση πληρότητα:</span>
                    <span className="font-medium">{ship.averageOccupancy}%</span>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${ship.averageOccupancy}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between text-sm">
                    <span>Συνολικά ταξίδια:</span>
                    <span className="font-medium">{ship.totalTrips}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Μηνιαίες τάσεις */}
      <Card>
        <CardHeader>
          <CardTitle>Μηνιαίες Τάσεις</CardTitle>
          <CardDescription>
            Εξέλιξη κρατήσεων και εσόδων ανά μήνα
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics?.monthlyTrends?.map((month) => (
              <div key={month.month} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{month.month}</span>
                </div>
                <div className="flex space-x-6 text-sm">
                  <div className="text-center">
                    <div className="font-semibold">{month.bookings}</div>
                    <div className="text-muted-foreground">κρατήσεις</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold">€{month.revenue}</div>
                    <div className="text-muted-foreground">έσοδα</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}