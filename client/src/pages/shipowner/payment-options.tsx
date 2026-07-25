import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  CreditCard, 
  ArrowLeft,
  Building,
  Zap,
  Shield,
  Check,
  X,
  Euro,
  Clock,
  Phone,
  Mail,
  AlertCircle,
  FileText,
  Download
} from "lucide-react";

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  fee: string;
  processingTime: string;
  icon: React.ComponentType<any>;
  features: string[];
  limitations: string[];
  status: "available" | "coming-soon" | "disabled";
  popularity: "high" | "medium" | "low";
}

const paymentMethods: PaymentMethod[] = [
  {
    id: "bank-transfer",
    name: "Τραπεζικό Έμβασμα",
    description: "Άμεση μεταφορά μέσω ελληνικής τράπεζας",
    fee: "Χωρίς χρέωση",
    processingTime: "1-2 εργάσιμες ημέρες",
    icon: Building,
    features: [
      "Χωρίς επιπλέον κόστος",
      "Ασφαλής μεταφορά",
      "Υποστήριξη όλων των ελληνικών τραπεζών",
      "Αυτόματη επιβεβαίωση"
    ],
    limitations: [
      "Απαιτεί 1-2 εργάσιμες ημέρες",
      "Μόνο εργάσιμες ημέρες"
    ],
    status: "available",
    popularity: "high"
  },
  {
    id: "viva-payments",
    name: "Viva Payments",
    description: "Άμεση πληρωμή με κάρτα μέσω Viva Wallet",
    fee: "2.5% + €0.30",
    processingTime: "Άμεσα",
    icon: CreditCard,
    features: [
      "Άμεση επεξεργασία",
      "Υποστήριξη όλων των καρτών",
      "Ασφαλές 3D Secure",
      "Mobile payments"
    ],
    limitations: [
      "Χρέωση συναλλαγής",
      "Ελάχιστο ποσό €10"
    ],
    status: "available",
    popularity: "high"
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "Διεθνής πληρωμή μέσω PayPal",
    fee: "3.4% + €0.35",
    processingTime: "Άμεσα",
    icon: Zap,
    features: [
      "Διεθνής αποδοχή",
      "Προστασία αγοραστή",
      "Εύκολη χρήση",
      "Mobile app"
    ],
    limitations: [
      "Υψηλότερη χρέωση",
      "Απαιτεί PayPal λογαριασμό"
    ],
    status: "coming-soon",
    popularity: "medium"
  },
  {
    id: "crypto",
    name: "Κρυπτονομίσματα",
    description: "Bitcoin, Ethereum, USDC",
    fee: "1% + gas fees",
    processingTime: "10-60 λεπτά",
    icon: Shield,
    features: [
      "Χαμηλό κόστος",
      "Παγκόσμια αποδοχή",
      "Αποκεντρωμένο",
      "24/7 διαθεσιμότητα"
    ],
    limitations: [
      "Απαιτεί crypto wallet",
      "Μεταβλητότητα τιμών"
    ],
    status: "coming-soon",
    popularity: "low"
  }
];

export default function PaymentOptions() {
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSelectMethod = (methodId: string) => {
    setSelectedMethod(methodId);
    toast({
      title: "Μέθοδος Πληρωμής",
      description: "Επιλέχθηκε νέα μέθοδος πληρωμής",
    });
  };

  const handleSetupPayment = (methodId: string) => {
    toast({
      title: "Ρύθμιση Πληρωμής",
      description: `Ρύθμιση για: ${paymentMethods.find(m => m.id === methodId)?.name}`,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'available':
        return <Badge className="bg-green-100 text-green-800">Διαθέσιμο</Badge>;
      case 'coming-soon':
        return <Badge className="bg-yellow-100 text-yellow-800">Σύντομα</Badge>;
      case 'disabled':
        return <Badge className="bg-red-100 text-red-800">Μη διαθέσιμο</Badge>;
      default:
        return null;
    }
  };

  const getPopularityBadge = (popularity: string) => {
    switch (popularity) {
      case 'high':
        return <Badge className="bg-blue-100 text-blue-800">🔥 Δημοφιλής</Badge>;
      case 'medium':
        return <Badge variant="outline">Μέτριο</Badge>;
      case 'low':
        return <Badge variant="outline">Χαμηλό</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/payment-options"
        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Επιλογές Πληρωμής</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Introduction */}
          <Card className="mb-8 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-2">Επιλέξτε Μέθοδο Πληρωμής</h2>
              <p className="text-gray-600 mb-4">
                Διαλέξτε την πιο κατάλληλη μέθοδο πληρωμής για τη συνδρομή σας. Όλες οι μεθόδοι είναι ασφαλείς και κρυπτογραφημένες.
              </p>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Shield className="h-4 w-4" />
                <span>SSL 256-bit κρυπτογράφηση • PCI DSS Level 1 πιστοποίηση</span>
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <div className="grid gap-6 mb-8">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              const isSelected = selectedMethod === method.id;
              const isAvailable = method.status === 'available';
              
              return (
                <Card 
                  key={method.id} 
                  className={`cursor-pointer transition-all ${
                    isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                  } ${!isAvailable ? 'opacity-60' : 'hover:shadow-md'}`}
                  onClick={() => isAvailable && handleSelectMethod(method.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-lg ${
                          isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-semibold">{method.name}</h3>
                            {getStatusBadge(method.status)}
                            {getPopularityBadge(method.popularity)}
                          </div>
                          <p className="text-gray-600">{method.description}</p>
                        </div>
                      </div>
                      
                      {isSelected && (
                        <div className="bg-blue-500 text-white p-1 rounded-full">
                          <Check className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Cost & Time */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Euro className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-medium">Κόστος:</span>
                          <span className="text-sm">{method.fee}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium">Χρόνος:</span>
                          <span className="text-sm">{method.processingTime}</span>
                        </div>
                      </div>

                      {/* Features & Limitations */}
                      <div className="space-y-3">
                        <div>
                          <h4 className="text-sm font-medium text-green-700 mb-2">Πλεονεκτήματα:</h4>
                          <ul className="space-y-1">
                            {method.features.slice(0, 2).map((feature, index) => (
                              <li key={index} className="flex items-center gap-2 text-xs text-gray-600">
                                <Check className="h-3 w-3 text-green-500" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        {method.limitations.length > 0 && (
                          <div>
                            <h4 className="text-sm font-medium text-orange-700 mb-2">Περιορισμοί:</h4>
                            <ul className="space-y-1">
                              {method.limitations.slice(0, 1).map((limitation, index) => (
                                <li key={index} className="flex items-center gap-2 text-xs text-gray-600">
                                  <AlertCircle className="h-3 w-3 text-orange-500" />
                                  {limitation}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>

                    {isAvailable && (
                      <div className="mt-4 pt-4 border-t">
                        <Button 
                          onClick={() => handleSetupPayment(method.id)}
                          className={isSelected ? "bg-blue-600 hover:bg-blue-700" : ""}
                          variant={isSelected ? "default" : "outline"}
                        >
                          {isSelected ? "Ρύθμιση Πληρωμής" : "Επιλογή Μεθόδου"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Payment Instructions */}
          {selectedMethod === 'bank-transfer' && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5" />
                  Οδηγίες Τραπεζικού Εμβάσματος
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold mb-2">Στοιχεία Λογαριασμού:</h4>
                  <div className="space-y-2 text-sm">
                    <div><strong>Δικαιούχος:</strong> e-Argonaftis AE</div>
                    <div><strong>IBAN:</strong> GR16 0110 1250 0000 1234 5678 901</div>
                    <div><strong>BIC/SWIFT:</strong> ETHNGRAA</div>
                    <div><strong>Τράπεζα:</strong> Εθνική Τράπεζα Ελλάδος</div>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <p><strong>Σημαντικό:</strong> Παρακαλώ αναφέρετε τον κωδικό πλοιοκτήτη σας στην αιτιολογία του εμβάσματος για γρήγορη επεξεργασία.</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Support & Documentation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Υποστήριξη Πληρωμών
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4" />
                    <span>+30 6976646616</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4" />
                    <span>payments@agencybooking.gr</span>
                  </div>
                </div>
                <Separator />
                <div className="text-sm text-gray-600">
                  <p><strong>Ώρες λειτουργίας:</strong></p>
                  <p>Δευτέρα - Παρασκευή: 09:00 - 17:00</p>
                  <p>Σάββατο: 10:00 - 14:00</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Έγγραφα & Βοήθεια
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full justify-start">
                  <Download className="h-4 w-4 mr-2" />
                  Οδηγός Πληρωμών PDF
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Όροι Χρήσης
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Shield className="h-4 w-4 mr-2" />
                  Πολιτική Ασφάλειας
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Security Notice */}
          <Card className="mt-8 border-green-200 bg-green-50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <Shield className="h-6 w-6 text-green-600" />
                <div>
                  <h3 className="font-semibold text-green-800">Ασφάλεια Πληρωμών</h3>
                  <p className="text-sm text-green-700 mt-1">
                    Όλες οι πληρωμές επεξεργάζονται με υψηλότερα standards ασφαλείας. 
                    Τα στοιχεία της κάρτας σας δεν αποθηκεύονται στους servers μας.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}