import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Sailboat } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

// Σχήμα επικύρωσης για την φόρμα εγγραφής πρακτορείου
const agencyRegistrationSchema = z.object({
  name: z.string().min(2, { message: "Το όνομα πρακτορείου πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }),
  phone: z.string().min(10, { message: "Εισάγετε ένα έγκυρο αριθμό τηλεφώνου" }),
  address: z.string().min(5, { message: "Η διεύθυνση είναι πολύ σύντομη" }),
  city: z.string().min(2, { message: "Εισάγετε μια έγκυρη πόλη" }),
  taxId: z.string().min(9, { message: "Εισάγετε ένα έγκυρο ΑΦΜ" }),
  description: z.string().max(500, { message: "Η περιγραφή δεν μπορεί να υπερβαίνει τους 500 χαρακτήρες" }).optional(),
  adminName: z.string().min(2, { message: "Το όνομα διαχειριστή πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }),
  adminEmail: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email για τον διαχειριστή" }),
  adminPassword: z.string().min(6, { message: "Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες" }),
  adminPasswordConfirm: z.string().min(6, { message: "Ο κωδικός επιβεβαίωσης πρέπει να έχει τουλάχιστον 6 χαρακτήρες" }),
}).refine(data => data.adminPassword === data.adminPasswordConfirm, {
  message: "Οι κωδικοί δεν ταιριάζουν",
  path: ["adminPasswordConfirm"],
});

type AgencyRegistrationFormValues = z.infer<typeof agencyRegistrationSchema>;

export default function AgencyRegistration() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Φόρμα εγγραφής πρακτορείου
  const form = useForm<AgencyRegistrationFormValues>({
    resolver: zodResolver(agencyRegistrationSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      taxId: "",
      description: "",
      adminName: "",
      adminEmail: "",
      adminPassword: "",
      adminPasswordConfirm: "",
    },
  });
  
  // Διαχείριση υποβολής της φόρμας
  const onSubmit = async (data: AgencyRegistrationFormValues) => {
    setIsSubmitting(true);
    
    try {
      // Κλήση του API για εγγραφή του πρακτορείου
      await apiRequest("/api/register-agency", "POST", {
        agency: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          city: data.city,
          taxId: data.taxId,
          description: data.description || "",
        },
        admin: {
          name: data.adminName,
          email: data.adminEmail,
          password: data.adminPassword,
        }
      });
      
      // Εμφάνιση μηνύματος επιτυχίας
      toast({
        title: "Επιτυχής εγγραφή",
        description: "Το πρακτορείο σας δημιουργήθηκε επιτυχώς. Μπορείτε να συνδεθείτε τώρα.",
        variant: "default",
      });
      
      // Ανακατεύθυνση στην σελίδα σύνδεσης
      setLocation("/api/login");
    } catch (error: any) {
      // Εμφάνιση μηνύματος σφάλματος
      toast({
        title: "Σφάλμα εγγραφής",
        description: error.message || "Παρουσιάστηκε σφάλμα κατά την εγγραφή του πρακτορείου.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 py-12 px-4">
      <div className="max-w-2xl w-full space-y-8">
        <div className="flex flex-col items-center">
          <div className="flex items-center justify-center">
            <Sailboat className="h-12 w-12 text-primary mb-1" />
          </div>
          <h2 className="mt-2 text-center text-3xl font-bold tracking-tight text-primary">
            Εγγραφή Νέου Πρακτορείου
          </h2>
          <p className="mt-2 text-center text-muted-foreground">
            Συμπληρώστε την παρακάτω φόρμα για να δημιουργήσετε ένα λογαριασμό για το πρακτορείο σας
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Στοιχεία Πρακτορείου</CardTitle>
            <CardDescription>
              Εισάγετε τα στοιχεία του πρακτορείου σας
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Όνομα Πρακτορείου</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Όνομα πρακτορείου" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Πρακτορείου</FormLabel>
                            <FormControl>
                              <Input {...field} type="email" placeholder="info@example.com" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Τηλέφωνο</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Τηλέφωνο επικοινωνίας" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="taxId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ΑΦΜ</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="ΑΦΜ πρακτορείου" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Διεύθυνση</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Διεύθυνση πρακτορείου" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Πόλη</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Πόλη" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Περιγραφή</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="Περιγραφή του πρακτορείου σας" 
                              className="min-h-[100px]"
                            />
                          </FormControl>
                          <FormDescription>
                            Σύντομη περιγραφή του πρακτορείου σας (προαιρετικό)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="border-t pt-6">
                    <h3 className="text-lg font-medium mb-4">Στοιχεία Διαχειριστή</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="adminName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Όνομα Διαχειριστή</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Όνομα διαχειριστή" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="adminEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Διαχειριστή</FormLabel>
                            <FormControl>
                              <Input {...field} type="email" placeholder="admin@example.com" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="adminPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Κωδικός</FormLabel>
                            <FormControl>
                              <Input {...field} type="password" placeholder="Κωδικός πρόσβασης" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="adminPasswordConfirm"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Επιβεβαίωση Κωδικού</FormLabel>
                            <FormControl>
                              <Input {...field} type="password" placeholder="Επιβεβαίωση κωδικού" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-between items-center pt-4">
                  <Button type="button" variant="outline" onClick={() => setLocation("/api/login")}>
                    Επιστροφή στη σύνδεση
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Εγγραφή Πρακτορείου
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}