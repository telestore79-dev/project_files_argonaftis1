import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Lock, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/reset-password/:token");
  const { toast } = useToast();

  // Έλεγχος ισχύος κωδικού
  const passwordRequirements = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /\d/.test(newPassword),
  };

  const isPasswordValid = Object.values(passwordRequirements).every(Boolean);
  const passwordsMatch = newPassword === confirmPassword && newPassword.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isPasswordValid) {
      toast({
        variant: "destructive",
        title: "Μη έγκυρος κωδικός",
        description: "Ο κωδικός δεν πληροί τις απαιτήσεις ασφάλειας.",
      });
      return;
    }

    if (!passwordsMatch) {
      toast({
        variant: "destructive",
        title: "Οι κωδικοί δεν ταιριάζουν",
        description: "Παρακαλώ επιβεβαιώστε τον κωδικό σας σωστά.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/shipowner-auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          token: params?.token,
          newPassword 
        }),
      });

      if (response.ok) {
        setIsSuccess(true);
        toast({
          title: "Κωδικός ενημερώθηκε επιτυχώς!",
          description: "Μπορείτε τώρα να συνδεθείτε με τον νέο σας κωδικό.",
        });
      } else {
        const error = await response.json();
        throw new Error(error.message || "Σφάλμα κατά την ενημέρωση κωδικού");
      }
      
    } catch (error: any) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: error.message || "Δεν ήταν δυνατή η ενημέρωση του κωδικού.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl">Κωδικός Ενημερώθηκε!</CardTitle>
            <CardDescription>
              Ο κωδικός σας άλλαξε επιτυχώς. Μπορείτε τώρα να συνδεθείτε.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setLocation("/login-stefanis")}
              className="w-full"
            >
              Σύνδεση τώρα
            </Button>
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
          <CardTitle className="text-2xl">Νέος Κωδικός</CardTitle>
          <CardDescription>
            Δημιουργήστε έναν ισχυρό νέο κωδικό για τον λογαριασμό σας
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Νέος κωδικός πρόσβασης</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type={showNewPassword ? "text" : "password"}
                  placeholder="Εισάγετε νέο κωδικό"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Επιβεβαίωση κωδικού</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Επιβεβαιώστε τον κωδικό"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
            </div>

            {/* Απαιτήσεις κωδικού */}
            <div className="bg-gray-50 p-4 rounded-lg text-sm">
              <p className="font-medium mb-2">Απαιτήσεις κωδικού:</p>
              <ul className="space-y-1">
                <li className={`flex items-center ${passwordRequirements.length ? 'text-green-600' : 'text-gray-500'}`}>
                  {passwordRequirements.length ? (
                    <CheckCircle className="h-3 w-3 mr-2" />
                  ) : (
                    <AlertCircle className="h-3 w-3 mr-2" />
                  )}
                  Τουλάχιστον 8 χαρακτήρες
                </li>
                <li className={`flex items-center ${passwordRequirements.uppercase ? 'text-green-600' : 'text-gray-500'}`}>
                  {passwordRequirements.uppercase ? (
                    <CheckCircle className="h-3 w-3 mr-2" />
                  ) : (
                    <AlertCircle className="h-3 w-3 mr-2" />
                  )}
                  Ένα κεφαλαίο γράμμα
                </li>
                <li className={`flex items-center ${passwordRequirements.lowercase ? 'text-green-600' : 'text-gray-500'}`}>
                  {passwordRequirements.lowercase ? (
                    <CheckCircle className="h-3 w-3 mr-2" />
                  ) : (
                    <AlertCircle className="h-3 w-3 mr-2" />
                  )}
                  Ένα μικρό γράμμα
                </li>
                <li className={`flex items-center ${passwordRequirements.number ? 'text-green-600' : 'text-gray-500'}`}>
                  {passwordRequirements.number ? (
                    <CheckCircle className="h-3 w-3 mr-2" />
                  ) : (
                    <AlertCircle className="h-3 w-3 mr-2" />
                  )}
                  Ένας αριθμός
                </li>
              </ul>
              
              {confirmPassword && (
                <div className={`mt-2 flex items-center ${passwordsMatch ? 'text-green-600' : 'text-red-600'}`}>
                  {passwordsMatch ? (
                    <CheckCircle className="h-3 w-3 mr-2" />
                  ) : (
                    <AlertCircle className="h-3 w-3 mr-2" />
                  )}
                  {passwordsMatch ? 'Οι κωδικοί ταιριάζουν' : 'Οι κωδικοί δεν ταιριάζουν'}
                </div>
              )}
            </div>
            
            <Button
              type="submit"
              disabled={isSubmitting || !isPasswordValid || !passwordsMatch}
              className="w-full"
            >
              {isSubmitting ? "Ενημέρωση..." : "Ενημέρωση κωδικού"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}