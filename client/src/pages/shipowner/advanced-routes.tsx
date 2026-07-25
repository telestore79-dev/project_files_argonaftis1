import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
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
  Euro,
  Users,
  Settings,
  Copy,
  Eye,
  Shield,
  UserCheck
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
import { Checkbox } from "@/components/ui/checkbox";

interface Route {
  id: number;
  name: string;
  description: string;
  routeStops: string[];
  departureTime: string;
  arrivalTime: string;
  duration: string;
  operatingDays: string[];
  isActive: boolean;
  ticketTypes: TicketType[];
}

interface TicketType {
  id: number;
  name: string;
  description: string;
  price: number;
  ageMin?: number;
  ageMax?: number;
  requiresId: boolean;
  isActive: boolean;
}

interface Agency {
  id: number;
  name: string;
  email: string;
}

interface RouteAccess {
  id: number;
  agencyId: number;
  agencyName: string;
  canSellTickets: boolean;
  canViewBookings: boolean;
  canCancelBookings: boolean;
  canModifyBookings: boolean;
  canApplyDiscounts: boolean;
  maxDiscountPercent: number;
  isActive: boolean;
  notes?: string;
}

const DAYS_OF_WEEK = [
  { value: "monday", label: "Δευτέρα" },
  { value: "tuesday", label: "Τρίτη" },
  { value: "wednesday", label: "Τετάρτη" },
  { value: "thursday", label: "Πέμπτη" },
  { value: "friday", label: "Παρασκευή" },
  { value: "saturday", label: "Σάββατο" },
  { value: "sunday", label: "Κυριακή" },
];

export default function AdvancedRoutesManagement() {
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [editingTicket, setEditingTicket] = useState<TicketType | null>(null);
  // Νέα state για διαχείριση πρόσβασης πρακτορείων
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [selectedRouteForAccess, setSelectedRouteForAccess] = useState<Route | null>(null);
  const [currentShipownerId, setCurrentShipownerId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Παίρνουμε το shipowner ID από το session
  useEffect(() => {
    const shipownerSession = sessionStorage.getItem('shipowner_session');
    if (shipownerSession) {
      try {
        const sessionData = JSON.parse(shipownerSession);
        if (sessionData.shipownerId) {
          setCurrentShipownerId(sessionData.shipownerId);
        }
      } catch (error) {
        console.error('Error parsing shipowner session:', error);
      }
    }
  }, []);

  // Form states
  const [routeForm, setRouteForm] = useState({
    name: "",
    description: "",
    routeStops: [""],
    departureTime: "",
    arrivalTime: "",
    duration: "",
    operatingDays: [] as string[],
  });

  const [ticketForm, setTicketForm] = useState({
    name: "",
    description: "",
    price: "",
    ageMin: "",
    ageMax: "",
    requiresId: false,
  });

  // Fetch routes
  const { data: routes = [] } = useQuery({
    queryKey: [`/api/routes/by-shipowner/${currentShipownerId}`],
    queryFn: () => fetch(`/api/routes/by-shipowner/${currentShipownerId}`).then(res => res.json()),
    enabled: !!currentShipownerId
  });

  // Fetch agencies για το shipowner
  const { data: agencies = [] } = useQuery({
    queryKey: [`/api/agencies/by-shipowner/${currentShipownerId}`],
    queryFn: () => fetch(`/api/agencies/by-shipowner/${currentShipownerId}`).then(res => res.json()),
    enabled: !!currentShipownerId
  });

  // Add route stop
  const addRouteStop = () => {
    setRouteForm(prev => ({
      ...prev,
      routeStops: [...prev.routeStops, ""]
    }));
  };

  // Remove route stop
  const removeRouteStop = (index: number) => {
    setRouteForm(prev => ({
      ...prev,
      routeStops: prev.routeStops.filter((_, i) => i !== index)
    }));
  };

  // Update route stop
  const updateRouteStop = (index: number, value: string) => {
    setRouteForm(prev => ({
      ...prev,
      routeStops: prev.routeStops.map((stop, i) => i === index ? value : stop)
    }));
  };

  // Toggle operating day
  const toggleOperatingDay = (day: string) => {
    setRouteForm(prev => ({
      ...prev,
      operatingDays: prev.operatingDays.includes(day)
        ? prev.operatingDays.filter(d => d !== day)
        : [...prev.operatingDays, day]
    }));
  };

  // Reset forms
  const resetRouteForm = () => {
    setRouteForm({
      name: "",
      description: "",
      routeStops: [""],
      departureTime: "",
      arrivalTime: "",
      duration: "",
      operatingDays: [],
    });
  };

  const resetTicketForm = () => {
    setTicketForm({
      name: "",
      description: "",
      price: "",
      ageMin: "",
      ageMax: "",
      requiresId: false,
    });
  };

  // Format price display
  const formatPrice = (cents: number) => {
    return `€${(cents / 100).toFixed(2)}`;
  };

  // Format operating days
  const formatOperatingDays = (days: string[]) => {
    const dayLabels = days.map(day => 
      DAYS_OF_WEEK.find(d => d.value === day)?.label || day
    );
    return dayLabels.join(", ");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/advanced-routes"
        shipownerName="Πλοιοκτήτης"
        subscriptionPackage="recommended"
      />
      
      {/* Main Content with Navigation Spacing */}
      <div className="lg:ml-80 container mx-auto p-6 space-y-6 transition-all duration-300">
        <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Διαχείριση Δρομολογίων</h1>
          <p className="text-muted-foreground">
            Δημιουργήστε και διαχειριστείτε τα δρομολόγια και τους τύπους εισιτηρίων
          </p>
        </div>
        <Dialog open={isRouteModalOpen} onOpenChange={setIsRouteModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetRouteForm}>
              <Plus className="h-4 w-4 mr-2" />
              Νέο Δρομολόγιο
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedRoute ? "Επεξεργασία Δρομολογίου" : "Νέο Δρομολόγιο"}
              </DialogTitle>
              <DialogDescription>
                Ορίστε τις παραμέτρους του δρομολογίου και τις ημέρες λειτουργίας
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Βασικά στοιχεία δρομολογίου */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="routeName">Όνομα Δρομολογίου *</Label>
                  <Input
                    id="routeName"
                    value={routeForm.name}
                    onChange={(e) => setRouteForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="π.χ. Δρομολόγιο 1: Κέρκυρα-Παξοί"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Διάρκεια</Label>
                  <Input
                    id="duration"
                    value={routeForm.duration}
                    onChange={(e) => setRouteForm(prev => ({ ...prev, duration: e.target.value }))}
                    placeholder="π.χ. 8 ώρες"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Περιγραφή</Label>
                <Textarea
                  id="description"
                  value={routeForm.description}
                  onChange={(e) => setRouteForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Περιγράψτε το δρομολόγιο..."
                  rows={3}
                />
              </div>

              {/* Στάσεις δρομολογίου */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Στάσεις Δρομολογίου *</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addRouteStop}>
                    <Plus className="h-4 w-4 mr-2" />
                    Προσθήκη Στάσης
                  </Button>
                </div>
                <div className="space-y-2">
                  {routeForm.routeStops.map((stop, index) => (
                    <div key={index} className="flex gap-2">
                      <div className="flex-1">
                        <Input
                          value={stop}
                          onChange={(e) => updateRouteStop(index, e.target.value)}
                          placeholder={`Στάση ${index + 1} (π.χ. Κέρκυρα)`}
                        />
                      </div>
                      {routeForm.routeStops.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeRouteStop(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Ώρες */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="departureTime">Ώρα Αναχώρησης *</Label>
                  <Input
                    id="departureTime"
                    type="time"
                    value={routeForm.departureTime}
                    onChange={(e) => setRouteForm(prev => ({ ...prev, departureTime: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="arrivalTime">Ώρα Άφιξης</Label>
                  <Input
                    id="arrivalTime"
                    type="time"
                    value={routeForm.arrivalTime}
                    onChange={(e) => setRouteForm(prev => ({ ...prev, arrivalTime: e.target.value }))}
                  />
                </div>
              </div>

              {/* Ημέρες λειτουργίας */}
              <div className="space-y-3">
                <Label>Ημέρες Λειτουργίας *</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {DAYS_OF_WEEK.map((day) => (
                    <div key={day.value} className="flex items-center space-x-2">
                      <Checkbox
                        id={day.value}
                        checked={routeForm.operatingDays.includes(day.value)}
                        onCheckedChange={() => toggleOperatingDay(day.value)}
                      />
                      <Label htmlFor={day.value} className="text-sm">
                        {day.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsRouteModalOpen(false)}>
                  Ακύρωση
                </Button>
                <Button type="submit">
                  {selectedRoute ? "Ενημέρωση" : "Δημιουργία"} Δρομολογίου
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Routes List */}
      <div className="grid grid-cols-1 gap-6">
        {routes.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <MapPin className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">Κανένα Δρομολόγιο</h3>
              <p className="text-muted-foreground mb-4">
                Δημιουργήστε το πρώτο σας δρομολόγιο για να ξεκινήσετε
              </p>
              <Button onClick={() => setIsRouteModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Δημιουργία Πρώτου Δρομολογίου
              </Button>
            </CardContent>
          </Card>
        ) : (
          routes.map((route: Route) => (
            <Card key={route.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {route.name}
                      {!route.isActive && <Badge variant="secondary">Ανενεργό</Badge>}
                    </CardTitle>
                    <CardDescription>{route.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      Προβολή
                    </Button>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Επεξεργασία
                    </Button>
                    <Button variant="outline" size="sm">
                      <Copy className="h-4 w-4 mr-2" />
                      Αντιγραφή
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {route.routeStops.join(" → ")}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {route.departureTime} - {route.arrivalTime} ({route.duration})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {formatOperatingDays(route.operatingDays)}
                    </span>
                  </div>
                </div>

                {/* Ticket Types */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-medium">Τύποι Εισιτηρίων</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedRoute(route);
                        setIsTicketModalOpen(true);
                        resetTicketForm();
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Νέος Τύπος
                    </Button>
                  </div>
                  
                  {route.ticketTypes && route.ticketTypes.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {route.ticketTypes.map((ticket: TicketType) => (
                        <div key={ticket.id} className="border rounded-lg p-3">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h5 className="font-medium">{ticket.name}</h5>
                              <p className="text-sm text-muted-foreground">
                                {ticket.description}
                              </p>
                            </div>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Euro className="h-4 w-4 text-green-600" />
                              <span className="font-semibold text-green-600">
                                {formatPrice(ticket.price)}
                              </span>
                            </div>
                            {(ticket.ageMin || ticket.ageMax) && (
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">
                                  {ticket.ageMin && ticket.ageMax 
                                    ? `${ticket.ageMin}-${ticket.ageMax} ετών`
                                    : ticket.ageMin 
                                    ? `${ticket.ageMin}+ ετών`
                                    : `<${ticket.ageMax} ετών`
                                  }
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border-2 border-dashed rounded-lg">
                      <Euro className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        Δεν υπάρχουν τύποι εισιτηρίων
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={() => {
                          setSelectedRoute(route);
                          setIsTicketModalOpen(true);
                          resetTicketForm();
                        }}
                      >
                        Προσθήκη Πρώτου Τύπου
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Ticket Type Modal */}
      <Dialog open={isTicketModalOpen} onOpenChange={setIsTicketModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingTicket ? "Επεξεργασία Τύπου Εισιτηρίου" : "Νέος Τύπος Εισιτηρίου"}
            </DialogTitle>
            <DialogDescription>
              Ορίστε τα χαρακτηριστικά του τύπου εισιτηρίου
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ticketName">Όνομα Τύπου *</Label>
                <Input
                  id="ticketName"
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="π.χ. Κανονικό, Παιδικό, Φοιτητικό"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ticketPrice">Τιμή (€) *</Label>
                <Input
                  id="ticketPrice"
                  type="number"
                  step="0.01"
                  value={ticketForm.price}
                  onChange={(e) => setTicketForm(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="25.00"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticketDescription">Περιγραφή</Label>
              <Textarea
                id="ticketDescription"
                value={ticketForm.description}
                onChange={(e) => setTicketForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="π.χ. Παιδιά 4-14 ετών"
                rows={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ageMin">Ελάχιστη Ηλικία</Label>
                <Input
                  id="ageMin"
                  type="number"
                  value={ticketForm.ageMin}
                  onChange={(e) => setTicketForm(prev => ({ ...prev, ageMin: e.target.value }))}
                  placeholder="π.χ. 4"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ageMax">Μέγιστη Ηλικία</Label>
                <Input
                  id="ageMax"
                  type="number"
                  value={ticketForm.ageMax}
                  onChange={(e) => setTicketForm(prev => ({ ...prev, ageMax: e.target.value }))}
                  placeholder="π.χ. 14"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="requiresId"
                checked={ticketForm.requiresId}
                onCheckedChange={(checked) => 
                  setTicketForm(prev => ({ ...prev, requiresId: !!checked }))
                }
              />
              <Label htmlFor="requiresId">
                Απαιτείται ταυτότητα για έλεγχο ηλικίας
              </Label>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsTicketModalOpen(false)}>
                Ακύρωση
              </Button>
              <Button type="submit">
                {editingTicket ? "Ενημέρωση" : "Δημιουργία"} Τύπου
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}