import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Mail, Send, CheckCircle } from "lucide-react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/shipowner-auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setEmailSent(true);
        toast({
          title: "Email στάλθηκε επιτυχώς!",
          description: "Ελέγξτε τα εισερχόμενά σας για οδηγίες επαναφοράς κωδικού.",
        });
      } else {
        const error = await response.json();
        throw new Error(error.message || "Σφάλμα κατά την αποστολή email");
      }
      
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: error.message || "Δεν βρέθηκε λογαριασμός με αυτό το email.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl">Email Στάλθηκε!</CardTitle>
            <CardDescription>
              Στείλαμε οδηγίες επαναφοράς κωδικού στο email σας
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
              <p className="font-medium mb-2">Επόμενα βήματα:</p>
              <ul className="space-y-1 text-xs">
                <li>• Ελέγξτε τα εισερχόμενά σας</li>
                <li>• Ελέγξτε τον φάκελο spam/junk</li>
                <li>• Πατήστε τον σύνδεσμο στο email</li>
                <li>• Δημιουργήστε νέο κωδικό</li>
              </ul>
              
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-xs font-medium mb-1">Για δοκιμή (demo):</p>
                <button
                  onClick={() => setLocation("/reset-password/demo-token")}
                  className="text-xs text-blue-600 hover:text-blue-800 underline"
                >
                  Δοκιμάστε τη σελίδα νέου κωδικού
                </button>
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              <Button
                onClick={() => setEmailSent(false)}
                variant="outline"
                className="w-full"
              >
                <Send className="h-4 w-4 mr-2" />
                Αποστολή ξανά
              </Button>
              
              <Button
                onClick={() => setLocation("/login-stefanis")}
                variant="ghost"
                className="w-full"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Επιστροφή στη σύνδεση
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center mb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/login-stefanis")}
              className="p-0 h-auto"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Πίσω
            </Button>
          </div>
          <CardTitle className="text-2xl">Ξεχάσατε τον κωδικό;</CardTitle>
          <CardDescription>
            Εισάγετε το email σας και θα σας στείλουμε οδηγίες για να επαναφέρετε τον κωδικό σας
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
            
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? (
                <>
                  <Send className="h-4 w-4 mr-2 animate-pulse" />
                  Αποστολή...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Αποστολή οδηγιών
                </>
              )}
            </Button>
          </form>
          
          <div className="mt-4 text-center text-sm text-muted-foreground">
            <p>Θυμηθήκατε τον κωδικό σας;</p>
            <button 
              onClick={() => setLocation("/login-stefanis")}
              className="text-primary hover:underline"
            >
              Επιστροφή στη σύνδεση
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}