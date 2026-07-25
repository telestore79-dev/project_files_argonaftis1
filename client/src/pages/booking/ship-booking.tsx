import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DatePicker } from "@/components/calendar/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Ship, CalendarIcon, Users, Trash2, Plus, ArrowLeft } from "lucide-react";

// Σχήμα για τον επιβάτη
const passengerSchema = z.object({
  fullName: z.string().min(3, { message: "Το ονοματεπώνυμο είναι υποχρεωτικό" }),
  documentId: z.string().min(3, { message: "Ο αριθμός ταυτότητας είναι υποχρεωτικός" }),
  birthYear: z.string().regex(/^\d{4}$/, { message: "Εισάγετε έγκυρο έτος γέννησης (π.χ. 1980)" }),
  phone: z.string().min(10, { message: "Εισάγετε έγκυρο τηλέφωνο" }),
  ticketType: z.enum(["regular", "reduced", "free"], {
    required_error: "Επιλέξτε τύπο εισιτηρίου",
  }),
  email: z.string().email({ message: "Εισάγετε έγκυρο email" }).optional(),
});

// Σχήμα για την κράτηση
const bookingSchema = z.object({
  shipId: z.number().min(1, { message: "Επιλέξτε πλοίο" }),
  destination: z.string().min(1, { message: "Επιλέξτε προορισμό" }),
  date: z.date({
    required_error: "Επιλέξτε ημερομηνία",
  }),
  paymentStatus: z.enum(["paid", "reserved"], {
    required_error: "Επιλέξτε κατάσταση πληρωμής",
  }),
  passengers: z.array(passengerSchema)
    .min(1, { message: "Πρέπει να προσθέσετε τουλάχιστον έναν επιβάτη" })
    .max(10, { message: "Μπορείτε να προσθέσετε έως 10 επιβάτες ανά κράτηση" }),
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export default function ShipBooking() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [match, params] = useRoute("/booking/ship/:id");
  const shipId = match ? parseInt(params.id) : 1; // Προεπιλεγμένο shipId = 1 αν δεν υπάρχει στην URL
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Παράδειγμα δεδομένων πλοίου (σε πραγματική υλοποίηση θα έρχονταν από το API)
  const ship = {
    id: 1,
    name: "E-Argonaftis I",
    capacity: 255,
    description: "Το κύριο πλοίο του στόλου για τη γραμμή Πευκί - Σκιάθος - Σκόπελος - Αλόννησος",
  };

  // Διαθέσιμοι προορισμοί
  const destinations = [
    { id: "skiathos", name: "Σκιάθος", price: 25, reducedPrice: 12 },
    { id: "skopelos", name: "Σκόπελος", price: 30, reducedPrice: 15 },
    { id: "alonnisos", name: "Αλόννησος", price: 35, reducedPrice: 17 },
  ];

  // Initialize form
  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      shipId: shipId,
      destination: "",
      date: undefined,
      paymentStatus: "paid",
      passengers: [
        {
          fullName: "",
          documentId: "",
          birthYear: "",
          phone: "",
          ticketType: "regular",
          email: "",
        },
      ],
    },
  });

  // Χρησιμοποιούμε το fieldArray για τους επιβάτες
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "passengers",
  });

  // Παρακολουθούμε τις αλλαγές στο destination και date για τον έλεγχο διαθεσιμότητας
  const selectedDestination = form.watch("destination");
  const selectedDate = form.watch("date");

  // Προσθήκη νέου επιβάτη
  const handleAddPassenger = () => {
    append({
      fullName: "",
      documentId: "",
      birthYear: "",
      phone: "",
      ticketType: "regular",
      email: "",
    });
  };

  // Υποβολή φόρμας
  const onSubmit = async (data: BookingFormValues) => {
    setIsSubmitting(true);

    try {
      // Δοκιμαστικά δεδομένα - στην πραγματικότητα θα υπήρχε κλήση API
      console.log("Υποβάλλονται τα στοιχεία κράτησης:", data);
      
      // Εμφάνιση toast επιτυχίας
      toast({
        title: "Η κράτηση καταχωρήθηκε!",
        description: `Επιτυχής κράτηση για ${data.passengers.length} επιβάτες προς ${
          destinations.find(d => d.id === data.destination)?.name
        } στις ${data.date?.toLocaleDateString("el-GR")}.`,
      });
      
      // Προσομοίωση επιτυχούς κράτησης
      setTimeout(() => {
        // Ανακατεύθυνση στο ιστορικό κρατήσεων
        setLocation("/dashboard/booking-history");
      }, 2000);
    } catch (error) {
      console.error("Σφάλμα κατά την υποβολή:", error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Υπήρξε ένα πρόβλημα κατά την υποβολή της κράτησης. Παρακαλώ δοκιμάστε ξανά.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Υπολογισμός συνολικού κόστους
  const calculateTotalPrice = () => {
    if (!selectedDestination) return 0;
    
    const destination = destinations.find(d => d.id === selectedDestination);
    if (!destination) return 0;
    
    return form.getValues().passengers.reduce((total, passenger) => {
      if (passenger.ticketType === "regular") {
        return total + destination.price;
      } else if (passenger.ticketType === "reduced") {
        return total + destination.reducedPrice;
      }
      return total; // free tickets
    }, 0);
  };

  // Απαγόρευση επιλογής προηγούμενων ημερομηνιών
  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container max-w-5xl py-10">
        <Button 
          variant="outline" 
          className="mb-6"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Επιστροφή
        </Button>
        
        <div className="flex items-center gap-3 mb-6">
          <Ship className="h-10 w-10" />
          <div>
            <h1 className="text-3xl font-bold">{ship.name}</h1>
            <p className="text-muted-foreground">{ship.description}</p>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Νέα Κράτηση Εισιτηρίων</CardTitle>
            <CardDescription>
              Συμπληρώστε τη φόρμα για να κάνετε κράτηση εισιτηρίων για το πλοίο {ship.name}.
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Προορισμός */}
                  <FormField
                    control={form.control}
                    name="destination"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Προορισμός</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Επιλέξτε προορισμό" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {destinations.map((destination) => (
                              <SelectItem key={destination.id} value={destination.id}>
                                {destination.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Ημερομηνία */}
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Ημερομηνία</FormLabel>
                        <div className="relative">
                          <Input
                            type="date"
                            value={field.value ? field.value.toISOString().split('T')[0] : ''}
                            onChange={(e) => {
                              const date = e.target.value ? new Date(e.target.value) : undefined;
                              field.onChange(date);
                            }}
                            className="w-full"
                          />
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Κατάσταση πληρωμής */}
                  <FormField
                    control={form.control}
                    name="paymentStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Κατάσταση Πληρωμής</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Επιλέξτε κατάσταση" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="paid">Πληρωμένο</SelectItem>
                            <SelectItem value="reserved">Κράτηση</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">Επιβάτες</h3>
                    {fields.length < 10 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddPassenger}
                        className={fields.length < 9 ? "hidden" : ""}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Προσθήκη Επιβάτη
                      </Button>
                    )}
                  </div>
                  
                  {fields.map((field, index) => (
                    <div key={field.id} className="p-4 border rounded-lg bg-muted/10">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-medium flex items-center">
                          <Users className="h-4 w-4 mr-2" />
                          Επιβάτης {index + 1}
                        </h4>
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => remove(index)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Αφαίρεση
                          </Button>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Ονοματεπώνυμο */}
                        <FormField
                          control={form.control}
                          name={`passengers.${index}.fullName`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Ονοματεπώνυμο</FormLabel>
                              <FormControl>
                                <Input placeholder="π.χ. Γιώργος Παπαδόπουλος" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Αριθμός Ταυτότητας */}
                        <FormField
                          control={form.control}
                          name={`passengers.${index}.documentId`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Αριθμός Ταυτότητας</FormLabel>
                              <FormControl>
                                <Input placeholder="π.χ. ΑΒ123456" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Έτος Γέννησης */}
                        <FormField
                          control={form.control}
                          name={`passengers.${index}.birthYear`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Έτος Γέννησης</FormLabel>
                              <FormControl>
                                <Input placeholder="π.χ. 1980" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Τηλέφωνο */}
                        <FormField
                          control={form.control}
                          name={`passengers.${index}.phone`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Τηλέφωνο</FormLabel>
                              <FormControl>
                                <Input placeholder="π.χ. 6912345678" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Τύπος Εισιτηρίου */}
                        <FormField
                          control={form.control}
                          name={`passengers.${index}.ticketType`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Τύπος Εισιτηρίου</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Επιλέξτε τύπο" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="regular">Κανονικό</SelectItem>
                                  <SelectItem value="reduced">Μειωμένο (4-14 ετών)</SelectItem>
                                  <SelectItem value="free">Δωρεάν (κάτω των 4 ετών)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        {/* Email (προαιρετικό) */}
                        <FormField
                          control={form.control}
                          name={`passengers.${index}.email`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email (προαιρετικό)</FormLabel>
                              <FormControl>
                                <Input placeholder="π.χ. example@gmail.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  ))}
                  
                  {fields.length < 10 && fields.length > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddPassenger}
                      className="w-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Προσθήκη Επιβάτη
                    </Button>
                  )}
                </div>
                
                <div className="border-t pt-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <p className="text-lg">
                        <span className="font-semibold">Συνολικό κόστος:</span>{" "}
                        <span className="text-xl font-bold">{calculateTotalPrice()}€</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Για {fields.length} επιβάτ{fields.length === 1 ? "η" : "ες"}
                      </p>
                    </div>
                    
                    <Button type="submit" size="lg" disabled={isSubmitting}>
                      {isSubmitting ? "Υποβολή..." : "Ολοκλήρωση Κράτησης"}
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}