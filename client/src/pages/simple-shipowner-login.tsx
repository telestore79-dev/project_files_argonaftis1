import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Anchor, Lock, Mail } from "lucide-react";

export default function SimpleShipownerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      console.log("=== LOGIN ATTEMPT START ===");
      console.log("Email:", email);
      console.log("Password:", password);
      
      const response = await fetch("/api/shipowner-login-direct", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      console.log("Response received:", response);
      console.log("Status:", response.status);
      console.log("Status Text:", response.statusText);
      console.log("Headers:", Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        console.log("Response not OK, status:", response.status);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const responseText = await response.text();
      console.log("Raw response text:", responseText);

      if (!responseText) {
        throw new Error("Empty response from server");
      }

      let result;
      try {
        result = JSON.parse(responseText);
        console.log("Parsed JSON:", result);
      } catch (parseError) {
        console.error("JSON parse error:", parseError);
        throw new Error("Invalid JSON response from server");
      }
        
      if (result.success && result.shipownerId) {
        console.log("Login successful, redirecting...");
        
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
        
        setLocation(`/shipowner/dashboard`);
      } else {
        console.log("Invalid response structure:", result);
        throw new Error("Μη έγκυρη απάντηση από τον server");
      }
      
    } catch (error: any) {
      console.error("=== LOGIN ERROR ===", error);
      console.error("Error type:", typeof error);
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      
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
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-2">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
              <Anchor className="h-6 w-6 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center">Σύνδεση Πλοιοκτήτη</CardTitle>
          <CardDescription className="text-center">
            Συνδεθείτε στο λογαριασμό σας για να διαχειριστείτε τα πλοία και τις κρατήσεις σας
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <div className="flex items-center">
                <Mail className="w-4 h-4 mr-2 text-muted-foreground" />
                <Input 
                  type="email" 
                  placeholder="Εισάγετε το email σας" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Κωδικός πρόσβασης</label>
              <div className="flex items-center">
                <Lock className="w-4 h-4 mr-2 text-muted-foreground" />
                <Input 
                  type="password" 
                  placeholder="Εισάγετε τον κωδικό σας" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? "Σύνδεση..." : "Σύνδεση"}
            </Button>
          </form>
          
          <div className="mt-4 space-y-3">
            <div className="text-center">
              <a href="/forgot-password" className="text-sm text-primary hover:underline">
                Ξεχάσατε τον κωδικό σας;
              </a>
            </div>
            
            <div className="text-center text-sm text-muted-foreground">
              <p>Δεν έχετε λογαριασμό;</p>
              <div className="flex flex-col gap-2 mt-2">
                <a href="/shipowner-registration" className="text-primary hover:underline">
                  Κάντε εγγραφή εδώ
                </a>
                <span className="text-xs">ή</span>
                <span className="text-xs">
                  Επικοινωνήστε με τη διαχείριση για εγγραφή
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}