import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Ship, Building2, CreditCard, CheckCircle } from "lucide-react";

const SUBSCRIPTION_PACKAGES = {
  basic: {
    name: "Βασικό",
    price: 500,
    maxShips: 2,
    maxAgencies: 5,
    maxSeatsPerShip: 100,
    features: ["Διαχείριση κρατήσεων", "Βασικές αναφορές", "Email υποστήριξη"]
  },
  recommended: {
    name: "Προτεινόμενο",
    price: 900,
    maxShips: 5,
    maxAgencies: 15,
    maxSeatsPerShip: 255,
    features: ["Όλες οι βασικές λειτουργίες", "Προηγμένες αναφορές", "Ενσωμάτωση πληρωμών", "Τηλεφωνική υποστήριξη"]
  },
  premium: {
    name: "Premium",
    price: 1490,
    maxShips: 10,
    maxAgencies: 30,
    maxSeatsPerShip: 500,
    features: ["Όλες οι λειτουργίες", "API πρόσβαση", "Προσαρμοσμένες αναφορές", "24/7 υποστήριξη", "Εκπαίδευση"]
  },
  enterprise: {
    name: "Enterprise",
    price: "Κατόπιν επικοινωνίας",
    maxShips: "Απεριόριστα",
    maxAgencies: "Απεριόριστες",
    maxSeatsPerShip: "Απεριόριστες",
    features: ["Όλες οι λειτουργίες Premium", "Αποκλειστική υποστήριξη", "Προσαρμοσμένες λύσεις"]
  }
};

export default function ShipownerRegistration() {
  const [step, setStep] = useState(1);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Στοιχεία εταιρείας
  const [companyData, setCompanyData] = useState({
    companyName: "",
    taxId: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    contactPerson: "",
    website: "",
    username: "",
    password: ""
  });



  // Επιλογή πακέτου
  const [selectedPackage, setSelectedPackage] = useState("recommended");
  const [paymentMethod, setPaymentMethod] = useState("");

  const handleCompanySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const registrationData = {
        company: companyData,
        package: selectedPackage,
        paymentMethod
      };

      const response = await fetch("/api/shipowners/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registrationData),
      });

      const result = await response.json();

      if (response.ok) {
        setStep(3);
        toast({
          title: "Εγγραφή υποβλήθηκε!",
          description: result.message || "Η αίτησή σας θα εξεταστεί από τον διαχειριστή.",
        });
      } else {
        throw new Error(result.message || "Σφάλμα κατά την εγγραφή");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ολοκλήρωση της εγγραφής.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 3) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </div>
            <CardTitle className="text-2xl">Αίτηση Υποβλήθηκε!</CardTitle>
            <CardDescription>
              Η αίτησή σας για εγγραφή στην πλατφόρμα υποβλήθηκε επιτυχώς και θα εξεταστεί από τον διαχειριστή.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-green-50 p-4 rounded-lg mb-4">
              <h4 className="font-medium text-green-900 mb-2">Στοιχεία Σύνδεσης</h4>
              <div className="text-sm text-green-800">
                <p><strong>Email:</strong> {companyData.email}</p>
                <p><strong>Κωδικός:</strong> {companyData.password}</p>
              </div>
              <p className="text-xs text-green-700 mt-2">
                Χρησιμοποιήστε αυτά τα στοιχεία για να συνδεθείτε στο σύστημα
              </p>
            </div>
            <div className="space-y-3">
              <Button
                onClick={() => setLocation("/login-stefanis")}
                className="w-full"
              >
                Σύνδεση
              </Button>
              <Button
                variant="outline"
                onClick={() => setLocation("/")}
                className="w-full"
              >
                Αρχική σελίδα
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="p-0 h-auto mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Πίσω
          </Button>
          <h1 className="text-2xl font-bold">Εγγραφή Πλοιοκτήτη</h1>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center space-x-4">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  s <= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'
                }`}>
                  {s}
                </div>
                {s < 2 && (
                  <div className={`w-12 h-0.5 mx-2 ${
                    s < step ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Company Information */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Building2 className="h-5 w-5 mr-2" />
                Στοιχεία Εταιρείας
              </CardTitle>
              <CardDescription>
                Παρακαλώ συμπληρώστε τα βασικά στοιχεία της εταιρείας σας
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCompanySubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Επωνυμία Εταιρείας *</label>
                    <Input
                      value={companyData.companyName}
                      onChange={(e) => setCompanyData({...companyData, companyName: e.target.value})}
                      placeholder="π.χ. Ναυτιλιακή Αργοναύτης Α.Ε."
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">ΑΦΜ *</label>
                    <Input
                      value={companyData.taxId}
                      onChange={(e) => setCompanyData({...companyData, taxId: e.target.value})}
                      placeholder="123456789"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email *</label>
                    <Input
                      type="email"
                      value={companyData.email}
                      onChange={(e) => setCompanyData({...companyData, email: e.target.value})}
                      placeholder="info@company.gr"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Τηλέφωνο *</label>
                    <Input
                      value={companyData.phone}
                      onChange={(e) => setCompanyData({...companyData, phone: e.target.value})}
                      placeholder="210 1234567"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Διεύθυνση *</label>
                    <Input
                      value={companyData.address}
                      onChange={(e) => setCompanyData({...companyData, address: e.target.value})}
                      placeholder="Λιμάνι Πευκί"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Πόλη *</label>
                    <Input
                      value={companyData.city}
                      onChange={(e) => setCompanyData({...companyData, city: e.target.value})}
                      placeholder="Εύβοια"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Υπεύθυνος Επικοινωνίας *</label>
                    <Input
                      value={companyData.contactPerson}
                      onChange={(e) => setCompanyData({...companyData, contactPerson: e.target.value})}
                      placeholder="Ονοματεπώνυμο"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Website</label>
                    <Input
                      value={companyData.website}
                      onChange={(e) => setCompanyData({...companyData, website: e.target.value})}
                      placeholder="www.company.gr"
                    />
                  </div>
                </div>
                
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">Στοιχεία Σύνδεσης</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-blue-900">Όνομα Χρήστη *</label>
                      <Input
                        value={companyData.username || ""}
                        onChange={(e) => setCompanyData({...companyData, username: e.target.value})}
                        placeholder="π.χ. argonauts_admin"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-blue-900">Κωδικός Πρόσβασης *</label>
                      <Input
                        type="password"
                        value={companyData.password || ""}
                        onChange={(e) => setCompanyData({...companyData, password: e.target.value})}
                        placeholder="Ασφαλής κωδικός"
                        required
                        minLength={8}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-blue-700 mt-2">
                    Αυτά τα στοιχεία θα χρησιμοποιούνται για σύνδεση στο σύστημα
                  </p>
                </div>
                <Button type="submit" className="w-full">
                  Συνέχεια στην Επιλογή Πακέτου
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Package Selection */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Επιλογή Πακέτου & Πληρωμή
              </CardTitle>
              <CardDescription>
                Επιλέξτε το πακέτο που ταιριάζει στις ανάγκες σας
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleFinalSubmit} className="space-y-6">
                {/* Package Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {Object.entries(SUBSCRIPTION_PACKAGES).map(([key, pkg]) => (
                    <div
                      key={key}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedPackage === key
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      } ${key === 'recommended' ? 'ring-2 ring-blue-200' : ''}`}
                      onClick={() => setSelectedPackage(key)}
                    >
                      {key === 'recommended' && (
                        <div className="text-xs text-blue-600 font-medium mb-2">ΠΡΟΤΕΙΝΟΜΕΝΟ</div>
                      )}
                      <h3 className="font-semibold text-lg">{pkg.name}</h3>
                      <div className="text-2xl font-bold text-blue-600 my-2">
                        {typeof pkg.price === 'number' ? `€${pkg.price}` : pkg.price}
                        {typeof pkg.price === 'number' && <span className="text-sm text-gray-500">/έτος</span>}
                      </div>
                      <ul className="text-xs space-y-1 text-gray-600">
                        <li>Σκάφη: {pkg.maxShips}</li>
                        <li>Πρακτορεία: {pkg.maxAgencies}</li>
                        <li>Θέσεις: {pkg.maxSeatsPerShip}</li>
                      </ul>
                      <ul className="text-xs space-y-1 mt-3">
                        {pkg.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center">
                            <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {/* Payment Method */}
                <div className="space-y-4">
                  <h3 className="font-medium">Τρόπος Πληρωμής</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { value: "bank_transfer", label: "Τραπεζική Μεταφορά", desc: "Παραδοσιακή μέθοδος" },
                      { value: "viva_payments", label: "Viva Payments", desc: "Ηλεκτρονική πληρωμή" },
                      { value: "invoice", label: "Τιμολόγιο", desc: "Για επιχειρήσεις" }
                    ].map((method) => (
                      <div
                        key={method.value}
                        className={`p-4 border rounded-lg cursor-pointer ${
                          paymentMethod === method.value
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setPaymentMethod(method.value)}
                      >
                        <div className="font-medium">{method.label}</div>
                        <div className="text-sm text-gray-500">{method.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="w-full"
                  >
                    Πίσω
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting || !paymentMethod}
                    className="w-full"
                  >
                    {isSubmitting ? "Υποβολή..." : "Ολοκλήρωση Εγγραφής"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}