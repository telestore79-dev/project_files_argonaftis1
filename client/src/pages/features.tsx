import { useState } from "react";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { 
  Anchor, Ship, CreditCard, Users, Calendar, ClipboardCheck, 
  BarChart, Smartphone, Globe, ScrollText, Printer, Check, X,
  DatabaseBackup, Clock, HelpingHand, Sparkles, Crown, Shield,
  Settings, Cpu, Zap, PlusCircle, Wrench, Send, Euro
} from "lucide-react";

export default function Features() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Κατάσταση για το προσαρμοσμένο πακέτο
  const [customPackage, setCustomPackage] = useState({
    ships: 1,
    seats: 100,
    agencies: 3,
    advancedReports: false,
    prioritySupport: false,
    realTimeMonitoring: false,
    customization: false,
    additionalFeatures: "",
    email: "",
    companyName: ""
  });
  
  const [showCustomPackageForm, setShowCustomPackageForm] = useState(false);
  const [customPackagePrice, setCustomPackagePrice] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Υπολογισμός τιμής προσαρμοσμένου πακέτου
  const calculateCustomPackagePrice = () => {
    let basePrice = 0;
    
    // Υπολογισμός βάσης τιμής ανάλογα με τις θέσεις
    // Αυτές οι τιμές ευθυγραμμίζονται με τα προκαθορισμένα πακέτα
    if (customPackage.seats <= 100) {
      basePrice = 500; // Βασικό πακέτο
    } else if (customPackage.seats <= 200) {
      basePrice = 900; // Προτεινόμενο πακέτο
    } else if (customPackage.seats <= 350) {
      basePrice = 1490; // Premium πακέτο
    } else {
      // Για πάνω από 350 θέσεις, αυξάνουμε αναλογικά
      basePrice = 1490 + ((customPackage.seats - 350) / 50) * 200;
    }
    
    // Επιπλέον χρέωση για πολλαπλά πλοία (με έκπτωση 20% για κάθε επιπλέον πλοίο)
    if (customPackage.ships > 1) {
      basePrice += basePrice * 0.8 * (customPackage.ships - 1);
    }
    
    // Επιπλέον χρέωση για περισσότερους οργανισμούς
    // Η τιμή είναι πιο σημαντική για μικρότερα πακέτα
    const agencyFee = basePrice < 900 ? 80 : basePrice < 1490 ? 65 : 50;
    if (customPackage.agencies > 5) {
      basePrice += (customPackage.agencies - 5) * agencyFee;
    }
    
    // Επιπλέον χρεώσεις για προηγμένες λειτουργίες
    // Αναπροσαρμόζουμε τις τιμές ώστε να είναι ανάλογες με το μέγεθος του πακέτου
    const multiplier = basePrice < 900 ? 1 : basePrice < 1490 ? 1.2 : 1.5;
    
    if (customPackage.advancedReports) basePrice += 100 * multiplier;
    if (customPackage.prioritySupport) basePrice += 150 * multiplier;
    if (customPackage.realTimeMonitoring) basePrice += 200 * multiplier;
    if (customPackage.customization) basePrice += 300 * multiplier;
    
    return Math.round(basePrice);
  };

  // Ενημέρωση τιμής όταν αλλάζουν οι παράμετροι
  const updateCustomPackage = (key: string, value: any) => {
    setCustomPackage(prev => ({ ...prev, [key]: value }));
    setCustomPackagePrice(calculateCustomPackagePrice());
  };
  
  // Υποβολή αιτήματος προσαρμοσμένου πακέτου
  const handleCustomPackageSubmit = () => {
    if (!customPackage.email || !customPackage.companyName) {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Παρακαλώ συμπληρώστε το email και την επωνυμία της εταιρείας σας.",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    // Προσομοίωση αποστολής δεδομένων
    setTimeout(() => {
      toast({
        title: "Επιτυχής Υποβολή!",
        description: "Το αίτημά σας για προσαρμοσμένο πακέτο υποβλήθηκε με επιτυχία. Θα επικοινωνήσουμε μαζί σας σύντομα στο email που δηλώσατε.",
      });
      
      setIsSubmitting(false);
      setShowCustomPackageForm(false);
      setCustomPackage({
        ships: 1,
        seats: 100,
        agencies: 3,
        advancedReports: false,
        prioritySupport: false,
        realTimeMonitoring: false,
        customization: false,
        additionalFeatures: "",
        email: "",
        companyName: ""
      });
    }, 1500);
  };

  // Πακέτα συνδρομής και χαρακτηριστικά τους
  const subscriptionPackages = [
    {
      id: "basic",
      name: "Βασικό",
      price: 500,
      maxShips: 1,
      maxSeats: 100,
      maxAgencies: 3,
      popular: false,
      description: "Ιδανικό για μικρές επιχειρήσεις με ένα πλοίο",
      features: [
        { name: "1 πλοίο έως 100 θέσεων", available: true, icon: <Ship className="h-4 w-4" /> },
        { name: "Σύνδεση έως 3 πρακτορείων", available: true, icon: <Users className="h-4 w-4" /> },
        { name: "Διαχείριση κρατήσεων", available: true, icon: <Calendar className="h-4 w-4" /> },
        { name: "Εκτύπωση εισιτηρίων", available: true, icon: <Printer className="h-4 w-4" /> },
        { name: "Έκδοση QR Codes", available: true, icon: <ScrollText className="h-4 w-4" /> },
        { name: "Βασική αναφορά κρατήσεων", available: true, icon: <ClipboardCheck className="h-4 w-4" /> },
        { name: "Προσαρμοσμένες αναφορές", available: false, icon: <BarChart className="h-4 w-4" /> },
        { name: "Έλεγχος σε πραγματικό χρόνο", available: false, icon: <Clock className="h-4 w-4" /> },
        { name: "Τεχνική υποστήριξη", available: true, icon: <HelpingHand className="h-4 w-4" /> },
        { name: "Έκπτωση 20% για κάθε επιπλέον πλοίο", available: true, icon: <CreditCard className="h-4 w-4" /> },
        { name: "Προτεραιότητα σε νέες λειτουργίες", available: false, icon: <Sparkles className="h-4 w-4" /> },
        { name: "Εξατομικευμένη παραμετροποίηση", available: false, icon: <Crown className="h-4 w-4" /> },
      ]
    },
    {
      id: "standard",
      name: "Προτεινόμενο",
      price: 900,
      maxShips: 1,
      maxSeats: 200,
      maxAgencies: 5,
      popular: true,
      description: "Το πιο δημοφιλές πακέτο για μεσαίες επιχειρήσεις",
      features: [
        { name: "1 πλοίο έως 200 θέσεων", available: true, icon: <Ship className="h-4 w-4" /> },
        { name: "Σύνδεση έως 5 πρακτορείων", available: true, icon: <Users className="h-4 w-4" /> },
        { name: "Διαχείριση κρατήσεων", available: true, icon: <Calendar className="h-4 w-4" /> },
        { name: "Εκτύπωση εισιτηρίων", available: true, icon: <Printer className="h-4 w-4" /> },
        { name: "Έκδοση QR Codes", available: true, icon: <ScrollText className="h-4 w-4" /> },
        { name: "Αναλυτικές αναφορές κρατήσεων", available: true, icon: <ClipboardCheck className="h-4 w-4" /> },
        { name: "Προσαρμοσμένες αναφορές", available: true, icon: <BarChart className="h-4 w-4" /> },
        { name: "Έλεγχος σε πραγματικό χρόνο", available: true, icon: <Clock className="h-4 w-4" /> },
        { name: "Τεχνική υποστήριξη", available: true, icon: <HelpingHand className="h-4 w-4" /> },
        { name: "Έκπτωση 20% για κάθε επιπλέον πλοίο", available: true, icon: <CreditCard className="h-4 w-4" /> },
        { name: "Προτεραιότητα σε νέες λειτουργίες", available: false, icon: <Sparkles className="h-4 w-4" /> },
        { name: "Εξατομικευμένη παραμετροποίηση", available: false, icon: <Crown className="h-4 w-4" /> },
      ]
    },
    {
      id: "premium",
      name: "Premium",
      price: 1490,
      maxShips: 1,
      maxSeats: 350,
      maxAgencies: 10,
      popular: false,
      description: "Για μεγάλες επιχειρήσεις με αυξημένες ανάγκες",
      features: [
        { name: "1 πλοίο έως 350 θέσεων", available: true, icon: <Ship className="h-4 w-4" /> },
        { name: "Σύνδεση έως 10 πρακτορείων", available: true, icon: <Users className="h-4 w-4" /> },
        { name: "Διαχείριση κρατήσεων", available: true, icon: <Calendar className="h-4 w-4" /> },
        { name: "Εκτύπωση εισιτηρίων", available: true, icon: <Printer className="h-4 w-4" /> },
        { name: "Έκδοση QR Codes", available: true, icon: <ScrollText className="h-4 w-4" /> },
        { name: "Αναλυτικές αναφορές κρατήσεων", available: true, icon: <ClipboardCheck className="h-4 w-4" /> },
        { name: "Προσαρμοσμένες αναφορές", available: true, icon: <BarChart className="h-4 w-4" /> },
        { name: "Έλεγχος σε πραγματικό χρόνο", available: true, icon: <Clock className="h-4 w-4" /> },
        { name: "Τεχνική υποστήριξη 24/7", available: true, icon: <HelpingHand className="h-4 w-4" /> },
        { name: "Έκπτωση 20% για κάθε επιπλέον πλοίο", available: true, icon: <CreditCard className="h-4 w-4" /> },
        { name: "Προτεραιότητα σε νέες λειτουργίες", available: true, icon: <Sparkles className="h-4 w-4" /> },
        { name: "Εξατομικευμένη παραμετροποίηση", available: true, icon: <Crown className="h-4 w-4" /> },
      ]
    }
  ];

  // Συνολικές δυνατότητες του συστήματος
  const systemFeatures = [
    {
      id: "booking",
      name: "Διαχείριση Κρατήσεων",
      description: "Ολοκληρωμένο σύστημα διαχείρισης κρατήσεων για πλοία",
      icon: <Calendar className="h-5 w-5" />,
      features: [
        "Κράτηση εισιτηρίων για μεμονωμένους επιβάτες ή ομάδες",
        "Υποστήριξη πολλαπλών επιβατών ανά κράτηση (έως 10)",
        "Διαφορετικοί τύποι εισιτηρίων (κανονικό, μειωμένο, δωρεάν)",
        "Υπολογισμός κόστους βάσει προορισμού και τύπου επιβάτη",
        "Επιλογή ημερομηνίας ταξιδιού με έλεγχο διαθεσιμότητας",
        "Καταγραφή στοιχείων επιβατών (ονοματεπώνυμο, ταυτότητα, ηλικία)",
        "Γρήγορη αναζήτηση κρατήσεων με πολλαπλά κριτήρια"
      ]
    },
    {
      id: "ticketing",
      name: "Έκδοση Εισιτηρίων",
      description: "Προηγμένο σύστημα έκδοσης και διαχείρισης εισιτηρίων",
      icon: <Printer className="h-5 w-5" />,
      features: [
        "Εκτύπωση εισιτηρίων σε μορφή PDF",
        "Δημιουργία εισιτηρίων με μοναδικούς κωδικούς QR",
        "Εκτύπωση boarding pass με πλήρη στοιχεία επιβίβασης",
        "Αυτόματη ενημέρωση κατάστασης πληρωμής στα εισιτήρια",
        "Δυνατότητα αποστολής εισιτηρίων μέσω email",
        "Εύκολος έλεγχος εισιτηρίων κατά την επιβίβαση",
        "Μοντέρνος σχεδιασμός με το λογότυπο της εταιρείας"
      ]
    },
    {
      id: "agencies",
      name: "Διασύνδεση Πρακτορείων",
      description: "Σύστημα διασύνδεσης με τουριστικά πρακτορεία",
      icon: <Users className="h-5 w-5" />,
      features: [
        "Διαχείριση πολλαπλών τουριστικών πρακτορείων",
        "Διαφορετικά επίπεδα πρόσβασης για κάθε πρακτορείο",
        "Δυνατότητα για κάθε πρακτορείο να διαχειρίζεται τους χρήστες του",
        "Παρακολούθηση κρατήσεων ανά πρακτορείο",
        "Αναφορές πωλήσεων και προμηθειών για κάθε πρακτορείο",
        "Προσαρμοσμένο περιβάλλον για κάθε συνεργαζόμενο πρακτορείο",
        "Ομαδοποίηση κρατήσεων ανά πρακτορείο"
      ]
    },
    {
      id: "reports",
      name: "Αναφορές & Στατιστικά",
      description: "Λεπτομερείς αναφορές και στατιστικά λειτουργίας",
      icon: <BarChart className="h-5 w-5" />,
      features: [
        "Συνολική εικόνα κρατήσεων ανά ημέρα, εβδομάδα, μήνα",
        "Στατιστικά πληρότητας ανά δρομολόγιο και προορισμό",
        "Αναφορές εσόδων ανά τύπο εισιτηρίου και προορισμό",
        "Ανάλυση πωλήσεων ανά πρακτορείο",
        "Εξαγωγή αναφορών σε PDF, Excel και CSV",
        "Δυνατότητα δημιουργίας προσαρμοσμένων αναφορών",
        "Γραφικές αναπαραστάσεις των δεδομένων σε πραγματικό χρόνο"
      ]
    },
    {
      id: "multiplatform",
      name: "Πρόσβαση από Πολλαπλές Συσκευές",
      description: "Λειτουργία σε όλες τις συσκευές με προσαρμοσμένο περιεχόμενο",
      icon: <Smartphone className="h-5 w-5" />,
      features: [
        "Πλήρως προσαρμοσμένο περιβάλλον για υπολογιστές και κινητές συσκευές",
        "Εφαρμογή ιστού που λειτουργεί σε όλους τους browsers",
        "Ειδικά διαμορφωμένες οθόνες για tablets και smartphones",
        "Λειτουργία εκτός σύνδεσης για βασικές λειτουργίες",
        "Συγχρονισμός δεδομένων όταν υπάρχει σύνδεση στο διαδίκτυο",
        "Ταχύτατη φόρτωση ακόμα και σε αργές συνδέσεις",
        "Αυτόματη προσαρμογή στο μέγεθος οθόνης"
      ]
    },
    {
      id: "security",
      name: "Ασφάλεια & Αξιοπιστία",
      description: "Κορυφαία ασφάλεια δεδομένων και σταθερή λειτουργία",
      icon: <Shield className="h-5 w-5" />,
      features: [
        "Ασφαλής αποθήκευση δεδομένων σε κρυπτογραφημένες βάσεις",
        "Καθημερινά αντίγραφα ασφαλείας δεδομένων",
        "Πιστοποιημένες διαδικασίες GDPR για την προστασία προσωπικών δεδομένων",
        "Διαφορετικά επίπεδα πρόσβασης και δικαιωμάτων χρηστών",
        "Αυτόματη καταγραφή όλων των ενεργειών για τον έλεγχο ασφάλειας",
        "Εξελιγμένες τεχνικές προστασίας από κακόβουλες επιθέσεις",
        "Σταθερή λειτουργία με χρόνο διαθεσιμότητας άνω του 99.9%"
      ]
    },
    {
      id: "support",
      name: "Υποστήριξη & Εκπαίδευση",
      description: "Ολοκληρωμένες υπηρεσίες υποστήριξης και εκπαίδευσης",
      icon: <HelpingHand className="h-5 w-5" />,
      features: [
        "Τεχνική υποστήριξη μέσω τηλεφώνου, email και live chat",
        "Αναλυτικά εγχειρίδια χρήσης και βιντεο-οδηγίες",
        "Προσωπική εκπαίδευση για το προσωπικό της εταιρείας",
        "Τακτικές ενημερώσεις και νέες λειτουργίες",
        "Άμεση επίλυση προβλημάτων από εξειδικευμένο προσωπικό",
        "Εξατομικευμένες συμβουλές για βέλτιστη χρήση του συστήματος",
        "Συνεχής βελτίωση βάσει των αναγκών και των προτάσεων των χρηστών"
      ]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container py-10">
        <div className="text-center mb-12">
          <Badge className="mb-2" variant="outline">E-Argonaftis</Badge>
          <h1 className="text-4xl font-bold mb-3">Δυνατότητες & Πακέτα Συνδρομής</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Ανακαλύψτε τις ολοκληρωμένες δυνατότητες του συστήματος κρατήσεων "E-Argonaftis" 
            και επιλέξτε το πακέτο που ταιριάζει στις ανάγκες σας.
          </p>
        </div>
        
        <Tabs defaultValue="system" className="mb-12">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="system">Δυνατότητες Συστήματος</TabsTrigger>
            <TabsTrigger value="packages">Πακέτα Συνδρομής</TabsTrigger>
          </TabsList>
          
          {/* Δυνατότητες Συστήματος */}
          <TabsContent value="system" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {systemFeatures.map((feature) => (
                <Card key={feature.id} className="h-full flex flex-col">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        {feature.icon}
                      </div>
                      <CardTitle>{feature.name}</CardTitle>
                    </div>
                    <CardDescription>{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <ul className="space-y-2">
                      {feature.features.map((item, index) => (
                        <li key={index} className="flex gap-2">
                          <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                          <span className="text-sm">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          {/* Πακέτα Συνδρομής */}
          <TabsContent value="packages" className="mt-6">
            <div className="grid gap-6 md:grid-cols-3">
              {subscriptionPackages.map((pkg) => (
                <Card key={pkg.id} className={`h-full flex flex-col relative ${pkg.popular ? "border-primary shadow-lg" : ""}`}>
                  {pkg.popular && (
                    <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-amber-500">
                      Προτεινόμενο
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle>{pkg.name}</CardTitle>
                    <div className="mt-2 mb-2">
                      <span className="text-3xl font-bold">{pkg.price}€</span>
                      <span className="text-muted-foreground">/έτος</span>
                    </div>
                    <CardDescription>{pkg.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <ul className="space-y-3">
                      {pkg.features.map((feature, index) => (
                        <li key={index} className={`flex items-start gap-2 ${!feature.available ? "text-muted-foreground" : ""}`}>
                          <div className="mt-0.5">
                            {feature.available ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <X className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            {feature.icon}
                            <span className="text-sm">{feature.name}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <div className="p-6 pt-0 mt-auto">
                    <Button 
                      className="w-full" 
                      variant={pkg.popular ? "default" : "outline"}
                      onClick={() => setLocation("/register-shipowner")}
                    >
                      Εγγραφή
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
            
            <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-dashed text-center">
              <p className="text-sm text-muted-foreground">
                Όλα τα πακέτα περιλαμβάνουν <strong>έκπτωση 20%</strong> για κάθε επιπλέον πλοίο που προσθέτετε στον λογαριασμό σας.
                Για εξειδικευμένες λύσεις και μεγαλύτερους στόλους, <a href="#" className="text-primary underline">επικοινωνήστε μαζί μας</a>.
              </p>
            </div>
          </TabsContent>
        </Tabs>
        
        {/* Custom Package Builder */}
        <div className="mt-12 mb-6">
          <div className="text-center mb-8">
            <Badge className="mb-2" variant="outline">Νέα Λειτουργία</Badge>
            <h2 className="text-3xl font-bold mb-3">Δημιουργήστε το Δικό σας Πακέτο</h2>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
              Προσαρμόστε τα χαρακτηριστικά του πακέτου σας για να ταιριάζει ακριβώς στις ανάγκες της επιχείρησής σας και λάβετε άμεσα προσφορά.
            </p>
          </div>
          
          {!showCustomPackageForm ? (
            <div className="text-center">
              <Button 
                size="lg" 
                onClick={() => {
                  setShowCustomPackageForm(true);
                  setCustomPackagePrice(calculateCustomPackagePrice());
                }}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                <Settings className="mr-2 h-5 w-5" />
                Προσαρμογή Πακέτου
              </Button>
            </div>
          ) : (
            <Card className="max-w-4xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Wrench className="h-5 w-5 mr-2" />
                  Διαμόρφωση Προσαρμοσμένου Πακέτου
                </CardTitle>
                <CardDescription>
                  Επιλέξτε τα χαρακτηριστικά που χρειάζεστε και δείτε την προσφορά σε πραγματικό χρόνο
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Βασικές Πληροφορίες */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Βασικές Επιλογές</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>
                        <Ship className="h-4 w-4 inline mr-2" />
                        Αριθμός Πλοίων
                      </Label>
                      <div className="flex items-center gap-4">
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            if (customPackage.ships > 1) {
                              updateCustomPackage('ships', customPackage.ships - 1);
                            }
                          }}
                        >-</Button>
                        <div className="w-12 text-center font-medium">{customPackage.ships}</div>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            updateCustomPackage('ships', customPackage.ships + 1);
                          }}
                        >+</Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Έκπτωση 20% για κάθε επιπλέον πλοίο</p>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>
                        <Users className="h-4 w-4 inline mr-2" />
                        Αριθμός Πρακτορείων
                      </Label>
                      <div className="flex items-center gap-4">
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            if (customPackage.agencies > 1) {
                              updateCustomPackage('agencies', customPackage.agencies - 1);
                            }
                          }}
                        >-</Button>
                        <div className="w-12 text-center font-medium">{customPackage.agencies}</div>
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            updateCustomPackage('agencies', customPackage.agencies + 1);
                          }}
                        >+</Button>
                      </div>
                      <p className="text-xs text-muted-foreground">+50€ για κάθε πρακτορείο πάνω από 5</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Users className="h-4 w-4 mr-2" />
                      Χωρητικότητα Πλοίου (θέσεις)
                    </Label>
                    <div className="flex items-center gap-4">
                      <div className="w-10 text-right">100</div>
                      <Slider 
                        defaultValue={[100]}
                        min={100}
                        max={500}
                        step={10}
                        value={[customPackage.seats]}
                        onValueChange={(value) => updateCustomPackage('seats', value[0])}
                        className="flex-1"
                      />
                      <div className="w-10">{customPackage.seats}</div>
                    </div>
                    <p className="text-xs text-muted-foreground">Προσαρμόστε τη χωρητικότητα του πλοίου σας</p>
                  </div>
                </div>
                
                <Separator />
                
                {/* Επιπλέον Λειτουργίες */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Επιπλέον Λειτουργίες</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={customPackage.advancedReports}
                        onCheckedChange={(checked) => updateCustomPackage('advancedReports', checked)}
                      />
                      <Label className="flex-1">
                        <BarChart className="h-4 w-4 inline mr-2" />
                        Προηγμένες Αναφορές και Στατιστικά
                        <p className="text-xs text-muted-foreground">+100€</p>
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={customPackage.prioritySupport}
                        onCheckedChange={(checked) => updateCustomPackage('prioritySupport', checked)}
                      />
                      <Label className="flex-1">
                        <HelpingHand className="h-4 w-4 inline mr-2" />
                        Υποστήριξη Προτεραιότητας 24/7
                        <p className="text-xs text-muted-foreground">+150€</p>
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={customPackage.realTimeMonitoring}
                        onCheckedChange={(checked) => updateCustomPackage('realTimeMonitoring', checked)}
                      />
                      <Label className="flex-1">
                        <Clock className="h-4 w-4 inline mr-2" />
                        Παρακολούθηση σε Πραγματικό Χρόνο
                        <p className="text-xs text-muted-foreground">+200€</p>
                      </Label>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Switch 
                        checked={customPackage.customization}
                        onCheckedChange={(checked) => updateCustomPackage('customization', checked)}
                      />
                      <Label className="flex-1">
                        <Cpu className="h-4 w-4 inline mr-2" />
                        Εξατομικευμένη Παραμετροποίηση
                        <p className="text-xs text-muted-foreground">+300€</p>
                      </Label>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Επιπλέον Απαιτήσεις (προαιρετικά)</Label>
                    <Input 
                      placeholder="Περιγράψτε τυχόν επιπλέον ανάγκες που έχετε..."
                      value={customPackage.additionalFeatures}
                      onChange={(e) => updateCustomPackage('additionalFeatures', e.target.value)}
                    />
                  </div>
                </div>
                
                <Separator />
                
                {/* Στοιχεία Επικοινωνίας */}
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Στοιχεία Επικοινωνίας</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Επωνυμία Εταιρείας</Label>
                      <Input 
                        placeholder="π.χ. Ναυτιλιακή Εταιρεία ΑΕ"
                        value={customPackage.companyName}
                        onChange={(e) => updateCustomPackage('companyName', e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Email Επικοινωνίας</Label>
                      <Input 
                        placeholder="π.χ. info@example.com"
                        type="email"
                        value={customPackage.email}
                        onChange={(e) => updateCustomPackage('email', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                
                {/* Σύνοψη Πακέτου */}
                <div className="bg-muted/30 p-4 rounded-lg border border-dashed">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium">Σύνοψη Προσφοράς</h3>
                    <Badge variant="outline">
                      <Euro className="h-4 w-4 mr-1" />
                      Ετήσια Συνδρομή
                    </Badge>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Βασικό πακέτο ({customPackage.seats} θέσεις)</span>
                      <span className="font-medium">
                        {customPackage.seats <= 100 ? "500€" : 
                         customPackage.seats <= 200 ? "900€" : 
                         customPackage.seats <= 350 ? "1490€" : 
                         `${Math.round(1490 + ((customPackage.seats - 350) / 50) * 200)}€`}
                      </span>
                    </div>
                    
                    {customPackage.ships > 1 && (
                      <div className="flex justify-between">
                        <span>{customPackage.ships - 1} επιπλέον πλοία (-20%)</span>
                        <span className="font-medium">
                          +{Math.round((customPackage.seats <= 100 ? 500 : customPackage.seats <= 200 ? 900 : 1490) * 0.8 * (customPackage.ships - 1))}€
                        </span>
                      </div>
                    )}
                    
                    {customPackage.agencies > 5 && (
                      <div className="flex justify-between">
                        <span>{customPackage.agencies - 5} επιπλέον πρακτορεία</span>
                        <span className="font-medium">+{(customPackage.agencies - 5) * 50}€</span>
                      </div>
                    )}
                    
                    {customPackage.advancedReports && (
                      <div className="flex justify-between">
                        <span>Προηγμένες Αναφορές και Στατιστικά</span>
                        <span className="font-medium">+100€</span>
                      </div>
                    )}
                    
                    {customPackage.prioritySupport && (
                      <div className="flex justify-between">
                        <span>Υποστήριξη Προτεραιότητας 24/7</span>
                        <span className="font-medium">+150€</span>
                      </div>
                    )}
                    
                    {customPackage.realTimeMonitoring && (
                      <div className="flex justify-between">
                        <span>Παρακολούθηση σε Πραγματικό Χρόνο</span>
                        <span className="font-medium">+200€</span>
                      </div>
                    )}
                    
                    {customPackage.customization && (
                      <div className="flex justify-between">
                        <span>Εξατομικευμένη Παραμετροποίηση</span>
                        <span className="font-medium">+300€</span>
                      </div>
                    )}
                    
                    <Separator className="my-2" />
                    
                    <div className="flex justify-between text-lg font-bold">
                      <span>Συνολική Τιμή</span>
                      <span className="text-primary">{customPackagePrice}€/έτος</span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <div className="p-6 pt-0 flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowCustomPackageForm(false)}
                >
                  Ακύρωση
                </Button>
                <Button 
                  onClick={handleCustomPackageSubmit}
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full"></div>
                      Υποβολή...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Λήψη Προσφοράς
                    </>
                  )}
                </Button>
              </div>
            </Card>
          )}
        </div>
        
        <div className="text-center mt-12">
          <Button size="lg" onClick={() => setLocation("/register-shipowner")}>
            Εγγραφείτε Τώρα
          </Button>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}