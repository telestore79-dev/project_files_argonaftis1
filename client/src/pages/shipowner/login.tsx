import { useState } from "react";
import { useLocation } from "wouter";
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
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Ship, Lock, Mail } from "lucide-react";

// Δημιουργούμε το schema για τη φόρμα σύνδεσης πλοιοκτήτη
const shipownerLoginSchema = z.object({
  email: z.string().email({ message: "Παρακαλώ εισάγετε μια έγκυρη διεύθυνση email" }),
  password: z.string().min(6, { message: "Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες" }),
  rememberMe: z.boolean().optional(),
});

type ShipownerLoginFormValues = z.infer<typeof shipownerLoginSchema>;

export default function ShipownerLogin() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<ShipownerLoginFormValues>({
    resolver: zodResolver(shipownerLoginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (data: ShipownerLoginFormValues) => {
    setIsSubmitting(true);
    try {
      console.log("🚀 Sending login request...");
      const response = await fetch("/api/shipowner-login-direct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password
        })
      });

      console.log("📨 Response received:", response.status, response.statusText);
      
      // Έλεγχος αν η απάντηση είναι JSON
      const contentType = response.headers.get("content-type");
      console.log("📋 Content-Type:", contentType);
      
      const responseText = await response.text();
      console.log("📄 Raw response:", responseText);
      
      if (!contentType || !contentType.includes("application/json")) {
        console.log("❌ Invalid content type");
        throw new Error("Σφάλμα server - μη έγκυρη απάντηση");
      }

      let result;
      try {
        result = JSON.parse(responseText);
        console.log("✅ Parsed JSON:", result);
      } catch (parseError) {
        console.log("❌ JSON parse error:", parseError);
        throw new Error("Σφάλμα ανάλυσης απάντησης server");
      }

      if (response.ok) {
        // Αποθήκευση του session στο sessionStorage
        const sessionData = {
          shipownerId: result.shipownerId,
          userId: result.userId,
          loginTime: new Date().toISOString()
        };
        sessionStorage.setItem('shipowner_session', JSON.stringify(sessionData));
        console.log('Session saved:', sessionData);
        
        toast({
          title: "Επιτυχής σύνδεση!",
          description: "Συνδεθήκατε επιτυχώς στο λογαριασμό σας.",
        });
        
        // Ανακατεύθυνση στο dashboard πλοιοκτήτη
        setLocation(`/shipowner/dashboard`);
      } else {
        const error = await response.json();
        throw new Error(error.message || "Σφάλμα σύνδεσης");
      }
      
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: error.message || "Λάθος email ή κωδικός πρόσβασης. Παρακαλώ δοκιμάστε ξανά.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container max-w-md py-10 flex items-center justify-center">
        <Card className="w-full">
          <CardHeader className="space-y-1">
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Ship className="h-6 w-6 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center">Σύνδεση Πλοιοκτήτη</CardTitle>
            <CardDescription className="text-center">
              Συνδεθείτε στο λογαριασμό σας για να διαχειριστείτε τα πλοία και τις κρατήσεις σας
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <div className="flex items-center">
                          <Mail className="w-4 h-4 mr-2 text-muted-foreground" />
                          <Input type="email" placeholder="example@company.com" {...field} />
                        </div>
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
                      <FormLabel>Κωδικός πρόσβασης</FormLabel>
                      <FormControl>
                        <div className="flex items-center">
                          <Lock className="w-4 h-4 mr-2 text-muted-foreground" />
                          <Input type="password" placeholder="••••••••" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="flex items-center justify-between">
                  <FormField
                    control={form.control}
                    name="rememberMe"
                    render={({ field }) => (
                      <FormItem className="flex items-center space-x-2 space-y-0">
                        <FormControl>
                          <Checkbox 
                            checked={field.value} 
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <FormLabel className="text-sm font-normal cursor-pointer">
                          Να με θυμάσαι
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                  
                  <Button variant="link" className="p-0 text-sm font-normal h-auto">
                    Ξεχάσατε τον κωδικό;
                  </Button>
                </div>
                
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? "Σύνδεση..." : "Σύνδεση"}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 border-t pt-4">
            <div className="text-sm text-center text-muted-foreground">
              Δεν έχετε λογαριασμό; <Button variant="link" className="p-0 h-auto" onClick={() => setLocation("/shipowner-registration")}>Εγγραφείτε εδώ</Button>
            </div>
          </CardFooter>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}