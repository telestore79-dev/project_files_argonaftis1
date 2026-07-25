import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Ship, MapPin, Clock, Plus, Calendar, Euro, Edit, Trash2 } from "lucide-react";

interface Route {
  id: number;
  shipId: number;
  shipName: string;
  destination: "skiathos" | "skopelos" | "alonnisos" | "cruise";
  departureTime: string;
  arrivalTime: string;
  duration: string;
  priceRegular: number;
  priceReduced: number;
  priceFree: number;
  isActive: boolean;
  weekDays: string[];
  description: string;
  maxCapacity: number;
  createdAt: string;
}

const DESTINATIONS = {
  skiathos: { name: "Σκιάθος", price: { regular: 25, reduced: 12, free: 0 } },
  skopelos: { name: "Σκόπελος", price: { regular: 30, reduced: 15, free: 0 } },
  alonnisos: { name: "Αλόννησος", price: { regular: 35, reduced: 17, free: 0 } },
  cruise: { name: "Κρουαζιέρα", price: { regular: 45, reduced: 22, free: 0 } }
};

const WEEK_DAYS = [
  { value: "monday", label: "Δευτέρα" },
  { value: "tuesday", label: "Τρίτη" },
  { value: "wednesday", label: "Τετάρτη" },
  { value: "thursday", label: "Πέμπτη" },
  { value: "friday", label: "Παρασκευή" },
  { value: "saturday", label: "Σάββατο" },
  { value: "sunday", label: "Κυριακή" }
];

export default function RouteManagement() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [newRoute, setNewRoute] = useState({
    shipId: "",
    destination: "",
    departureTime: "",
    arrivalTime: "",
    weekDays: [] as string[],
    description: "",
    isActive: true
  });

  // Φόρτωση διαδρομών
  const { data: routes, isLoading } = useQuery<Route[]>({
    queryKey: ["/api/shipowner/routes"],
    retry: 2,
  });

  // Φόρτωση σκαφών
  const { data: ships } = useQuery({
    queryKey: ["/api/shipowner/ships"],
    retry: 2,
  });

  // Προσθήκη νέας διαδρομής
  const addRouteMutation = useMutation({
    mutationFn: async (routeData: typeof newRoute) => {
      const destination = routeData.destination as keyof typeof DESTINATIONS;
      const destInfo = DESTINATIONS[destination];
      
      const response = await apiRequest("POST", "/api/shipowner/routes", {
        ...routeData,
        priceRegular: destInfo.price.regular,
        priceReduced: destInfo.price.reduced,
        priceFree: destInfo.price.free,
        shipId: parseInt(routeData.shipId)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipowner/routes"] });
      setIsAddDialogOpen(false);
      resetForm();
      toast({
        title: "Διαδρομή προστέθηκε!",
        description: "Η νέα διαδρομή δημιουργήθηκε επιτυχώς.",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η προσθήκη της διαδρομής.",
      });
    },
  });

  // Ενημέρωση διαδρομής
  const updateRouteMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<Route> }) => {
      const response = await apiRequest("PUT", `/api/shipowner/routes/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipowner/routes"] });
      setEditingRoute(null);
      toast({
        title: "Διαδρομή ενημερώθηκε!",
        description: "Οι αλλαγές αποθηκεύτηκαν επιτυχώς.",
      });
    },
  });

  // Διαγραφή διαδρομής
  const deleteRouteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest("DELETE", `/api/shipowner/routes/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipowner/routes"] });
      toast({
        title: "Διαδρομή διαγράφηκε!",
        description: "Η διαδρομή αφαιρέθηκε επιτυχώς.",
      });
    },
  });

  const resetForm = () => {
    setNewRoute({
      shipId: "",
      destination: "",
      departureTime: "",
      arrivalTime: "",
      weekDays: [],
      description: "",
      isActive: true
    });
  };

  const handleAddRoute = (e: React.FormEvent) => {
    e.preventDefault();
    addRouteMutation.mutate(newRoute);
  };

  const handleWeekDayToggle = (day: string) => {
    setNewRoute(prev => ({
      ...prev,
      weekDays: prev.weekDays.includes(day)
        ? prev.weekDays.filter(d => d !== day)
        : [...prev.weekDays, day]
    }));
  };

  const getDestinationName = (dest: string) => {
    return DESTINATIONS[dest as keyof typeof DESTINATIONS]?.name || dest;
  };

  const formatWeekDays = (days: string[]) => {
    return days.map(day => WEEK_DAYS.find(d => d.value === day)?.label).join(", ");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Διαχείριση Διαδρομών</h1>
        </div>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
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
          <h1 className="text-2xl font-bold">Διαχείριση Διαδρομών</h1>
          <p className="text-muted-foreground">
            Ορίστε τις διαδρομές και τα χρονοδιαγράμματα των σκαφών σας
          </p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Νέα Διαδρομή
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Προσθήκη Νέας Διαδρομής</DialogTitle>
              <DialogDescription>
                Δημιουργήστε μια νέα διαδρομή με χρονοδιάγραμμα
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleAddRoute} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Σκάφος *</label>
                  <Select value={newRoute.shipId} onValueChange={(value) => setNewRoute({...newRoute, shipId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Επιλέξτε σκάφος" />
                    </SelectTrigger>
                    <SelectContent>
                      {ships?.map((ship: any) => (
                        <SelectItem key={ship.id} value={ship.id.toString()}>
                          {ship.name} ({ship.capacity} θέσεις)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Προορισμός *</label>
                  <Select value={newRoute.destination} onValueChange={(value) => setNewRoute({...newRoute, destination: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Επιλέξτε προορισμό" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(DESTINATIONS).map(([key, dest]) => (
                        <SelectItem key={key} value={key}>
                          {dest.name} (€{dest.price.regular})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ώρα Αναχώρησης *</label>
                  <Input
                    type="time"
                    value={newRoute.departureTime}
                    onChange={(e) => setNewRoute({...newRoute, departureTime: e.target.value})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Ώρα Άφιξης *</label>
                  <Input
                    type="time"
                    value={newRoute.arrivalTime}
                    onChange={(e) => setNewRoute({...newRoute, arrivalTime: e.target.value})}
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Ημέρες Λειτουργίας</label>
                <div className="grid grid-cols-7 gap-2">
                  {WEEK_DAYS.map((day) => (
                    <Button
                      key={day.value}
                      type="button"
                      variant={newRoute.weekDays.includes(day.value) ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleWeekDayToggle(day.value)}
                      className="text-xs"
                    >
                      {day.label.slice(0, 3)}
                    </Button>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Περιγραφή</label>
                <Input
                  value={newRoute.description}
                  onChange={(e) => setNewRoute({...newRoute, description: e.target.value})}
                  placeholder="π.χ. Μονοήμερη εκδρομή με επιστροφή"
                />
              </div>
              
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                  className="w-full"
                >
                  Ακύρωση
                </Button>
                <Button
                  type="submit"
                  disabled={addRouteMutation.isPending || !newRoute.shipId || !newRoute.destination}
                  className="w-full"
                >
                  {addRouteMutation.isPending ? "Προσθήκη..." : "Προσθήκη Διαδρομής"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Στατιστικά */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Συνολικές Διαδρομές</p>
                <p className="text-2xl font-bold">{routes?.length || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Ship className="h-4 w-4 text-green-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Ενεργές</p>
                <p className="text-2xl font-bold text-green-600">
                  {routes?.filter(r => r.isActive).length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-blue-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Καθημερινά Δρομολόγια</p>
                <p className="text-2xl font-bold text-blue-600">
                  {routes?.filter(r => r.weekDays && r.weekDays.length >= 5).length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Euro className="h-4 w-4 text-purple-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Μέση Τιμή</p>
                <p className="text-2xl font-bold text-purple-600">
                  €{routes?.length ? Math.round(routes.reduce((sum, r) => sum + r.priceRegular, 0) / routes.length) : 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Λίστα διαδρομών */}
      <div className="grid gap-4">
        {routes?.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Δεν υπάρχουν διαδρομές</h3>
              <p className="text-muted-foreground mb-4">
                Δημιουργήστε την πρώτη διαδρομή για να ξεκινήσετε
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Προσθήκη Διαδρομής
              </Button>
            </CardContent>
          </Card>
        ) : (
          routes?.map((route) => (
            <Card key={route.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Ship className="h-5 w-5" />
                      {route.shipName} → {getDestinationName(route.destination)}
                      <Badge variant={route.isActive ? "default" : "secondary"}>
                        {route.isActive ? "Ενεργή" : "Ανενεργή"}
                      </Badge>
                    </CardTitle>
                    <CardDescription>
                      {route.description || "Χωρίς περιγραφή"}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingRoute(route)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteRouteMutation.mutate(route.id)}
                      disabled={deleteRouteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="flex items-center text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground mr-2" />
                    {route.departureTime} - {route.arrivalTime}
                  </div>
                  <div className="flex items-center text-sm">
                    <Euro className="h-4 w-4 text-muted-foreground mr-2" />
                    €{route.priceRegular} / €{route.priceReduced} / €{route.priceFree}
                  </div>
                  <div className="flex items-center text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground mr-2" />
                    {route.weekDays ? formatWeekDays(route.weekDays) : "Καθημερινά"}
                  </div>
                  <div className="flex items-center text-sm">
                    <Ship className="h-4 w-4 text-muted-foreground mr-2" />
                    Έως {route.maxCapacity || 255} επιβάτες
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}