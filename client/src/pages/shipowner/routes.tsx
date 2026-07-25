import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Plus, 
  Edit, 
  Trash2, 
  MapPin, 
  Clock, 
  Calendar,
  Ship,
  ArrowLeft
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";

interface Route {
  id: number;
  name: string;
  description: string;
  departureTime: string;
  arrivalTime: string;
  shipId: number;
  isActive: boolean;
}

export default function Routes() {
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [routeForm, setRouteForm] = useState({
    name: "",
    description: "",
    departure: "",
    destination: "",
    intermediateStop1: "",
    intermediateStop2: "",
    intermediateStop3: "",
    departureTime: "",
    intermediateStop1Time: "",
    intermediateStop2Time: "",
    intermediateStop3Time: "",
    arrivalTime: "",
    shipId: "",
    operatingDays: [] as string[],
    dailyTicketCapacity: "",
    capacitySchedule: {} as Record<string, number>, // Χωρητικότητα ανά ημερομηνία για 30 ημέρες
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current shipowner ID from localStorage
  const shipownerId = localStorage.getItem('shipownerId') || '17';

  // Fetch routes from memory storage
  const { data: routes = [], error: routesError } = useQuery({
    queryKey: [`/api/routes/by-shipowner/${shipownerId}`],
    queryFn: async () => {
      const response = await fetch(`/api/routes/by-shipowner/${shipownerId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch routes');
      }
      const data = await response.json();
      console.log('Routes fetched:', data);
      return data;
    },
  });

  // Fetch ships for the dropdown from memory storage
  const { data: ships = [] } = useQuery({
    queryKey: [`/api/ships/by-shipowner/${shipownerId}`],
    queryFn: async () => {
      const response = await fetch(`/api/ships/by-shipowner/${shipownerId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch ships');
      }
      const data = await response.json();
      console.log('Ships fetched:', data);
      return data;
    },
  });

  const createRouteMutation = useMutation({
    mutationFn: async (routeData: any) => {
      const response = await fetch("/api/create-route", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(routeData),
      });
      
      if (!response.ok) {
        throw new Error("Failed to create route");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Το δρομολόγιο δημιουργήθηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/routes/by-shipowner/${shipownerId}`] });
      resetRouteForm();
      setIsRouteModalOpen(false);
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά τη δημιουργία του δρομολογίου",
        variant: "destructive",
      });
    }
  });

  const updateRouteMutation = useMutation({
    mutationFn: async ({ routeId, routeData }: { routeId: number; routeData: any }) => {
      const response = await fetch(`/api/routes/${routeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(routeData),
      });
      
      if (!response.ok) {
        throw new Error("Failed to update route");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Το δρομολόγιο ενημερώθηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/routes/by-shipowner/${shipownerId}`] });
      resetRouteForm();
      setIsRouteModalOpen(false);
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά την ενημέρωση του δρομολογίου",
        variant: "destructive",
      });
    }
  });

  const deleteRouteMutation = useMutation({
    mutationFn: async (routeId: number) => {
      return await apiRequest(`/api/routes/${routeId}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Το δρομολόγιο διαγράφηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/routes/by-shipowner/${shipownerId}`] });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά τη διαγραφή του δρομολογίου",
        variant: "destructive",
      });
    }
  });

  const toggleRouteStatusMutation = useMutation({
    mutationFn: async ({ routeId, isActive }: { routeId: number; isActive: boolean }) => {
      const response = await apiRequest(`/api/routes/${routeId}`, "PATCH", { isActive });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      // Δεν χρειάζεται response.json() αφού το API απλά ενημερώνει
      return { success: true };
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Επιτυχία",
        description: variables.isActive ? "Το δρομολόγιο ενεργοποιήθηκε" : "Το δρομολόγιο απενεργοποιήθηκε",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/routes/by-shipowner/${shipownerId}`] });
    },
    onError: (error) => {
      console.error("Toggle route status error:", error);
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά την αλλαγή κατάστασης του δρομολογίου",
        variant: "destructive",
      });
    }
  });

  const resetRouteForm = () => {
    setRouteForm({
      name: "",
      description: "",
      departure: "",
      destination: "",
      intermediateStop1: "",
      intermediateStop2: "",
      intermediateStop3: "",
      departureTime: "",
      intermediateStop1Time: "",
      intermediateStop2Time: "",
      intermediateStop3Time: "",
      arrivalTime: "",
      shipId: "",
      operatingDays: [],
      dailyTicketCapacity: "",
      capacitySchedule: {},
    });
    setSelectedRoute(null);
  };

  const handleCreateRoute = () => {
    // Απλοποιημένη validation - ελέγχω μόνο τα βασικά
    if (!routeForm.name || !routeForm.shipId || !routeForm.departureTime || !routeForm.operatingDays || routeForm.operatingDays.length === 0) {
      console.log("Validation failed:", {
        name: routeForm.name,
        shipId: routeForm.shipId,
        departureTime: routeForm.departureTime,
        operatingDays: routeForm.operatingDays
      });
      toast({
        title: "Σφάλμα",
        description: "Παρακαλώ συμπληρώστε: Όνομα, Πλοίο, Ώρα Αναχώρησης και Ημέρες Λειτουργίας",
        variant: "destructive",
      });
      return;
    }

    // Δημιουργία πίνακα στάσεων και ωραρίων
    const routeStops = [routeForm.departure];
    const routeTimes = [routeForm.departureTime];
    
    if (routeForm.intermediateStop1) {
      routeStops.push(routeForm.intermediateStop1);
      routeTimes.push(routeForm.intermediateStop1Time || "");
    }
    if (routeForm.intermediateStop2) {
      routeStops.push(routeForm.intermediateStop2);
      routeTimes.push(routeForm.intermediateStop2Time || "");
    }
    if (routeForm.intermediateStop3) {
      routeStops.push(routeForm.intermediateStop3);
      routeTimes.push(routeForm.intermediateStop3Time || "");
    }
    
    routeStops.push(routeForm.destination);
    routeTimes.push(routeForm.arrivalTime);

    // Προετοιμασία δεδομένων για αποστολή
    const routeData = {
      name: routeForm.name,
      description: routeForm.description || `Μονοήμερη εκδρομή ${routeForm.departure} - ${routeForm.destination} με επιστροφή`,
      shipId: parseInt(routeForm.shipId),
      origin: routeForm.departure,
      destination: routeForm.destination,
      departureTime: routeForm.departureTime,
      arrivalTime: routeForm.arrivalTime,
      routeStops: JSON.stringify(routeStops),
      routeTimes: JSON.stringify(routeTimes),
      operatingDays: JSON.stringify(routeForm.operatingDays),
      dailyCapacity: parseInt(routeForm.dailyTicketCapacity) || 50,
      isActive: true
    };

    if (selectedRoute) {
      // Ενημέρωση υπάρχοντος δρομολογίου
      console.log("📋 Updating existing route with ID:", selectedRoute.id);
      updateRouteMutation.mutate({ routeId: selectedRoute.id, routeData });
    } else {
      // Δημιουργία νέου δρομολογίου
      console.log("📋 Creating new route:", routeData);
      createRouteMutation.mutate(routeData);
    }
  };

  const handleDeleteRoute = (routeId: number) => {
    if (window.confirm("Είστε σίγουροι ότι θέλετε να διαγράψετε αυτό το δρομολόγιο;")) {
      deleteRouteMutation.mutate(routeId);
    }
  };

  const handleToggleRouteStatus = (routeId: number, isActive: boolean) => {
    toggleRouteStatusMutation.mutate({ routeId, isActive });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/routes"

        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Διαχείριση Δρομολογίων</h1>
            <p className="text-gray-600">Δημιουργήστε και διαχειριστείτε τα δρομολόγια των πλοίων σας</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Routes Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Δρομολόγια</h2>
              <p className="text-gray-600">
                Συνολικά {routes.length} δρομολόγια
              </p>
            </div>
            <Dialog open={isRouteModalOpen} onOpenChange={setIsRouteModalOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetRouteForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Νέο Δρομολόγιο
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Δημιουργία Νέου Δρομολογίου</DialogTitle>
                  <DialogDescription>
                    Προσθέστε τα στοιχεία του νέου δρομολογίου
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 max-h-[70vh] overflow-y-auto">
                  {/* Βασικές Πληροφορίες */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Βασικές Πληροφορίες</h3>
                    
                    <div className="space-y-2">
                      <Label htmlFor="routeName">Όνομα Δρομολογίου *</Label>
                      <Input
                        id="routeName"
                        value={routeForm.name}
                        onChange={(e) => setRouteForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="π.χ. Πευκί - Σκιάθος με επιστροφή"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ship">Πλοίο *</Label>
                      <Select
                        value={routeForm.shipId}
                        onValueChange={(value) => setRouteForm(prev => ({ ...prev, shipId: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Επιλέξτε πλοίο" />
                        </SelectTrigger>
                        <SelectContent>
                          {ships.map((ship: any) => (
                            <SelectItem key={ship.id} value={ship.id.toString()}>
                              {ship.name} (Χωρητικότητα: {ship.capacity})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Στάσεις και Ώρες */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Στάσεις και Ώρες</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="departure">Αφετηρία *</Label>
                        <Input
                          id="departure"
                          value={routeForm.departure}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, departure: e.target.value }))}
                          placeholder="π.χ. Πευκί"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="departureTime">Ώρα Αναχώρησης *</Label>
                        <Input
                          id="departureTime"
                          type="time"
                          value={routeForm.departureTime}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, departureTime: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="intermediateStop1">Ενδιάμεση Στάση 1</Label>
                        <Input
                          id="intermediateStop1"
                          value={routeForm.intermediateStop1}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, intermediateStop1: e.target.value }))}
                          placeholder="Προαιρετικό"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="intermediateStop1Time">Ώρα Στάσης 1</Label>
                        <Input
                          id="intermediateStop1Time"
                          type="time"
                          value={routeForm.intermediateStop1Time}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, intermediateStop1Time: e.target.value }))}
                          disabled={!routeForm.intermediateStop1}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="intermediateStop2">Ενδιάμεση Στάση 2</Label>
                        <Input
                          id="intermediateStop2"
                          value={routeForm.intermediateStop2}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, intermediateStop2: e.target.value }))}
                          placeholder="Προαιρετικό"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="intermediateStop2Time">Ώρα Στάσης 2</Label>
                        <Input
                          id="intermediateStop2Time"
                          type="time"
                          value={routeForm.intermediateStop2Time}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, intermediateStop2Time: e.target.value }))}
                          disabled={!routeForm.intermediateStop2}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="intermediateStop3">Ενδιάμεση Στάση 3</Label>
                        <Input
                          id="intermediateStop3"
                          value={routeForm.intermediateStop3}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, intermediateStop3: e.target.value }))}
                          placeholder="Προαιρετικό"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="intermediateStop3Time">Ώρα Στάσης 3</Label>
                        <Input
                          id="intermediateStop3Time"
                          type="time"
                          value={routeForm.intermediateStop3Time}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, intermediateStop3Time: e.target.value }))}
                          disabled={!routeForm.intermediateStop3}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="destination">Τελικός Προορισμός *</Label>
                        <Input
                          id="destination"
                          value={routeForm.destination}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, destination: e.target.value }))}
                          placeholder="π.χ. Σκιάθος"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="arrivalTime">Ώρα Άφιξης *</Label>
                        <Input
                          id="arrivalTime"
                          type="time"
                          value={routeForm.arrivalTime}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, arrivalTime: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ημέρες Λειτουργίας */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Ημέρες Εβδομάδας *</h3>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'monday', label: 'Δευτέρα' },
                        { value: 'tuesday', label: 'Τρίτη' },
                        { value: 'wednesday', label: 'Τετάρτη' },
                        { value: 'thursday', label: 'Πέμπτη' },
                        { value: 'friday', label: 'Παρασκευή' },
                        { value: 'saturday', label: 'Σάββατο' },
                        { value: 'sunday', label: 'Κυριακή' }
                      ].map((day) => (
                        <label key={day.value} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={routeForm.operatingDays?.includes(day.value) || false}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setRouteForm(prev => ({
                                  ...prev,
                                  operatingDays: [...(prev.operatingDays || []), day.value]
                                }));
                              } else {
                                setRouteForm(prev => ({
                                  ...prev,
                                  operatingDays: (prev.operatingDays || []).filter(d => d !== day.value)
                                }));
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm">{day.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Προηγμένη Χωρητικότητα - Ημερολόγιο 30 Ημερών */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Προηγμένος Προγραμματισμός Χωρητικότητας</h3>
                    
                    {/* Γρήγορη Ρύθμιση */}
                    <div className="bg-blue-50 p-4 rounded-lg space-y-3">
                      <Label htmlFor="quickCapacity">Γρήγορη Ρύθμιση για Όλες τις Ημέρες</Label>
                      <div className="flex gap-2">
                        <Input
                          id="quickCapacity"
                          type="number"
                          placeholder="π.χ. 150"
                          min="1"
                          max="500"
                          className="flex-1"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            const capacity = parseInt((document.getElementById('quickCapacity') as HTMLInputElement)?.value || '0');
                            if (capacity > 0) {
                              const schedule: Record<string, number> = {};
                              for (let i = 0; i < 30; i++) {
                                const date = new Date();
                                date.setDate(date.getDate() + i);
                                const dateKey = date.toISOString().split('T')[0];
                                schedule[dateKey] = capacity;
                              }
                              setRouteForm(prev => ({ ...prev, capacitySchedule: schedule }));
                              toast({
                                title: "Χωρητικότητα Ενημερώθηκε!",
                                description: `Ορίστηκε ${capacity} εισιτήρια για όλες τις ημέρες των επόμενων 30 ημερών`,
                              });
                            }
                          }}
                        >
                          Εφαρμογή σε Όλες
                        </Button>
                      </div>
                    </div>

                    {/* Ημερολόγιο Χωρητικότητας */}
                    <div className="space-y-3">
                      <Label>Προσαρμοσμένη Χωρητικότητα ανά Ημέρα (Επόμενες 30 Ημέρες)</Label>
                      <div className="max-h-64 overflow-y-auto bg-gray-50 p-4 rounded-lg">
                        <div className="grid gap-2">
                          {Array.from({ length: 30 }, (_, i) => {
                            const date = new Date();
                            date.setDate(date.getDate() + i);
                            const dateKey = date.toISOString().split('T')[0];
                            const dayName = date.toLocaleDateString('el-GR', { 
                              weekday: 'short', 
                              day: '2-digit', 
                              month: '2-digit' 
                            });
                            
                            return (
                              <div key={dateKey} className="flex items-center gap-3 p-2 bg-white rounded border">
                                <div className="flex-1 min-w-0">
                                  <span className="text-sm font-medium text-gray-900">
                                    {dayName}
                                  </span>
                                  <span className="text-xs text-gray-500 ml-2">
                                    ({date.toLocaleDateString('el-GR')})
                                  </span>
                                </div>
                                <Input
                                  type="number"
                                  value={routeForm.capacitySchedule?.[dateKey] || ''}
                                  onChange={(e) => {
                                    const newValue = parseInt(e.target.value) || 0;
                                    setRouteForm(prev => ({
                                      ...prev,
                                      capacitySchedule: {
                                        ...prev.capacitySchedule,
                                        [dateKey]: newValue
                                      }
                                    }));
                                  }}
                                  placeholder="0"
                                  min="0"
                                  max="500"
                                  className="w-20 text-center"
                                />
                                <span className="text-xs text-gray-500 w-12">
                                  εισιτ.
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Στατιστικά */}
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="text-sm text-green-800">
                        <strong>Σύνολο Διαθέσιμων Εισιτηρίων (30 ημέρες): </strong>
                        {Object.values(routeForm.capacitySchedule || {}).reduce((sum, capacity) => sum + (capacity || 0), 0)}
                      </div>
                      <div className="text-xs text-green-600 mt-1">
                        Μέσος όρος ανά ημέρα: {Math.round(Object.values(routeForm.capacitySchedule || {}).reduce((sum, capacity) => sum + (capacity || 0), 0) / 30)} εισιτήρια
                      </div>
                    </div>
                  </div>

                  {/* Περιγραφή */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">Περιγραφή</h3>
                    <div className="space-y-2">
                      <Label htmlFor="description">Περιγραφή Δρομολογίου</Label>
                      <Textarea
                        id="description"
                        value={routeForm.description}
                        onChange={(e) => setRouteForm(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Μονοήμερη εκδρομή Πευκί - [προορισμός] με επιστροφή"
                        rows={3}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsRouteModalOpen(false)}
                  >
                    Ακύρωση
                  </Button>
                  <Button
                    onClick={handleCreateRoute}
                    disabled={createRouteMutation.isPending}
                  >
                    {createRouteMutation.isPending ? "Δημιουργία..." : "Δημιουργία Δρομολογίου"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Routes Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {routes.length === 0 ? (
              <div className="col-span-full">
                <Card className="text-center py-12">
                  <CardContent>
                    <Ship className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Δεν έχετε δρομολόγια ακόμα
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Δημιουργήστε το πρώτο σας δρομολόγιο για να ξεκινήσετε
                    </p>
                    <Button onClick={() => setIsRouteModalOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Δημιουργία Δρομολογίου
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              routes.map((route: Route) => (
                <Card key={route.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{route.name}</CardTitle>
                        <CardDescription>{route.description}</CardDescription>
                      </div>
                      <Badge variant={route.isActive ? "default" : "secondary"}>
                        {route.isActive ? "Ενεργό" : "Ανενεργό"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {route.departureTime && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          Αναχώρηση: {route.departureTime}
                        </div>
                      )}
                      {route.arrivalTime && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          Άφιξη: {route.arrivalTime}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end gap-2 mt-4">
                      <Button
                        variant={route.isActive ? "destructive" : "default"}
                        size="sm"
                        onClick={() => handleToggleRouteStatus(route.id, !route.isActive)}
                      >
                        {route.isActive ? "Απενεργοποίηση" : "Ενεργοποίηση"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedRoute(route);
                          setRouteForm({
                            name: route.name,
                            description: route.description,
                            departure: route.routeStops ? JSON.parse(route.routeStops)[0] || "" : "",
                            destination: route.routeStops ? JSON.parse(route.routeStops)[1] || "" : "",
                            intermediateStop1: route.routeStops ? JSON.parse(route.routeStops)[2] || "" : "",
                            intermediateStop2: route.routeStops ? JSON.parse(route.routeStops)[3] || "" : "",
                            intermediateStop3: route.routeStops ? JSON.parse(route.routeStops)[4] || "" : "",
                            departureTime: route.departureTime,
                            intermediateStop1Time: route.routeTimes ? JSON.parse(route.routeTimes)[1] || "" : "",
                            intermediateStop2Time: route.routeTimes ? JSON.parse(route.routeTimes)[2] || "" : "",
                            intermediateStop3Time: route.routeTimes ? JSON.parse(route.routeTimes)[3] || "" : "",
                            arrivalTime: route.arrivalTime,
                            shipId: route.shipId.toString(),
                            duration: route.duration?.toString() || "480",
                            dailyCapacity: route.dailyCapacity?.toString() || "50",
                            operatingDays: route.operatingDays ? JSON.parse(route.operatingDays) : [],
                            capacitySchedule: {},
                          });
                          setIsRouteModalOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteRoute(route.id)}
                        disabled={deleteRouteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}