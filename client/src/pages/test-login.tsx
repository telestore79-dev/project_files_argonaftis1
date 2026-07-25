import { useState } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

export default function TestLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await apiRequest("/api/login-test", "POST", { username, password });

      // Επαναφόρτωση των δεδομένων του χρήστη
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      // Περιμένουμε λίγο για να ενημερωθεί το session
      await new Promise(resolve => setTimeout(resolve, 500));

      toast({
        title: "Επιτυχής σύνδεση",
        description: "Γίνεται ανακατεύθυνση στον πίνακα ελέγχου...",
      });

      // Ανακατεύθυνση στον πίνακα ελέγχου
      setLocation("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Σφάλμα σύνδεσης",
        description: "Μη έγκυρο όνομα χρήστη ή κωδικός πρόσβασης",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await apiRequest("/api/register-test-agency", "POST", {
        agencyName: username,
        username,
        password
      });

      toast({
        title: "Επιτυχής εγγραφή",
        description: "Το πρακτορείο δημιουργήθηκε επιτυχώς. Μπορείτε να συνδεθείτε τώρα."
      });
    } catch (error) {
      console.error("Registration error:", error);
      toast({
        title: "Σφάλμα εγγραφής",
        description: "Δεν ήταν δυνατή η δημιουργία του πρακτορείου. Παρακαλώ προσπαθήστε ξανά.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-1 flex items-center justify-center p-4 bg-muted/50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Σύνδεση Πρακτορείου (Test)</CardTitle>
            <CardDescription>
              Εισάγετε τα στοιχεία σας για να συνδεθείτε στο σύστημα
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Όνομα χρήστη</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="π.χ. praktor1"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Κωδικός πρόσβασης</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Κωδικός πρόσβασης"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Σύνδεση..." : "Σύνδεση"}
              </Button>
              
              <div className="mt-4 text-center">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleRegister}
                  disabled={isLoading}
                >
                  Δημιουργία Πρακτορείου (Test)
                </Button>
              </div>
              
              <div className="mt-4 text-center">
                <Button 
                  type="button" 
                  variant="link" 
                  asChild
                >
                  <a href="/api/login">Σύνδεση με Replit</a>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}