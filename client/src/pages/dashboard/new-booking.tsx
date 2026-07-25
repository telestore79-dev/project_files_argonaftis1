import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { DatePicker } from "@/components/calendar/date-picker";
import { FullCalendar } from "@/components/calendar/full-calendar";
import { TimePickerGrid } from "@/components/time/time-picker-grid";
import { VoiceCommands } from "@/components/voice/voice-commands";
import { BookingSummary } from "@/components/tickets/booking-summary";
import { SEOHead } from "@/components/seo/seo-head";
import { BookingConfirmation } from "@/components/tickets/booking-confirmation";
import { PassengerForm } from "@/components/forms/passenger-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { DESTINATIONS } from "@/lib/constants";
import { Info, Plus } from "lucide-react";
import { calculateTotalPrice } from "@/lib/utils/calculate-price";

const formSchema = z.object({
  shipId: z.string().min(1, { message: "Παρακαλώ επιλέξτε πλοίο" }),
  destination: z.string().min(1, { message: "Παρακαλώ επιλέξτε προορισμό" }),
  date: z.date({ required_error: "Παρακαλώ επιλέξτε ημερομηνία" }),
  departureTime: z.string().min(1, { message: "Παρακαλώ επιλέξτε ώρα αναχώρησης" }),
  paymentStatus: z.enum(["paid", "reserved"], { 
    required_error: "Παρακαλώ επιλέξτε τύπο καταχώρησης" 
  }),
  passengers: z.array(z.object({
    fullName: z.string().min(3, { message: "Το ονοματεπώνυμο είναι υποχρεωτικό" }),
    documentId: z.string().min(1, { message: "Ο αριθμός εγγράφου είναι υποχρεωτικός" }),
    birthDate: z.string().min(1, { message: "Η ημερομηνία γέννησης είναι υποχρεωτική" }),
    gender: z.enum(["male", "female"], { message: "Το φύλο είναι υποχρεωτικό" }),
    nationality: z.string().min(2, { message: "Η ιθαγένεια είναι υποχρεωτική" }),
    ticketJourneyType: z.enum(["one_way", "round_trip", "open_date"], { message: "Το είδος εισιτηρίου είναι υποχρεωτικό" }),
    phone: z.string().min(10, { message: "Το τηλέφωνο είναι υποχρεωτικό" }),
    email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }).optional(),
    ticketType: z.string().min(1, { message: "Παρακαλώ επιλέξτε τύπο εισιτηρίου" })
  })).min(1, { message: "Πρέπει να προσθέσετε τουλάχιστον έναν επιβάτη" })
});

type FormValues = z.infer<typeof formSchema>;

export default function NewBooking() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [availableSeats, setAvailableSeats] = useState<number | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [bookingNumber, setBookingNumber] = useState<string>("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  // Λήψη στοιχείων agency από session
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  const currentShipId = agencyData?.shipId;

  // Φόρτωση πλοίου από τη βάση
  const { data: ship } = useQuery({
    queryKey: ["/api/ships", currentShipId],
    queryFn: async () => {
      const response = await fetch(`/api/ships/${currentShipId}`);
      if (response.ok) {
        return response.json();
      }
      return null;
    },
    enabled: !!currentShipId
  });

  // Φόρτωση δρομολογίων με δικαιώματα πρόσβασης για το πρακτορείο
  const { data: allRoutes } = useQuery({
    queryKey: ["/api/routes/by-ship", currentShipId, agencyData?.agencyId],
    queryFn: async () => {
      const url = agencyData?.agencyId 
        ? `/api/routes/by-ship/${currentShipId}?agencyId=${agencyData.agencyId}`
        : `/api/routes/by-ship/${currentShipId}`;
      const response = await fetch(url);
      if (response.ok) {
        return response.json();
      }
      return [];
    },
    enabled: !!currentShipId
  });

  // Φόρτωση δικαιωμάτων πρόσβασης για το πρακτορείο
  const { data: agencyAccess } = useQuery({
    queryKey: ["/api/route-access/agency", agencyData?.agencyId],
    queryFn: async () => {
      const response = await fetch(`/api/route-access/agency/${agencyData?.agencyId}`);
      if (response.ok) {
        return response.json();
      }
      return [];
    },
    enabled: !!agencyData?.agencyId
  });

  // Φιλτράρισμα δρομολογίων με βάση τα δικαιώματα πρόσβασης
  const routes = allRoutes?.filter((route: any) => {
    // Αν δεν υπάρχουν δικαιώματα πρόσβασης, δείχνουμε όλα τα δρομολόγια (για backward compatibility)
    if (!agencyAccess || agencyAccess.length === 0) {
      return true;
    }
    // Ελέγχουμε αν το πρακτορείο έχει πρόσβαση σε αυτό το δρομολόγιο
    const hasAccess = agencyAccess.some((access: any) => 
      access.routeId === route.id && access.canSellTickets && access.isActive
    );
    return hasAccess;
  }) || [];

  // Φόρτωση τύπων εισιτηρίων για το τρέχον πλοίο
  const { data: allTicketTypes } = useQuery({
    queryKey: ["/api/ticket-types/by-ship", currentShipId],
    queryFn: async () => {
      const response = await fetch(`/api/ticket-types/by-ship/${currentShipId}`);
      if (response.ok) {
        return response.json();
      }
      return [];
    },
    enabled: !!currentShipId
  });

  // Αφαιρώ προσωρινά το useQuery για διόρθωση σειράς

  // Φιλτράρισμα ticket types με βάση τα εξουσιοδοτημένα δρομολόγια
  const ticketTypes = allTicketTypes?.filter((ticketType: any) => {
    // Αν δεν υπάρχουν δικαιώματα πρόσβασης, δείχνουμε όλα τα ticket types
    if (!agencyAccess || agencyAccess.length === 0) {
      return true;
    }
    // Ελέγχουμε αν το ticket type ανήκει σε δρομολόγιο που έχει πρόσβαση το πρακτορείο
    const hasAccess = agencyAccess.some((access: any) => 
      access.routeId === ticketType.routeId && access.canSellTickets && access.isActive
    );
    return hasAccess;
  }) || [];

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      shipId: currentShipId?.toString() || "",
      destination: "",
      date: undefined, // Καμία προεπιλεγμένη ημερομηνία
      departureTime: "08:00",
      paymentStatus: "reserved", // Προεπιλογή: Δέσμευση
      passengers: [{
        fullName: "",
        documentId: "",
        birthDate: "",
        gender: "male" as const,
        nationality: "GR",
        ticketJourneyType: "one_way" as const,
        phone: "",
        email: "",
        ticketType: "regular"
      }]
    }
  });

  // Παρακολούθηση επιλεγμένου προορισμού
  const selectedDestination = form.watch("destination");

  // Φόρτωση δεδομένων διαθεσιμότητας για το ημερολόγιο
  const { data: availabilityData } = useQuery({
    queryKey: ["/api/availability-calendar", currentShipId, selectedDestination],
    queryFn: async () => {
      const routeParam = selectedDestination ? `?routeId=${selectedDestination}` : '';
      const response = await fetch(`/api/availability-calendar/${currentShipId}${routeParam}`);
      if (response.ok) {
        return response.json();
      }
      return { calendarData: {}, routes: [] };
    },
    enabled: !!currentShipId
  });

  // Debug info
  console.log("Agency session:", agencyData);
  console.log("Current ship ID:", currentShipId);
  console.log("Current ship:", ship);
  console.log("Available routes:", routes);
  console.log("Ticket types:", ticketTypes);

  const { mutate: checkAvailability } = useMutation({
    mutationFn: async ({ destination, date }: { destination: string, date: Date }) => {
      try {
        const formattedDate = date.toISOString().split('T')[0];
        
        const response = await fetch(`/api/availability-check?destination=${destination}&date=${formattedDate}`);
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.message || 'Σφάλμα κατά τον έλεγχο διαθεσιμότητας');
        }
        
        return data;
      } catch (error) {
        console.error("Error checking availability:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Ενημέρωση της κατάστασης με τις διαθέσιμες θέσεις
      setAvailableSeats(data.availableSeats);
      
      // Ενημέρωση του χρήστη αν οι θέσεις είναι λίγες
      if (data.availableSeats <= 20) {
        toast({
          title: "Περιορισμένη διαθεσιμότητα!",
          description: `Μόνο ${data.availableSeats} θέσεις διαθέσιμες για αυτή την ημερομηνία.`,
          variant: "default"
        });
      }
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Δεν ήταν δυνατός ο έλεγχος διαθεσιμότητας. Παρακαλώ δοκιμάστε ξανά.";
      
      toast({
        title: "Σφάλμα",
        description: errorMessage,
        variant: "destructive"
      });
      
      // Επαναφορά της κατάστασης διαθεσιμότητας
      setAvailableSeats(null);
    }
  });

  const { mutate: createBooking, isPending } = useMutation({
    mutationFn: async (data: FormValues) => {
      try {
        // Διόρθωση της ημερομηνίας για να αποφύγουμε το UTC conversion πρόβλημα
        const adjustedData = {
          ...data,
          date: (() => {
            const originalDate = data.date;
            // Δημιουργούμε τοπική ημερομηνία με τη σωστή ημέρα
            const year = originalDate.getFullYear();
            const month = originalDate.getMonth();
            const day = originalDate.getDate();
            return new Date(year, month, day, 12, 0, 0); // Θέτουμε ώρα 12:00 για να αποφύγουμε UTC issues
          })()
        };
        
        // Καταγραφή δεδομένων για αποσφαλμάτωση
        console.log("Original date:", data.date);
        console.log("Adjusted date:", adjustedData.date);
        console.log("Sending booking data:", JSON.stringify(adjustedData, null, 2));
        
        // Παίρνουμε το agency ID από το session
        const agencySession = sessionStorage.getItem('agency_session');
        const agencyData = agencySession ? JSON.parse(agencySession) : null;
        
        const headers: Record<string, string> = {
          'Content-Type': 'application/json'
        };
        
        if (agencyData?.agencyId) {
          headers['x-agency-id'] = agencyData.agencyId.toString();
        }
        
        const response = await fetch('/api/create-booking', {
          method: 'POST',
          headers,
          body: JSON.stringify(adjustedData),
          credentials: 'include'
        });
        
        if (!response.ok) {
          // Προσπάθεια να διαβάσουμε το μήνυμα σφάλματος από την απάντηση
          const errorData = await response.json();
          console.error("Server error response:", errorData);
          
          if (errorData.errors) {
            // Αναλυτικό μήνυμα σφάλματος validation
            const errorMessage = errorData.errors.map((e: any) => e.message).join(", ");
            throw new Error(errorMessage || errorData.message || "Σφάλμα κατά τη δημιουργία της κράτησης");
          } else {
            throw new Error(errorData.message || "Σφάλμα κατά τη δημιουργία της κράτησης");
          }
        }
        return await response.json();
      } catch (error) {
        console.error("Error creating booking:", error);
        throw error;
      }
    },
    onSuccess: (data) => {
      setBookingNumber(data.bookingNumber);
      setShowConfirmation(true);
      // Ανανέωση της λίστας κρατήσεων
      queryClient.invalidateQueries({ queryKey: ['/api/bookings-dev'] });
      
      toast({
        title: "Επιτυχία",
        description: `Η κράτησή σας με αριθμό ${data.bookingNumber} δημιουργήθηκε επιτυχώς!`,
        variant: "default"
      });
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Δεν ήταν δυνατή η ολοκλήρωση της κράτησης. Παρακαλώ δοκιμάστε ξανά.";
      
      toast({
        title: "Σφάλμα",
        description: errorMessage,
        variant: "destructive"
      });
    }
  });

  const handleDestinationOrDateChange = useCallback(() => {
    const destination = form.getValues("destination");
    const date = form.getValues("date");

    if (destination && date) {
      checkAvailability({ destination, date });
    }
  }, [form, checkAvailability]);

  const addPassenger = useCallback(() => {
    const currentPassengers = form.getValues("passengers");
    if (currentPassengers.length < 10) {
      form.setValue("passengers", [
        ...currentPassengers,
        { fullName: "", documentId: "", birthYear: "", gender: "male" as const, nationality: "GR", ticketJourneyType: "one_way" as const, phone: "", email: "", ticketType: "regular" }
      ]);
      
      // Αυτόματη κύλιση της σελίδας στο νέο επιβάτη
      setTimeout(() => {
        const newIndex = currentPassengers.length;
        const elementId = `passenger-form-${newIndex}`;
        const element = document.getElementById(elementId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          // Προσθήκη οπτικού εφέ για να ξεχωρίζει
          element.classList.add('highlight-new');
          setTimeout(() => {
            element.classList.remove('highlight-new');
          }, 1500);
        }
      }, 100);
    } else {
      toast({
        title: "Όριο επιβατών",
        description: "Μπορείτε να προσθέσετε έως 10 επιβάτες ανά κράτηση.",
        variant: "default"
      });
    }
  }, [form, toast]);

  const removePassenger = useCallback((index: number) => {
    const currentPassengers = form.getValues("passengers");
    if (currentPassengers.length > 1) {
      const updatedPassengers = [...currentPassengers];
      updatedPassengers.splice(index, 1);
      form.setValue("passengers", updatedPassengers);
    } else {
      toast({
        title: "Δεν είναι δυνατή η αφαίρεση",
        description: "Πρέπει να υπάρχει τουλάχιστον ένας επιβάτης.",
        variant: "default"
      });
    }
  }, [form, toast]);

  // Χειρισμός φωνητικών εντολών
  const handleVoiceCommand = (command: string, value: string) => {
    switch (command) {
      case "destination":
        form.setValue("destination", value);
        break;
      case "date":
        form.setValue("date", new Date(value));
        break;
      case "time":
        form.setValue("departureTime", value);
        break;
      case "passengers":
        const count = parseInt(value);
        const currentPassengers = form.getValues("passengers") || [];
        
        // Προσθήκη ή αφαίρεση επιβατών
        if (count > currentPassengers.length) {
          const newPassengers = [...currentPassengers];
          for (let i = currentPassengers.length; i < count; i++) {
            newPassengers.push({
              fullName: "",
              documentId: "",
              phone: "",
              birthDate: "",
              gender: "male" as const,
              nationality: "Ελληνική",
              ticketJourneyType: "one_way" as const,
              ticketType: ""
            });
          }
          form.setValue("passengers", newPassengers);
        } else if (count < currentPassengers.length) {
          form.setValue("passengers", currentPassengers.slice(0, count));
        }
        break;
      case "passengerName":
        const passengers = form.getValues("passengers") || [];
        if (passengers.length > 0) {
          passengers[0].fullName = value;
          form.setValue("passengers", passengers);
        }
        break;
      case "passengerPhone":
        const passengersPhone = form.getValues("passengers") || [];
        if (passengersPhone.length > 0) {
          passengersPhone[0].phone = value;
          form.setValue("passengers", passengersPhone);
        }
        break;
      case "submit":
        if (form.formState.isValid) {
          form.handleSubmit(onSubmit)();
        }
        break;
    }
  };

  const onSubmit = (data: FormValues) => {
    if (availableSeats !== null && data.passengers.length > availableSeats) {
      toast({
        title: "Υπέρβαση διαθέσιμων θέσεων",
        description: `Υπάρχουν μόνο ${availableSeats} διαθέσιμες θέσεις για αυτή την ημερομηνία.`,
        variant: "destructive"
      });
      return;
    }
    createBooking(data);
  };

  const handleCloseConfirmation = () => {
    setShowConfirmation(false);
    form.reset({
      destination: "",
      departureTime: "08:00",
      paymentStatus: "reserved",
      passengers: [{
        fullName: "",
        documentId: "",
        birthDate: "",
        phone: "",
        email: "",
        ticketType: "regular"
      }]
    });
    setAvailableSeats(null);
  };

  const { watch } = form;
  const formValues = watch();
  
  // Υπολογισμός συνολικής τιμής με βάση τα πραγματικά εισιτήρια
  const totalPrice = formValues.passengers.reduce((total: number, passenger: any) => {
    const ticket = ticketTypes?.find(t => t.id.toString() === passenger.ticketType);
    return total + (ticket ? ticket.price / 100 : 0);
  }, 0);

  return (
    <>
      <SEOHead 
        title="Νέα Κράτηση Εισιτηρίων - E-Argonaftis | Σύστημα Κρατήσεων Πλοίων"
        description="Δημιουργήστε νέα κράτηση εισιτηρίων πλοίου με το σύστημα E-Argonaftis. Διαχείριση επιβατών, επιλογή δρομολογίων και έκδοση εισιτηρίων online."
        keywords="νέα κράτηση εισιτηρίων, κράτηση πλοίου online, σύστημα εισιτηρίων, διαχείριση επιβατών, κρατήσεις δρομολογίων"
        canonicalUrl="https://e-argonaftis.com/dashboard/new-booking"
      />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8">
      <Card className="mb-8 max-w-5xl mx-auto shadow-xl border-0 bg-white/90 backdrop-blur-sm">
        <CardContent className="p-8">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full mb-4">
              <Plus className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">Νέα Κράτηση Εισιτηρίων</h2>
            <p className="text-slate-600 text-lg">Δημιουργήστε μια νέα κράτηση για τους πελάτες σας</p>
          </div>

          {/* Voice Commands Component */}
          <VoiceCommands 
            onVoiceCommand={handleVoiceCommand}
            isEnabled={voiceEnabled}
          />
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <FormField
                  control={form.control}
                  name="shipId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Πλοίο</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={!agencyData}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder={agencyData?.shipName || "Φόρτωση πλοίου..."} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {agencyData && (
                            <SelectItem key={agencyData.shipId} value={agencyData.shipId.toString()}>
                              {agencyData.shipName} (120 θέσεις)
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Προορισμός</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          handleDestinationOrDateChange();
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Επιλέξτε προορισμό" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {routes && routes.length > 0 ? (
                            routes.map((route: any) => (
                              <SelectItem key={route.id} value={route.id.toString()}>
                                {route.destination} - {route.description}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem value="no-routes" disabled>
                              Ο πλοιοκτήτης δεν έχει ορίσει δρομολόγια ακόμα
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="col-span-full">
                      <FormLabel>Επιλογή Ημερομηνίας</FormLabel>
                      <FullCalendar
                        selectedDate={field.value}
                        onDateSelect={(date) => {
                          field.onChange(date);
                          handleDestinationOrDateChange();
                        }}
                        routeData={form.watch("destination") ? routes?.filter((r: any) => r.id.toString() === form.watch("destination")) || [] : []}
                        availabilityData={form.watch("destination") ? availabilityData?.calendarData || {} : {}}
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <FormField
                  control={form.control}
                  name="departureTime"
                  render={({ field }) => (
                    <FormItem className="col-span-full">
                      <FormLabel>Ώρα Αναχώρησης από το Λιμάνι</FormLabel>
                      <TimePickerGrid
                        selectedTime={field.value}
                        onTimeSelect={(time) => field.onChange(time)}
                      />
                      <p className="text-sm text-slate-600 mt-2 bg-blue-50 p-2 rounded-md border border-blue-200">
                        <Info className="inline h-4 w-4 mr-1 text-blue-500" /> 
                        Ώρα προσέλευσης στο λιμάνι: <span className="font-medium text-blue-700">
                          {field.value ? 
                          (() => {
                            const [hours, minutes] = field.value.split(':');
                            const time = new Date();
                            time.setHours(Number(hours));
                            time.setMinutes(Number(minutes) - 30);
                            return time.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' });
                          })() : 
                          '-- : --'
                        }</span> (30 λεπτά νωρίτερα)
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                

              </div>
              
              {availableSeats !== null && (
                <Card className="mb-6">
                  <CardContent className="py-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <h3 className="text-lg font-medium">Διαθεσιμότητα</h3>
                        <p className="text-muted-foreground text-sm">
                          {DESTINATIONS.find(d => d.id === form.getValues("destination"))?.name} - {form.getValues("date")?.toLocaleDateString('el-GR')}
                        </p>
                      </div>
                      <Badge variant={availableSeats > 50 ? "success" : availableSeats > 20 ? "warning" : "destructive"} className="py-1 px-3 rounded-full self-start sm:self-center">
                        {availableSeats} θέσεις διαθέσιμες
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium">Στοιχεία Επιβατών</h3>
                </div>
                
                {form.getValues("passengers").map((_, index) => (
                  <PassengerForm 
                    key={index} 
                    form={form} 
                    index={index} 
                    onRemove={() => removePassenger(index)}
                    destination={form.getValues("destination")}
                    onAddPassenger={addPassenger}
                    isLastPassenger={index === form.getValues("passengers").length - 1}
                    ticketTypes={ticketTypes}
                  />
                ))}
              </div>
              
              <BookingSummary 
                destination={formValues.destination}
                date={formValues.date}
                passengers={formValues.passengers}
                totalPrice={totalPrice}
                ticketTypes={ticketTypes}
                routeName={routes && routes.length > 0 ? routes[0].name : undefined}
              />
              
              <div className="mb-6 mt-6">
                <FormField
                  control={form.control}
                  name="paymentStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Τύπος Καταχώρησης</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Επιλέξτε τύπο καταχώρησης" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="paid">Καταχώρηση και Πληρωμή</SelectItem>
                          <SelectItem value="reserved">Καταχώρηση και Δέσμευση</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-sm text-muted-foreground mt-2">
                        <Info className="inline h-4 w-4 mr-1" /> 
                        {field.value === "paid" ? 
                          "Η κράτηση θα καταχωρηθεί ως πληρωμένη" : 
                          "Η κράτηση θα καταχωρηθεί ως δεσμευμένη"}
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="flex flex-col sm:flex-row justify-end gap-4 mt-8">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => form.reset()} 
                  className="w-full sm:w-auto order-2 sm:order-1 border-slate-300 text-slate-600 hover:bg-slate-50 hover:border-slate-400 px-8 py-3"
                >
                  Ακύρωση
                </Button>
                <Button 
                  type="submit" 
                  disabled={isPending} 
                  className="w-full sm:w-auto order-1 sm:order-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 px-8 py-3"
                >
                  {isPending ? "Δημιουργία..." : "Ολοκλήρωση Κράτησης"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {showConfirmation && (
        <BookingConfirmation
          bookingNumber={bookingNumber}
          destination={form.getValues("destination")}
          date={form.getValues("date")}
          passengerCount={form.getValues("passengers").length}
          totalPrice={totalPrice}
          paymentStatus={form.getValues("paymentStatus")}
          passengers={form.getValues("passengers")}
          bookingId={undefined}
          onClose={handleCloseConfirmation}
        />
      )}
      </div>
    </>
  );
}
