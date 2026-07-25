import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Shield, Lock, Eye, EyeOff, Home } from "lucide-react";

const adminLoginSchema = z.object({
  username: z.string().min(1, "Το όνομα χρήστη είναι υποχρεωτικό"),
  password: z.string().min(1, "Ο κωδικός πρόσβασης είναι υποχρεωτικός"),
});

type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

export default function AdminLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = async (data: AdminLoginFormValues) => {
    if (attempts >= 3) {
      setError("Πάρα πολλές αποτυχημένες προσπάθειες. Παρακαλώ επικοινωνήστε με τον διαχειριστή.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Προσωρινός έλεγχος με τα στοιχεία που δώσατε
      if (data.username === "petros" && data.password === "petros1") {
        toast({
          title: "Επιτυχής Σύνδεση",
          description: "Καλώς ήρθατε στο πάνελ διαχείρισης",
        });
        
        // Αποθήκευση session για admin
        sessionStorage.setItem("admin_session", "true");
        sessionStorage.setItem("admin_user", "petros");
        sessionStorage.setItem("admin_login_time", new Date().getTime().toString());
        
        setLocation("/admin/dashboard");
      } else {
        setAttempts(prev => prev + 1);
        setError("Λάθος στοιχεία σύνδεσης. Παρακαλώ δοκιμάστε ξανά.");
        
        if (attempts >= 2) {
          setError("Τελευταία προσπάθεια! Μετά από αυτή θα κλειδωθεί η πρόσβαση.");
        }
      }
    } catch (err) {
      setError("Σφάλμα κατά τη σύνδεση. Παρακαλώ δοκιμάστε ξανά.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-2 border-blue-200 shadow-2xl">
          <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
            <div className="flex justify-center mb-4">
              <div className="bg-white/20 p-3 rounded-full">
                <Shield className="h-8 w-8" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">Σύνδεση Υπερ-Διαχειριστή</CardTitle>
            <CardDescription className="text-blue-100">
              Πρόσβαση με υψηλό βαθμό ασφάλειας
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        Όνομα Χρήστη
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Εισάγετε το όνομα χρήστη"
                          autoComplete="username"
                          disabled={attempts >= 3}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        Κωδικός Πρόσβασης
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type={showPassword ? "text" : "password"}
                            placeholder="Εισάγετε τον κωδικό πρόσβασης"
                            autoComplete="current-password"
                            disabled={attempts >= 3}
                            {...field} 
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                            disabled={attempts >= 3}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="text-sm text-muted-foreground text-center">
                  Προσπάθειες: {attempts}/3
                </div>

                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  disabled={isLoading || attempts >= 3}
                >
                  {isLoading ? "Γίνεται σύνδεση..." : "Σύνδεση"}
                </Button>
              </form>
            </Form>

            <div className="mt-6 space-y-4">
              <div className="w-full">
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  onClick={() => setLocation("/")}
                  className="w-full bg-white/10 border-blue-300 text-blue-300 hover:bg-blue-50/20 hover:text-blue-200 hover:border-blue-200 font-medium"
                >
                  <Home className="h-5 w-5 mr-2" />
                  Επιστροφή στην Αρχική Σελίδα
                </Button>
              </div>
              <div className="pt-4 border-t border-white/20 text-center">
                <p className="text-xs text-blue-100">
                  🔒 Ασφαλής σύνδεση με κρυπτογράφηση
                </p>
                <p className="text-xs text-blue-100 mt-1">
                  Αργοναύτης - Σύστημα Διαχείρισης
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}