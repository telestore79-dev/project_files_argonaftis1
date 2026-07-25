import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Plus, 
  Eye, 
  Edit, 
  Copy, 
  Ship, 
  Clock, 
  Users, 
  MapPin, 
  Euro, 
  Calendar, 
  Trash2,
  Info,
  Sun,
  Waves
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

// Demo data με καλοκαιρινούς προορισμούς
const demoRoutes = [
  {
    id: 1,
    name: "Κέρκυρα - Παξοί - Κέρκυρα",
    description: "🌊 Μονοήμερη εκδρομή στους μαγευτικούς Παξούς",
    routeStops: ["Κέρκυρα", "Παξοί", "Κέρκυρα"],
    departureTime: "09:00",
    arrivalTime: "18:00",
    duration: "9 ώρες",
    operatingDays: ["monday", "wednesday", "friday", "sunday"],
    maxSeats: 255,
    seatsPerDay: { monday: 255, wednesday: 200, friday: 255, sunday: 180 },
    isActive: true,
    ticketTypes: [
      {
        id: 1,
        name: "Ενήλικας",
        description: "Κανονικό εισιτήριο",
        price: 3500, // €35.00
        ageMin: 18,
        ageMax: 99,
        requiresId: false,
        isActive: true
      },
      {
        id: 2,
        name: "Παιδικό",
        description: "Παιδιά 4-17 ετών",
        price: 1750, // €17.50
        ageMin: 4,
        ageMax: 17,
        requiresId: true,
        isActive: true
      },
      {
        id: 3,
        name: "Νήπια",
        description: "Παιδιά έως 3 ετών",
        price: 0, // Δωρεάν
        ageMin: 0,
        ageMax: 3,
        requiresId: false,
        isActive: true
      }
    ]
  },
  {
    id: 2,
    name: "Κέρκυρα - Αντίπαξοι - Κέρκυρα",
    description: "🏖️ Καλοκαιρινή απόδραση στους Αντίπαξους",
    routeStops: ["Κέρκυρα", "Αντίπαξοι", "Κέρκυρα"],
    departureTime: "10:30",
    arrivalTime: "17:30",
    duration: "7 ώρες",
    operatingDays: ["tuesday", "thursday", "saturday"],
    maxSeats: 180,
    seatsPerDay: { tuesday: 180, thursday: 150, saturday: 180 },
    isActive: true,
    ticketTypes: [
      {
        id: 4,
        name: "Ενήλικας",
        description: "Κανονικό εισιτήριο",
        price: 4000, // €40.00
        ageMin: 18,
        ageMax: 99,
        requiresId: false,
        isActive: true
      },
      {
        id: 5,
        name: "Φοιτητικό",
        description: "Φοιτητές με ταυτότητα",
        price: 2500, // €25.00
        ageMin: 18,
        ageMax: 30,
        requiresId: true,
        isActive: true
      }
    ]
  }
];

const DAYS_OF_WEEK = [
  { value: "monday", label: "Δευτ" },
  { value: "tuesday", label: "Τρίτη" },
  { value: "wednesday", label: "Τετ" },
  { value: "thursday", label: "Πέμπτη" },
  { value: "friday", label: "Παρ" },
  { value: "saturday", label: "Σάββ" },
  { value: "sunday", label: "Κυρ" },
];

export default function DemoSummerRoutes() {
  // Modal states
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [routes, setRoutes] = useState(demoRoutes);
  const [selectedRoute, setSelectedRoute] = useState<any>(null);
  const { toast } = useToast();

  // Form states
  const [routeForm, setRouteForm] = useState({
    name: "",
    description: "",
    routeStops: [""],
    departureTime: "",
    arrivalTime: "",
    duration: "",
    operatingDays: [] as string[],
    maxSeats: "",
    seatsPerDay: {} as Record<string, number>,
  });

  const [ticketForm, setTicketForm] = useState({
    name: "",
    description: "",
    price: "",
    ageMin: "",
    ageMax: "",
    requiresId: false,
  });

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
      maxSeats: "",
      seatsPerDay: {},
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

  // Helper functions
  const toggleOperatingDay = (day: string) => {
    setRouteForm(prev => ({
      ...prev,
      operatingDays: prev.operatingDays.includes(day)
        ? prev.operatingDays.filter(d => d !== day)
        : [...prev.operatingDays, day]
    }));
  };

  const addRouteStop = () => {
    setRouteForm(prev => ({
      ...prev,
      routeStops: [...prev.routeStops, ""]
    }));
  };

  const updateRouteStop = (index: number, value: string) => {
    setRouteForm(prev => ({
      ...prev,
      routeStops: prev.routeStops.map((stop, i) => i === index ? value : stop)
    }));
  };

  const removeRouteStop = (index: number) => {
    setRouteForm(prev => ({
      ...prev,
      routeStops: prev.routeStops.filter((_, i) => i !== index)
    }));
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

  // Demo function για δημιουργία νέου δρομολογίου
  const handleCreateRoute = () => {
    if (routeForm.name && routeForm.routeStops.some(stop => stop.trim())) {
      const newRoute = {
        id: routes.length + 1,
        ...routeForm,
        routeStops: routeForm.routeStops.filter(stop => stop.trim()),
        maxSeats: parseInt(routeForm.maxSeats) || 255,
        isActive: true,
        ticketTypes: []
      };
      setRoutes(prev => [...prev, newRoute]);
      setIsRouteModalOpen(false);
      resetRouteForm();
      toast({
        title: "🎉 Επιτυχής δημιουργία!",
        description: "Το νέο καλοκαιρινό δρομολόγιο δημιουργήθηκε επιτυχώς.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-emerald-50 dark:from-slate-900 dark:via-blue-950 dark:to-emerald-950">
      {/* Modern Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-b border-white/50 dark:border-slate-700/50 shadow-lg">
        <div className="container mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl">
                <Ship className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                  Summer Routes 2024
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">Καλοκαιρινά Δρομολόγια</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white border-0 px-4 py-2">
                ✨ Demo Mode
              </Badge>
              <Badge className="bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 px-4 py-2">
                🏖️ Summer Edition
              </Badge>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section με καλοκαιρινό background */}
      <div className="relative overflow-hidden">
        {/* Animated summer background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-cyan-400/20 to-emerald-400/20"></div>
          <div className="absolute top-10 left-20 w-32 h-32 bg-yellow-300/30 rounded-full blur-3xl animate-bounce"></div>
          <div className="absolute top-32 right-16 w-24 h-24 bg-orange-300/30 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-cyan-300/20 rounded-full blur-3xl animate-bounce delay-1000"></div>
        </div>

        <div className="container mx-auto p-8 relative">
          {/* Hero Header Card */}
          <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/60 dark:border-slate-700/60 mb-8 transform hover:scale-[1.02] transition-all duration-500">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="space-y-6 text-center lg:text-left">
                <div className="flex items-center justify-center lg:justify-start gap-4">
                  <div className="relative p-4 bg-gradient-to-br from-blue-500 via-cyan-500 to-emerald-500 rounded-3xl shadow-xl">
                    <Ship className="h-10 w-10 text-white" />
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                      <Sun className="h-4 w-4 text-yellow-800" />
                    </div>
                  </div>
                  <div>
                    <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 bg-clip-text text-transparent leading-tight">
                      🏖️ Summer Routes
                    </h1>
                    <div className="text-xl text-blue-600 dark:text-blue-400 font-semibold">
                      Καλοκαιρινά Δρομολόγια 2024
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <p className="text-slate-700 dark:text-slate-300 text-xl leading-relaxed">
                    🌊 Δημιουργήστε μαγικά καλοκαιρινά ταξίδια με απόλυτη ευελιξία
                  </p>
                  <div className="flex flex-wrap justify-center lg:justify-start gap-4 text-lg">
                    <span className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-4 py-2 rounded-xl font-semibold">
                      ⭐ Custom Προορισμοί
                    </span>
                    <span className="inline-flex items-center gap-2 bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300 px-4 py-2 rounded-xl font-semibold">
                      💎 Δυναμικές Τιμές
                    </span>
                    <span className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-4 py-2 rounded-xl font-semibold">
                      🗓️ Έξυπνα Χρονοδιαγράμματα
                    </span>
                  </div>
                </div>
              </div>
              
              <Dialog open={isRouteModalOpen} onOpenChange={setIsRouteModalOpen}>
                <DialogTrigger asChild>
                  <Button 
                    onClick={resetRouteForm}
                    className="group relative bg-gradient-to-r from-orange-500 via-pink-500 to-red-500 hover:from-orange-600 hover:via-pink-600 hover:to-red-600 text-white px-10 py-6 rounded-2xl shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-110 border-0 text-xl font-bold overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-orange-400/20 animate-pulse"></div>
                    <div className="relative flex items-center gap-3">
                      <Plus className="h-7 w-7" />
                      <span>✨ Νέο Δρομολόγιο</span>
                      <Waves className="h-6 w-6 animate-bounce" />
                    </div>
                  </Button>
                </DialogTrigger>
                
                <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 rounded-3xl">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent">
                      🚢 Δημιουργία Καλοκαιρινού Δρομολογίου
                    </DialogTitle>
                    <DialogDescription className="text-lg text-slate-600 dark:text-slate-300">
                      Ορίστε τις παραμέτρους του δρομολογίου και δημιουργήστε μοναδικές εμπειρίες
                    </DialogDescription>
                  </DialogHeader>

                  <div className="space-y-8">
                    {/* Βασικά στοιχεία δρομολογίου */}
                    <div className="bg-blue-50 dark:bg-blue-950/50 rounded-2xl p-6 space-y-4">
                      <h3 className="text-xl font-semibold text-blue-800 dark:text-blue-200 flex items-center gap-2">
                        <Ship className="h-5 w-5" />
                        Βασικά Στοιχεία
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="routeName">Όνομα Δρομολογίου *</Label>
                          <Input
                            id="routeName"
                            value={routeForm.name}
                            onChange={(e) => setRouteForm(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="π.χ. Κέρκυρα - Παξοί - Κέρκυρα"
                            className="border-2 border-blue-200 dark:border-blue-800 rounded-xl text-lg p-4"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="maxSeats">Μέγιστες Θέσεις *</Label>
                          <Input
                            id="maxSeats"
                            type="number"
                            min="1"
                            max="500"
                            value={routeForm.maxSeats}
                            onChange={(e) => setRouteForm(prev => ({ ...prev, maxSeats: e.target.value }))}
                            placeholder="π.χ. 255"
                            className="border-2 border-blue-200 dark:border-blue-800 rounded-xl text-lg p-4"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Περιγραφή</Label>
                        <Textarea
                          id="description"
                          value={routeForm.description}
                          onChange={(e) => setRouteForm(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="π.χ. Μονοήμερη εκδρομή στους μαγευτικούς Παξούς"
                          rows={3}
                          className="border-2 border-blue-200 dark:border-blue-800 rounded-xl text-lg p-4"
                        />
                      </div>
                    </div>

                    {/* Στάσεις δρομολογίου */}
                    <div className="bg-cyan-50 dark:bg-cyan-950/50 rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-cyan-800 dark:text-cyan-200 flex items-center gap-2">
                          <MapPin className="h-5 w-5" />
                          Στάσεις Δρομολογίου
                        </h3>
                        <Button
                          type="button"
                          onClick={addRouteStop}
                          variant="outline"
                          size="sm"
                          className="border-cyan-300 text-cyan-700 hover:bg-cyan-100 dark:border-cyan-700 dark:text-cyan-300 dark:hover:bg-cyan-900/50"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Προσθήκη Στάσης
                        </Button>
                      </div>
                      <div className="space-y-3">
                        {routeForm.routeStops.map((stop, index) => (
                          <div key={index} className="flex gap-3 items-center">
                            <div className="flex-1">
                              <Input
                                value={stop}
                                onChange={(e) => updateRouteStop(index, e.target.value)}
                                placeholder={`Στάση ${index + 1}`}
                                className="border-2 border-cyan-200 dark:border-cyan-800 rounded-xl text-lg p-4"
                              />
                            </div>
                            {routeForm.routeStops.length > 1 && (
                              <Button
                                type="button"
                                onClick={() => removeRouteStop(index)}
                                variant="ghost"
                                size="sm"
                                className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Ώρες και Χρονοδιάγραμμα */}
                    <div className="bg-emerald-50 dark:bg-emerald-950/50 rounded-2xl p-6 space-y-4">
                      <h3 className="text-xl font-semibold text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                        <Clock className="h-5 w-5" />
                        Χρονοδιάγραμμα
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="departureTime">Ώρα Αναχώρησης *</Label>
                          <Input
                            id="departureTime"
                            type="time"
                            value={routeForm.departureTime}
                            onChange={(e) => setRouteForm(prev => ({ ...prev, departureTime: e.target.value }))}
                            className="border-2 border-emerald-200 dark:border-emerald-800 rounded-xl text-lg p-4"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="arrivalTime">Ώρα Άφιξης</Label>
                          <Input
                            id="arrivalTime"
                            type="time"
                            value={routeForm.arrivalTime}
                            onChange={(e) => setRouteForm(prev => ({ ...prev, arrivalTime: e.target.value }))}
                            className="border-2 border-emerald-200 dark:border-emerald-800 rounded-xl text-lg p-4"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="duration">Διάρκεια</Label>
                          <Input
                            id="duration"
                            value={routeForm.duration}
                            onChange={(e) => setRouteForm(prev => ({ ...prev, duration: e.target.value }))}
                            placeholder="π.χ. 9 ώρες"
                            className="border-2 border-emerald-200 dark:border-emerald-800 rounded-xl text-lg p-4"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Ημέρες λειτουργίας */}
                    <div className="bg-orange-50 dark:bg-orange-950/50 rounded-2xl p-6 space-y-4">
                      <h3 className="text-xl font-semibold text-orange-800 dark:text-orange-200 flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Ημέρες Λειτουργίας
                      </h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                        {DAYS_OF_WEEK.map((day) => (
                          <div key={day.value} className="flex items-center space-x-2 bg-white dark:bg-slate-800 rounded-xl p-3 border border-orange-200 dark:border-orange-800">
                            <Checkbox
                              id={day.value}
                              checked={routeForm.operatingDays.includes(day.value)}
                              onCheckedChange={() => toggleOperatingDay(day.value)}
                            />
                            <Label htmlFor={day.value} className="text-sm font-medium">
                              {day.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Διαχείριση θέσεων ανά ημέρα */}
                    {routeForm.operatingDays.length > 0 && (
                      <div className="bg-purple-50 dark:bg-purple-950/50 rounded-2xl p-6 space-y-4">
                        <h3 className="text-xl font-semibold text-purple-800 dark:text-purple-200 flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Διαθέσιμες Θέσεις ανά Ημέρα
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {routeForm.operatingDays.map(day => {
                            const dayLabel = DAYS_OF_WEEK.find(d => d.value === day)?.label || day;
                            return (
                              <div key={day} className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
                                <Label htmlFor={`seats-${day}`} className="text-sm font-medium mb-2 block">
                                  {dayLabel}
                                </Label>
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-purple-500" />
                                  <Input
                                    id={`seats-${day}`}
                                    type="number"
                                    min="1"
                                    max={routeForm.maxSeats || "500"}
                                    value={routeForm.seatsPerDay[day] || routeForm.maxSeats || ""}
                                    onChange={(e) => {
                                      const seats = parseInt(e.target.value) || 0;
                                      setRouteForm(prev => ({
                                        ...prev,
                                        seatsPerDay: {
                                          ...prev.seatsPerDay,
                                          [day]: seats
                                        }
                                      }));
                                    }}
                                    placeholder={`Μέγ. ${routeForm.maxSeats || 255}`}
                                    className="border-2 border-purple-200 dark:border-purple-800 rounded-lg"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/50 p-4 rounded-xl">
                          <Info className="h-4 w-4" />
                          <span>
                            Αν δεν ορίσετε διαφορετικά, θα χρησιμοποιηθεί η μέγιστη χωρητικότητα για όλες τις ημέρες.
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-4 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsRouteModalOpen(false)} className="px-8 py-3 rounded-xl text-lg">
                        Ακύρωση
                      </Button>
                      <Button type="button" onClick={handleCreateRoute} className="bg-gradient-to-r from-blue-500 to-emerald-500 hover:from-blue-600 hover:to-emerald-600 text-white px-8 py-3 rounded-xl text-lg font-semibold">
                        🚢 Δημιουργία Δρομολογίου
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Routes Grid Section */}
      <div className="container mx-auto px-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {routes.map((route) => (
            <Card key={route.id} className="group bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 rounded-3xl overflow-hidden">
              <CardHeader className="bg-gradient-to-br from-blue-500/10 via-cyan-500/10 to-emerald-500/10 p-8">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-3">
                    <CardTitle className="text-2xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      🚢 {route.name}
                    </CardTitle>
                    <CardDescription className="text-slate-600 dark:text-slate-300 text-lg leading-relaxed">
                      {route.description}
                    </CardDescription>
                  </div>
                </div>
                
                <div className="flex gap-3 justify-end">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      toast({
                        title: "👀 Προβολή δρομολογίου",
                        description: `Προβάλλεται το δρομολόγιο: ${route.name}`,
                      });
                    }} 
                    className="hover:bg-blue-50 dark:hover:bg-blue-950 border-blue-200 dark:border-blue-800 rounded-xl px-4 py-2"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Προβολή
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      setSelectedRoute(route);
                      setRouteForm({
                        name: route.name,
                        description: route.description,
                        routeStops: route.routeStops,
                        departureTime: route.departureTime,
                        arrivalTime: route.arrivalTime,
                        duration: route.duration,
                        operatingDays: route.operatingDays,
                        maxSeats: route.maxSeats?.toString() || "255",
                        seatsPerDay: route.seatsPerDay || {},
                      });
                      setIsRouteModalOpen(true);
                    }} 
                    className="hover:bg-orange-50 dark:hover:bg-orange-950 border-orange-200 dark:border-orange-800 rounded-xl px-4 py-2"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Επεξεργασία
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => {
                      const newRoute = {
                        ...route,
                        id: routes.length + 1,
                        name: `${route.name} (Αντίγραφο)`,
                      };
                      setRoutes(prev => [...prev, newRoute]);
                      toast({
                        title: "📋 Αντιγραφή επιτυχής!",
                        description: "Το δρομολόγιο αντιγράφηκε επιτυχώς.",
                      });
                    }} 
                    className="hover:bg-green-50 dark:hover:bg-green-950 border-green-200 dark:border-green-800 rounded-xl px-4 py-2"
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Αντιγραφή
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="p-8 space-y-6">
                <div className="flex gap-2 flex-wrap">
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1 rounded-lg">
                    <MapPin className="h-3 w-3 mr-1" />
                    {route.routeStops.length} στάσεις
                  </Badge>
                  <Badge variant="outline" className="border-cyan-200 text-cyan-700 px-3 py-1 rounded-lg">
                    <Clock className="h-3 w-3 mr-1" />
                    {route.departureTime}
                  </Badge>
                  <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-200 px-3 py-1 rounded-lg">
                    <Calendar className="h-3 w-3 mr-1" />
                    {route.operatingDays.length} ημέρες
                  </Badge>
                  <Badge variant="default" className="bg-purple-100 text-purple-800 border-purple-200 px-3 py-1 rounded-lg">
                    <Users className="h-3 w-3 mr-1" />
                    {route.maxSeats || 255} θέσεις
                  </Badge>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-slate-700 dark:text-slate-300">Τύποι Εισιτηρίων:</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedRoute(route);
                        setIsTicketModalOpen(true);
                      }}
                      className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white border-0 px-4 py-2 rounded-xl font-medium"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Νέος Τύπος
                    </Button>
                  </div>

                  {route.ticketTypes && route.ticketTypes.length > 0 ? (
                    <div className="space-y-3 max-h-48 overflow-y-auto">
                      {route.ticketTypes.map((ticket: any) => (
                        <div key={ticket.id} className="bg-slate-50 dark:bg-slate-700 rounded-2xl p-4 border border-slate-200 dark:border-slate-600">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <p className="font-semibold text-slate-800 dark:text-slate-200 text-lg">{ticket.name}</p>
                              <p className="text-sm text-slate-600 dark:text-slate-400">
                                {ticket.description}
                              </p>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => {
                              toast({
                                title: "✏️ Επεξεργασία εισιτηρίου",
                                description: `Επεξεργασία: ${ticket.name}`,
                              });
                            }} className="hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <Euro className="h-5 w-5 text-green-600" />
                              <span className="font-bold text-green-600 text-xl">{formatPrice(ticket.price)}</span>
                            </div>
                            {ticket.ageMin !== undefined && (
                              <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-lg font-medium">
                                {ticket.ageMin}-{ticket.ageMax} ετών
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                      <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p className="text-lg">Δεν υπάρχουν τύποι εισιτηρίων</p>
                      <p className="text-sm">Προσθέστε τον πρώτο τύπο εισιτηρίου</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Ticket Type Modal */}
      <Dialog open={isTicketModalOpen} onOpenChange={setIsTicketModalOpen}>
        <DialogContent className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              🎫 Νέος Τύπος Εισιτηρίου
            </DialogTitle>
            <DialogDescription className="text-lg text-slate-600 dark:text-slate-300">
              Προσθέστε νέο τύπο εισιτηρίου για το δρομολόγιο: <span className="font-semibold text-blue-600 dark:text-blue-400">{selectedRoute?.name}</span>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ticketName">Όνομα Τύπου *</Label>
                <Input
                  id="ticketName"
                  value={ticketForm.name}
                  onChange={(e) => setTicketForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="π.χ. Κανονικό, Παιδικό, Φοιτητικό"
                  className="border-2 border-green-200 dark:border-green-800 rounded-xl text-lg p-4"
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
                  className="border-2 border-green-200 dark:border-green-800 rounded-xl text-lg p-4"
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
                rows={3}
                className="border-2 border-green-200 dark:border-green-800 rounded-xl text-lg p-4"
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
                  className="border-2 border-green-200 dark:border-green-800 rounded-xl text-lg p-4"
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
                  className="border-2 border-green-200 dark:border-green-800 rounded-xl text-lg p-4"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-950/50 p-4 rounded-xl">
              <Checkbox
                id="requiresId"
                checked={ticketForm.requiresId}
                onCheckedChange={(checked) => 
                  setTicketForm(prev => ({ ...prev, requiresId: !!checked }))
                }
              />
              <Label htmlFor="requiresId" className="text-lg">
                Απαιτείται ταυτότητα για έλεγχο ηλικίας
              </Label>
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsTicketModalOpen(false)} className="px-8 py-3 rounded-xl text-lg">
                Ακύρωση
              </Button>
              <Button type="button" onClick={() => {
                if (ticketForm.name && ticketForm.price && selectedRoute) {
                  const newTicket = {
                    id: Date.now(),
                    name: ticketForm.name,
                    description: ticketForm.description,
                    price: parseFloat(ticketForm.price) * 100,
                    ageMin: ticketForm.ageMin ? parseInt(ticketForm.ageMin) : 0,
                    ageMax: ticketForm.ageMax ? parseInt(ticketForm.ageMax) : 99,
                    requiresId: ticketForm.requiresId,
                    isActive: true
                  };

                  setRoutes(prev => prev.map(route => 
                    route.id === selectedRoute.id 
                      ? { ...route, ticketTypes: [...(route.ticketTypes || []), newTicket] }
                      : route
                  ));

                  setIsTicketModalOpen(false);
                  resetTicketForm();
                  toast({
                    title: "🎉 Νέος τύπος εισιτηρίου!",
                    description: `Ο τύπος "${newTicket.name}" προστέθηκε επιτυχώς`,
                  });
                }
              }} className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-8 py-3 rounded-xl text-lg font-semibold">
                🎫 Δημιουργία Τύπου
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-4 z-40">
        <Button 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110"
        >
          <Sun className="h-6 w-6" />
        </Button>
        <Button 
          onClick={() => toast({
            title: "🏖️ Καλοκαιρινή βοήθεια",
            description: "Επικοινωνήστε μαζί μας για οποιαδήποτε απορία!",
          })}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110"
        >
          <Waves className="h-6 w-6" />
        </Button>
      </div>

      {/* Beautiful Footer */}
      <footer className="relative bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-600 text-white overflow-hidden mt-16">
        {/* Wave decoration */}
        <div className="absolute top-0 left-0 w-full overflow-hidden">
          <svg className="relative block w-full h-20" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="rgba(255,255,255,0.1)"></path>
          </svg>
        </div>

        <div className="relative container mx-auto px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 rounded-2xl">
                  <Ship className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Summer Routes</h3>
                  <p className="text-blue-100">Καλοκαιρινά Δρομολόγια 2024</p>
                </div>
              </div>
              <p className="text-blue-100 leading-relaxed">
                Δημιουργήστε μαγικά καλοκαιρινά ταξίδια με το προηγμένο σύστημα διαχείρισης δρομολογίων μας.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-xl font-semibold">🏖️ Χαρακτηριστικά</h4>
              <ul className="space-y-2 text-blue-100">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                  Custom προορισμοί
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                  Δυναμικές τιμές
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                  Έξυπνα χρονοδιαγράμματα
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-yellow-400 rounded-full"></span>
                  Διαχείριση θέσεων
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="text-xl font-semibold">🌊 Στατιστικά</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/20 rounded-2xl p-4 text-center">
                  <div className="text-3xl font-bold text-yellow-300">{routes.length}</div>
                  <div className="text-sm text-blue-100">Δρομολόγια</div>
                </div>
                <div className="bg-white/20 rounded-2xl p-4 text-center">
                  <div className="text-3xl font-bold text-yellow-300">
                    {routes.reduce((total, route) => total + (route.ticketTypes?.length || 0), 0)}
                  </div>
                  <div className="text-sm text-blue-100">Τύποι Εισιτηρίων</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/20 text-center">
            <p className="text-blue-100 text-lg">
              🏖️ <strong>Summer Routes 2024</strong> - Το μέλλον των καλοκαιρινών ταξιδιών ✨
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <Badge className="bg-white/20 text-white border-white/30 px-4 py-2">
                🚢 Demo Version
              </Badge>
              <Badge className="bg-white/20 text-white border-white/30 px-4 py-2">
                ☀️ Summer Edition
              </Badge>
            </div>
          </div>
        </div>

        {/* Decorative floating elements */}
        <div className="absolute top-1/4 left-10 w-16 h-16 bg-yellow-300/20 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-1/2 right-20 w-12 h-12 bg-orange-300/20 rounded-full blur-lg animate-bounce delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-20 h-20 bg-cyan-300/20 rounded-full blur-2xl animate-pulse delay-500"></div>
      </footer>
    </div>
  );
}