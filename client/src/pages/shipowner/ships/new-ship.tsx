import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useForm } from "react-hook-form";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Anchor, Ship, FileImage, Users, Info } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";

// Δημιουργούμε το schema για τη φόρμα εγγραφής πλοίου
const shipRegistrationSchema = z.object({
  shipownerId: z.number().min(1, { message: "Απαιτείται έγκυρο ID πλοιοκτήτη" }),
  name: z.string().min(3, { message: "Το όνομα είναι υποχρεωτικό και πρέπει να έχει τουλάχιστον 3 χαρακτήρες" }),
  capacity: z.number().min(1, { message: "Η χωρητικότητα είναι υποχρεωτική και πρέπει να είναι τουλάχιστον 1" }).max(1000, { message: "Η χωρητικότητα δεν μπορεί να υπερβεί τους 1000 επιβάτες" }),
  description: z.string().optional(),
  imageUrl: z.string().url({ message: "Παρακαλώ εισάγετε ένα έγκυρο URL εικόνας" }).optional(),
});

type ShipRegistrationFormValues = z.infer<typeof shipRegistrationSchema>;

export default function NewShipRegistration() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    } else if (!isLoading && isAuthenticated && user?.role !== "admin") {
      // Προσωρινά επιτρέπουμε μόνο admin, στο μέλλον θα προσθέσουμε ρόλο "owner"
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, user, setLocation]);

  const form = useForm<ShipRegistrationFormValues>({
    resolver: zodResolver(shipRegistrationSchema),
    defaultValues: {
      shipownerId: 1, // Προσωρινά θα χρησιμοποιούμε το ID 1 για τον πλοιοκτήτη
      name: "",
      capacity: 255,
      description: "",
      imageUrl: "",
    },
  });

  const onSubmit = async (data: ShipRegistrationFormValues) => {
    setIsSubmitting(true);
    try {
      await apiRequest("/api/ships", "POST", data);
      
      toast({
        title: "Επιτυχία!",
        description: "Το πλοίο καταχωρήθηκε επιτυχώς στο σύστημα.",
      });
      
      // Ανακατεύθυνση στη σελίδα διαχείρισης πλοίων
      setTimeout(() => {
        setLocation("/shipowner/ships");
      }, 2000);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Υπήρξε ένα πρόβλημα κατά την υποβολή της φόρμας. Παρακαλώ δοκιμάστε ξανά.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Φόρτωση...</div>;
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 container max-w-4xl py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center">
            <Ship className="mr-2 h-6 w-6" />
            Καταχώρηση Νέου Πλοίου
          </h1>
          <p className="text-muted-foreground">
            Συμπληρώστε την παρακάτω φόρμα για να καταχωρήσετε ένα νέο πλοίο στο σύστημα.
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Στοιχεία Πλοίου</CardTitle>
            <CardDescription>
              Συμπληρώστε τα στοιχεία του πλοίου που θέλετε να καταχωρήσετε.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Όνομα Πλοίου</FormLabel>
                      <FormControl>
                        <div className="flex items-center">
                          <Ship className="w-4 h-4 mr-2 text-muted-foreground" />
                          <Input placeholder="Όνομα πλοίου" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="capacity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Χωρητικότητα Επιβατών</FormLabel>
                      <FormControl>
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-2 text-muted-foreground" />
                          <Input 
                            type="number" 
                            placeholder="Αριθμός επιβατών" 
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Περιγραφή Πλοίου</FormLabel>
                      <FormControl>
                        <div className="flex items-start">
                          <Info className="w-4 h-4 mr-2 mt-2 text-muted-foreground" />
                          <Textarea 
                            placeholder="Περιγράψτε το πλοίο (υπηρεσίες, εγκαταστάσεις, κλπ.)"
                            {...field}
                            rows={4}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>URL Εικόνας Πλοίου</FormLabel>
                      <FormControl>
                        <div className="flex items-center">
                          <FileImage className="w-4 h-4 mr-2 text-muted-foreground" />
                          <Input placeholder="https://example.com/image.jpg" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="mr-2"
                    onClick={() => setLocation("/shipowner/ships")}
                  >
                    Ακύρωση
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Υποβολή..." : "Καταχώρηση Πλοίου"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}