import { useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { CreditCard, Building, AlertTriangle, CheckCircle, ChevronsRight } from "lucide-react";

interface PaymentOptionProps {
  // Τα στοιχεία της παραγγελίας που περνιούνται από την προηγούμενη σελίδα
  packageName?: string;
  packagePrice?: number;
  packageType?: string;
  additionalShips?: number;
  totalPrice?: number;
}

export default function PaymentOptions() {
  // Κανονικά θα παίρναμε τα στοιχεία από το state του router
  // Εδώ χρησιμοποιούμε mock δεδομένα για demo
  const [paymentMethod, setPaymentMethod] = useState<string>("bank");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaymentComplete, setIsPaymentComplete] = useState(false);
  const [trxCode, setTrxCode] = useState("");
  const [_, navigate] = useLocation();
  const { toast } = useToast();

  const packageInfo: PaymentOptionProps = {
    packageName: "Premium",
    packagePrice: 1490,
    packageType: "premium",
    additionalShips: 2,
    totalPrice: 1490 + (2 * 1490 * 0.8)
  };

  const bankAccounts = [
    {
      bank: "Εθνική",
      accountNumber: "35775714377",
      iban: "GR2301103570000035775714377",
      accountHolder: "ΣΤΕΦΑΝΗΣ ΠΕΤΡΟΣ Δ. & ΚΟΥΦΟΓΙΩΡΓΟΥ ΣΟΥΛΤΑΝΑ Γ."
    },
    {
      bank: "Alpha Bank",
      accountNumber: "201002002004968",
      iban: "GR1801402010201002002004968",
      accountHolder: "ΚΟΥΦΟΓΙΩΡΓΟΥ ΣΟΥΛΤΑΝΑ ΓΕΩΡΓΙΟΥ"
    }
  ];

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    
    try {
      if (paymentMethod === "bank" && !trxCode) {
        toast({
          variant: "destructive",
          title: "Σφάλμα",
          description: "Παρακαλούμε συμπληρώστε τον κωδικό συναλλαγής.",
        });
        setIsSubmitting(false);
        return;
      }
      
      // Λήψη του shipowner ID από το sessionStorage
      const shipownerId = sessionStorage.getItem('shipownerId');
      if (!shipownerId) {
        throw new Error("Δεν βρέθηκε το ID του πλοιοκτήτη. Παρακαλώ ξεκινήστε ξανά την εγγραφή.");
      }
      
      // API call για ολοκλήρωση πληρωμής
      const response = await fetch(`/api/shipowners/${shipownerId}/complete-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentMethod,
          transactionCode: trxCode
        }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || "Σφάλμα κατά την ολοκλήρωση της πληρωμής");
      }
      
      setIsPaymentComplete(true);
      toast({
        title: "Επιτυχία!",
        description: paymentMethod === "bank" 
          ? "Η τραπεζική κατάθεση καταχωρήθηκε με επιτυχία. Θα ενημερωθείτε μόλις επιβεβαιωθεί η πληρωμή."
          : "Η πληρωμή ολοκληρώθηκε με επιτυχία.",
      });
      
      // Μετά την ολοκλήρωση της πληρωμής, ανακατεύθυνση στη σελίδα ρύθμισης λογαριασμού
      setTimeout(() => {
        navigate("/shipowner/account-setup");
      }, 3000);
      
    } catch (error) {
      console.error("Error processing payment:", error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: error instanceof Error ? error.message : "Υπήρξε ένα πρόβλημα κατά την επεξεργασία της πληρωμής. Παρακαλώ δοκιμάστε ξανά.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isPaymentComplete) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        
        <main className="flex-1 container max-w-3xl py-10">
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <div className="flex items-center justify-center mb-4">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>
              <CardTitle className="text-center text-2xl">
                {paymentMethod === "bank" 
                  ? "Η παραγγελία σας καταχωρήθηκε με επιτυχία!" 
                  : "Η πληρωμή ολοκληρώθηκε με επιτυχία!"}
              </CardTitle>
              <CardDescription className="text-center">
                {paymentMethod === "bank" 
                  ? "Ευχαριστούμε για την παραγγελία σας. Θα ενημερωθείτε μόλις επιβεβαιωθεί η πληρωμή σας." 
                  : "Ευχαριστούμε για την παραγγελία σας. Το πακέτο σας θα ενεργοποιηθεί άμεσα."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white p-4 rounded-lg border border-green-200">
                <h3 className="font-medium mb-2">Στοιχεία Παραγγελίας</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Πακέτο:</span>
                    <span className="font-medium">{packageInfo.packageName}</span>
                  </div>
                  {packageInfo.additionalShips && packageInfo.additionalShips > 0 && (
                    <div className="flex justify-between">
                      <span>Επιπλέον πλοία:</span>
                      <span className="font-medium">{packageInfo.additionalShips}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Τρόπος πληρωμής:</span>
                    <span className="font-medium">
                      {paymentMethod === "bank" ? "Τραπεζική κατάθεση" : "Πληρωμή μέσω Viva"}
                    </span>
                  </div>
                  {paymentMethod === "bank" && (
                    <div className="flex justify-between">
                      <span>Κωδικός συναλλαγής:</span>
                      <span className="font-medium">{trxCode}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-medium pt-2 border-t mt-2">
                    <span>Σύνολο:</span>
                    <span>{packageInfo.totalPrice}€</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 flex">
                <div className="mr-3 text-blue-500">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="text-sm">
                  <p className="text-blue-800">
                    Έχουμε στείλει ένα email επιβεβαίωσης στη διεύθυνση που δηλώσατε με όλες τις λεπτομέρειες της παραγγελίας σας.
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col sm:flex-row justify-center gap-3">
              <Button
                onClick={() => navigate("/shipowner/account-setup")}
                className="w-full sm:w-auto"
              >
                Συνέχεια με ρύθμιση λογαριασμού
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate("/")}
                className="w-full sm:w-auto"
              >
                Επιστροφή στην αρχική σελίδα
              </Button>
            </CardFooter>
          </Card>
        </main>
        
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container max-w-3xl py-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2 flex items-center justify-center">
            <CreditCard className="mr-2 h-6 w-6" />
            Επιλογή Τρόπου Πληρωμής
          </h1>
          <p className="text-muted-foreground">
            Επιλέξτε τον τρόπο με τον οποίο θέλετε να ολοκληρώσετε την πληρωμή σας
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="col-span-2">
            <CardHeader>
              <CardTitle>Τρόποι Πληρωμής</CardTitle>
              <CardDescription>
                Επιλέξτε τον τρόπο πληρωμής που προτιμάτε για την εξόφληση της παραγγελίας σας
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit}>
                <RadioGroup 
                  value={paymentMethod} 
                  onValueChange={setPaymentMethod}
                  className="space-y-4"
                >
                  <div className={`border rounded-lg p-4 ${paymentMethod === "bank" ? "border-primary bg-primary/5" : "border-muted"}`}>
                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="bank" id="bank" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="bank" className="text-base font-medium flex items-center">
                          <Building className="h-5 w-5 mr-2" />
                          Τραπεζική κατάθεση
                        </Label>
                        <p className="text-sm text-muted-foreground mt-1">
                          Πραγματοποιήστε κατάθεση σε έναν από τους τραπεζικούς λογαριασμούς μας και εισάγετε τον κωδικό συναλλαγής
                        </p>

                        {paymentMethod === "bank" && (
                          <div className="mt-4 space-y-4">
                            <div className="bg-muted/30 p-3 rounded-md">
                              <h4 className="font-medium mb-2">Διαθέσιμοι Λογαριασμοί:</h4>
                              <div className="space-y-4">
                                {bankAccounts.map((account, index) => (
                                  <div key={index} className="border-b pb-2 last:border-b-0 last:pb-0">
                                    <div className="font-semibold">{account.bank}</div>
                                    <div className="text-sm space-y-1 mt-1">
                                      <div>Αρ. Λογαριασμού: {account.accountNumber}</div>
                                      <div>IBAN: {account.iban}</div>
                                      <div>Δικαιούχος: {account.accountHolder}</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            <div>
                              <Label htmlFor="trxCode" className="mb-1 block">
                                Κωδικός Συναλλαγής
                              </Label>
                              <Input 
                                id="trxCode" 
                                value={trxCode}
                                onChange={(e) => setTrxCode(e.target.value)}
                                placeholder="π.χ. 12345678"
                                className="w-full"
                              />
                              <p className="text-xs text-muted-foreground mt-1">
                                Συμπληρώστε τον κωδικό συναλλαγής από την απόδειξη κατάθεσης
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className={`border rounded-lg p-4 ${paymentMethod === "viva" ? "border-primary bg-primary/5" : "border-muted"}`}>
                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="viva" id="viva" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="viva" className="text-base font-medium flex items-center">
                          <CreditCard className="h-5 w-5 mr-2" />
                          Πληρωμή μέσω Viva
                        </Label>
                        <p className="text-sm text-muted-foreground mt-1">
                          Ασφαλής online πληρωμή με χρήση πιστωτικής ή χρεωστικής κάρτας μέσω Viva Payments
                        </p>
                        
                        {paymentMethod === "viva" && (
                          <div className="mt-4">
                            <div className="bg-muted/30 p-3 rounded-md">
                              <h4 className="font-medium mb-2">Υποστηριζόμενες κάρτες:</h4>
                              <div className="flex space-x-2">
                                <div className="border p-1 rounded bg-white w-12 h-8 flex items-center justify-center">
                                  Visa
                                </div>
                                <div className="border p-1 rounded bg-white w-12 h-8 flex items-center justify-center">
                                  MC
                                </div>
                                <div className="border p-1 rounded bg-white w-12 h-8 flex items-center justify-center">
                                  Amex
                                </div>
                              </div>
                              <p className="text-xs mt-2 text-muted-foreground">
                                Θα μεταφερθείτε στο ασφαλές περιβάλλον πληρωμών της Viva για την ολοκλήρωση της συναλλαγής.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </RadioGroup>
                
                <div className="mt-8">
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Επεξεργασία..." : "Συνέχεια με πληρωμή"}
                    <ChevronsRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Σύνοψη Παραγγελίας</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Πακέτο {packageInfo.packageName}</span>
                  <span>{packageInfo.packagePrice}€</span>
                </div>
                
                {packageInfo.additionalShips && packageInfo.additionalShips > 0 && (
                  <div className="flex justify-between">
                    <span>{packageInfo.additionalShips} επιπλέον πλοία (-20%)</span>
                    <span>{packageInfo.additionalShips * packageInfo.packagePrice * 0.8}€</span>
                  </div>
                )}
                
                <Separator className="my-2" />
                
                <div className="flex justify-between font-bold">
                  <span>Σύνολο</span>
                  <span>{packageInfo.totalPrice}€</span>
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground">
                <p>* Οι τιμές συμπεριλαμβάνουν ΦΠΑ 24%</p>
                <p>* Η συνδρομή είναι ετήσια</p>
              </div>
              
              <div className="bg-blue-50 p-3 rounded-md text-sm text-blue-800 flex">
                <AlertTriangle className="h-5 w-5 mr-2 text-blue-500 flex-shrink-0" />
                <span>
                  Το πακέτο θα ενεργοποιηθεί αμέσως μετά την επιβεβαίωση της πληρωμής σας.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}