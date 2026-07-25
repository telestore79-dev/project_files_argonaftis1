import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Package, 
  ArrowLeft,
  Ship,
  Building2,
  Users,
  Euro,
  CheckCircle,
  Calculator,
  Sparkles
} from "lucide-react";

interface PackageConfig {
  maxShips: number;
  maxAgencies: number;
  maxSeatsPerShip: number;
  features: string[];
  monthlyPrice: number;
}

const baseFeatures = [
  "Βασική Διαχείριση Κρατήσεων",
  "Email Υποστήριξη",
  "Βασικά Αναφορές"
];

const advancedFeatures = [
  "Προηγμένη Διαχείριση Δρομολογίων",
  "Ομαδικές Κρατήσεις",
  "Προηγμένα Αναφορές & Analytics",
  "24/7 Τηλεφωνική Υποστήριξη",
  "API Πρόσβαση",
  "Προσαρμοσμένες Αναφορές",
  "SMS Ειδοποιήσεις",
  "Αυτόματο Backup",
  "Πολλαπλές Γλώσσες"
];

export default function CustomPackage() {
  const [config, setConfig] = useState<PackageConfig>({
    maxShips: 1,
    maxAgencies: 5,
    maxSeatsPerShip: 100,
    features: [...baseFeatures],
    monthlyPrice: 0
  });

  const { toast } = useToast();

  // Υπολογισμός τιμής
  const calculatePrice = () => {
    let basePrice = 300; // Βασική τιμή
    
    // Κόστος πλοίων
    basePrice += (config.maxShips - 1) * 200;
    
    // Κόστος πρακτορείων
    basePrice += Math.max(0, config.maxAgencies - 3) * 50;
    
    // Κόστος χωρητικότητας
    basePrice += Math.max(0, config.maxSeatsPerShip - 50) * 2;
    
    // Κόστος προηγμένων χαρακτηριστικών
    const advancedCount = config.features.filter(f => advancedFeatures.includes(f)).length;
    basePrice += advancedCount * 100;
    
    return Math.round(basePrice);
  };

  const handleSliderChange = (field: keyof PackageConfig, value: number[]) => {
    setConfig(prev => ({
      ...prev,
      [field]: value[0],
      monthlyPrice: calculatePrice()
    }));
  };

  const toggleFeature = (feature: string) => {
    setConfig(prev => ({
      ...prev,
      features: prev.features.includes(feature)
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature],
      monthlyPrice: calculatePrice()
    }));
  };

  const handleSubmit = () => {
    toast({
      title: "Αίτηση Υποβλήθηκε",
      description: `Το προσαρμοσμένο πακέτο σας (€${calculatePrice()}/μήνα) θα αξιολογηθεί εντός 24 ωρών`,
    });
  };

  const currentPrice = calculatePrice();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/custom-package"
        shipownerName="Πλοιοκτήτης"
        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="lg:ml-80 bg-white border-b transition-all duration-300">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => window.history.back()}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Επιστροφή
            </Button>
            <div className="flex items-center gap-3">
              <Package className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">Προσαρμοσμένο Πακέτο</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-80 container mx-auto px-4 py-8 transition-all duration-300">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Configuration Panel */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-500" />
                  Δημιουργήστε το Ιδανικό Πακέτο
                </CardTitle>
                <CardDescription>
                  Προσαρμόστε τις παραμέτρους σύμφωνα με τις ανάγκες σας
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                {/* Αριθμός Πλοίων */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="flex items-center gap-2">
                      <Ship className="h-4 w-4 text-blue-500" />
                      Μέγιστος Αριθμός Πλοίων
                    </Label>
                    <Badge variant="outline">{config.maxShips} πλοία</Badge>
                  </div>
                  <Slider
                    value={[config.maxShips]}
                    onValueChange={(value) => handleSliderChange('maxShips', value)}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1</span>
                    <span>10</span>
                  </div>
                </div>

                {/* Αριθμός Πρακτορείων */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-green-500" />
                      Μέγιστος Αριθμός Πρακτορείων
                    </Label>
                    <Badge variant="outline">{config.maxAgencies} πρακτορεία</Badge>
                  </div>
                  <Slider
                    value={[config.maxAgencies]}
                    onValueChange={(value) => handleSliderChange('maxAgencies', value)}
                    max={50}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>1</span>
                    <span>50</span>
                  </div>
                </div>

                {/* Χωρητικότητα ανά Πλοίο */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Label className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-orange-500" />
                      Μέγιστη Χωρητικότητα ανά Πλοίο
                    </Label>
                    <Badge variant="outline">{config.maxSeatsPerShip} θέσεις</Badge>
                  </div>
                  <Slider
                    value={[config.maxSeatsPerShip]}
                    onValueChange={(value) => handleSliderChange('maxSeatsPerShip', value)}
                    max={500}
                    min={50}
                    step={10}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>50</span>
                    <span>500</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Χαρακτηριστικά */}
            <Card>
              <CardHeader>
                <CardTitle>Επιλογή Χαρακτηριστικών</CardTitle>
                <CardDescription>
                  Επιλέξτε τα χαρακτηριστικά που χρειάζεστε
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Βασικά Χαρακτηριστικά */}
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Βασικά Χαρακτηριστικά (Περιλαμβάνονται)
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {baseFeatures.map((feature) => (
                        <div key={feature} className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Προηγμένα Χαρακτηριστικά */}
                  <div>
                    <h4 className="font-medium mb-3">
                      Προηγμένα Χαρακτηριστικά (+€100/μήνα έκαστο)
                    </h4>
                    <div className="grid grid-cols-1 gap-2">
                      {advancedFeatures.map((feature) => (
                        <div 
                          key={feature} 
                          className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
                            config.features.includes(feature) 
                              ? 'bg-blue-50 border border-blue-200' 
                              : 'bg-gray-50 hover:bg-gray-100'
                          }`}
                          onClick={() => toggleFeature(feature)}
                        >
                          <div className={`h-4 w-4 rounded border ${
                            config.features.includes(feature)
                              ? 'bg-blue-500 border-blue-500'
                              : 'border-gray-300'
                          } flex items-center justify-center`}>
                            {config.features.includes(feature) && (
                              <CheckCircle className="h-3 w-3 text-white" />
                            )}
                          </div>
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Price Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-green-500" />
                  Σύνοψη Πακέτου
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Configuration Summary */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Πλοία:</span>
                    <span className="font-medium">{config.maxShips}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Πρακτορεία:</span>
                    <span className="font-medium">{config.maxAgencies}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Θέσεις/Πλοίο:</span>
                    <span className="font-medium">{config.maxSeatsPerShip}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Χαρακτηριστικά:</span>
                    <span className="font-medium">{config.features.length}</span>
                  </div>
                </div>

                <hr />

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Βασική τιμή:</span>
                    <span>€300</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Επιπλέον πλοία:</span>
                    <span>€{(config.maxShips - 1) * 200}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Επιπλέον πρακτορεία:</span>
                    <span>€{Math.max(0, config.maxAgencies - 3) * 50}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Επιπλέον χωρητικότητα:</span>
                    <span>€{Math.max(0, config.maxSeatsPerShip - 50) * 2}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Προηγμένα χαρακτηριστικά:</span>
                    <span>€{config.features.filter(f => advancedFeatures.includes(f)).length * 100}</span>
                  </div>
                </div>

                <hr />

                {/* Total Price */}
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 flex items-center justify-center gap-2">
                    <Euro className="h-8 w-8" />
                    {currentPrice}
                  </div>
                  <p className="text-sm text-gray-600">ανά μήνα</p>
                </div>

                {/* Submit Button */}
                <Button 
                  className="w-full bg-green-600 hover:bg-green-700"
                  onClick={handleSubmit}
                >
                  Υποβολή Αίτησης
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  Η αίτησή σας θα αξιολογηθεί εντός 24 ωρών
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}