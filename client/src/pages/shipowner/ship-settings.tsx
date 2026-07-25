import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Ship, 
  Save, 
  ArrowLeft,
  Users,
  Settings,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

// Schema για τη φόρμα ρύθμισης πλοίου
const shipSettingsSchema = z.object({
  name: z.string().min(2, "Το όνομα πρέπει να έχει τουλάχιστον 2 χαρακτήρες"),
  capacity: z.number().min(10, "Η χωρητικότητα πρέπει να είναι τουλάχιστον 10 θέσεις").max(500, "Η χωρητικότητα δεν μπορεί να υπερβαίνει τις 500 θέσεις"),
  description: z.string().optional(),
  isActive: z.boolean(),
  // Νέα πεδία
  shipType: z.enum(["ferry", "catamaran", "speedboat"], {
    errorMap: () => ({ message: "Επιλέξτε έγκυρο τύπο πλοίου" })
  }),
  yearBuilt: z.number().min(1950, "Το έτος κατασκευής πρέπει να είναι μετά το 1950").max(new Date().getFullYear(), "Το έτος κατασκευής δεν μπορεί να είναι μελλοντικό").optional(),
  imoNumber: z.string().optional(),
  length: z.number().min(5, "Το μήκος πρέπει να είναι τουλάχιστον 5 μέτρα").max(200, "Το μήκος δεν μπορεί να υπερβαίνει τα 200 μέτρα").optional(),
  width: z.number().min(2, "Το πλάτος πρέπει να είναι τουλάχιστον 2 μέτρα").max(50, "Το πλάτος δεν μπορεί να υπερβαίνει τα 50 μέτρα").optional(),
});

type ShipSettingsFormValues = z.infer<typeof shipSettingsSchema>;

interface Ship {
  id: number;
  name: string;
  capacity: number;
  description: string | null;
  isActive: boolean;
  shipownerId: number;
}

export default function ShipSettings() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Παίρνουμε το shipowner ID από το URL ή το session
  const [shipownerId] = useState<number>(10); // ΣΤΕΦΑΝΗΣ shipownerId
  
  // Φόρτωση στοιχείων πλοίου
  const { data: ships, isLoading } = useQuery({
    queryKey: ['/api/ships/by-shipowner', shipownerId],
    queryFn: () => fetch(`/api/ships/by-shipowner/${shipownerId}`).then(res => res.json()),
  });

  // Παίρνουμε το πρώτο πλοίο (ΑΡΓΩ)
  const ship = ships?.[0] as Ship | undefined;

  const form = useForm<ShipSettingsFormValues>({
    resolver: zodResolver(shipSettingsSchema),
    defaultValues: {
      name: "",
      capacity: 255,
      description: "",
      isActive: true,
      shipType: "ferry",
      yearBuilt: undefined,
      imoNumber: "",
      length: undefined,
      width: undefined,
    },
  });

  // Ενημέρωση των default values όταν φορτώνεται το πλοίο
  useEffect(() => {
    if (ship) {
      form.reset({
        name: ship.name || "",
        capacity: ship.capacity || 255,
        description: ship.description || "",
        isActive: ship.isActive ?? true,
        shipType: (ship as any).shipType || "ferry",
        yearBuilt: (ship as any).yearBuilt || undefined,
        imoNumber: (ship as any).imoNumber || "",
        length: (ship as any).length || undefined,
        width: (ship as any).width || undefined,
      });
    }
  }, [ship, form]);

  // Mutation για ενημέρωση πλοίου
  const updateShipMutation = useMutation({
    mutationFn: async (data: ShipSettingsFormValues) => {
      if (!ship) throw new Error("Δεν βρέθηκε πλοίο");
      
      const response = await apiRequest("PUT", `/api/ships/${ship.id}`, data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Σφάλμα ενημέρωσης");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχής ενημέρωση!",
        description: "Τα στοιχεία του πλοίου ενημερώθηκαν επιτυχώς.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ships/by-shipowner', shipownerId] });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: error.message || "Αποτυχία ενημέρωσης στοιχείων",
      });
    },
  });

  const onSubmit = (data: ShipSettingsFormValues) => {
    updateShipMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Ship className="h-12 w-12 mx-auto mb-4 animate-spin text-primary" />
          <p>Φόρτωση στοιχείων πλοίου...</p>
        </div>
      </div>
    );
  }

  if (!ship) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-500" />
              Δεν βρέθηκε πλοίο
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Δεν έχετε καταχωρημένο πλοίο ακόμα. Θα χρειαστεί να δημιουργήσετε ένα πρώτα.
            </p>
            <Button onClick={() => setLocation("/shipowner-management")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Επιστροφή στο Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/ship-settings"
        shipownerName="Πλοιοκτήτης"
        subscriptionPackage="recommended"
      />
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={() => setLocation("/shipowner-management")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Επιστροφή
              </Button>
              <div className="flex items-center gap-2">
                <Ship className="h-6 w-6 text-primary" />
                <h1 className="text-2xl font-bold">Ρυθμίσεις Πλοίου</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {ship.isActive ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm font-medium text-green-600">Ενεργό</span>
                </>
              ) : (
                <>
                  <AlertCircle className="h-5 w-5 text-yellow-500" />
                  <span className="text-sm font-medium text-yellow-600">Ανενεργό</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Περιεχόμενο with Navigation Spacing */}
      <div className="lg:ml-80 container mx-auto px-4 py-8 transition-all duration-300">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Στοιχεία Πλοίου: {ship.name}
              </CardTitle>
              <CardDescription>
                Διαχειριστείτε τα βασικά στοιχεία και τις ρυθμίσεις του πλοίου σας
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Όνομα Πλοίου */}
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Όνομα Πλοίου</FormLabel>
                        <FormControl>
                          <Input placeholder="π.χ. e-Argonaftis" {...field} />
                        </FormControl>
                        <FormDescription>
                          Το επίσημο όνομα του πλοίου όπως θα εμφανίζεται στα εισιτήρια
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Χωρητικότητα */}
                  <FormField
                    control={form.control}
                    name="capacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Χωρητικότητα (Θέσεις)
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="255" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormDescription>
                          Συνολικός αριθμός διαθέσιμων θέσεων για επιβάτες (10-500)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Τύπος Πλοίου */}
                  <FormField
                    control={form.control}
                    name="shipType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Τύπος Πλοίου</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Επιλέξτε τύπο πλοίου" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ferry">🚢 Ferry</SelectItem>
                            <SelectItem value="catamaran">⛵ Καταμαράν</SelectItem>
                            <SelectItem value="speedboat">🚤 Ταχύπλοο</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Κατηγορία και τύπος του πλοίου σας
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Έτος Κατασκευής και IMO */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="yearBuilt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Έτος Κατασκευής</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="π.χ. 2010" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                            />
                          </FormControl>
                          <FormDescription>
                            Έτος που κατασκευάστηκε το πλοίο
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="imoNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>IMO Αριθμός</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="π.χ. IMO 1234567" 
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            Διεθνής αριθμός αναγνώρισης (προαιρετικό)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Διαστάσεις */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="length"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Μήκος (μέτρα)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.1"
                              placeholder="π.χ. 25.5" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                            />
                          </FormControl>
                          <FormDescription>
                            Συνολικό μήκος πλοίου σε μέτρα
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="width"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Πλάτος (μέτρα)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.1"
                              placeholder="π.χ. 8.2" 
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                            />
                          </FormControl>
                          <FormDescription>
                            Μέγιστο πλάτος πλοίου σε μέτρα
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Περιγραφή */}
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Περιγραφή Πλοίου</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Περιγράψτε τα χαρακτηριστικά και τις υπηρεσίες του πλοίου..."
                            className="min-h-[100px]"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription>
                          Προαιρετική περιγραφή που θα βοηθήσει τους επιβάτες να γνωρίσουν το πλοίο
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Κατάσταση Πλοίου */}
                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">
                            Ενεργό Πλοίο
                          </FormLabel>
                          <FormDescription>
                            Όταν είναι ενεργοποιημένο, το πλοίο δέχεται κρατήσεις
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  {/* Κουμπιά */}
                  <div className="flex gap-4 pt-4">
                    <Button
                      type="submit"
                      disabled={updateShipMutation.isPending}
                      className="flex-1"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {updateShipMutation.isPending ? "Αποθήκευση..." : "Αποθήκευση Αλλαγών"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLocation("/shipowner-management")}
                    >
                      Ακύρωση
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Πληροφορίες Συστήματος */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Πληροφορίες Συστήματος</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">ID Πλοίου:</span>
                  <span className="ml-2 text-muted-foreground">#{ship.id}</span>
                </div>
                <div>
                  <span className="font-medium">Τρέχουσα Χωρητικότητα:</span>
                  <span className="ml-2 text-muted-foreground">{ship.capacity} θέσεις</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}