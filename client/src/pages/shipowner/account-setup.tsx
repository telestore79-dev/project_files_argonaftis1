import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  User, 
  ArrowLeft,
  Save,
  Mail,
  Phone,
  MapPin,
  Building,
  Shield
} from "lucide-react";

export default function AccountSetup() {
  const [formData, setFormData] = useState({
    companyName: "KAPETAN NIKOLAS",
    contactPerson: "Νικόλαος Στεφάνης",
    email: "stefanis@maritime.gr",
    phone: "+30 6976646616",
    address: "Πειραιάς 185 31",
    city: "Πειραιάς",
    vatNumber: "123456789",
    description: "Ναυτιλιακή εταιρεία με εμπειρία στις ακτοπλοϊκές συγκοινωνίες"
  });

  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    toast({
      title: "Στοιχεία Ενημερώθηκαν",
      description: "Τα στοιχεία του λογαριασμού σας αποθηκεύτηκαν επιτυχώς",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/account-setup"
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
              <User className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">Ρύθμιση Λογαριασμού</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-80 container mx-auto px-4 py-8 transition-all duration-300">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5 text-blue-500" />
                Στοιχεία Εταιρείας
              </CardTitle>
              <CardDescription>
                Διαχειριστείτε τα βασικά στοιχεία της εταιρείας σας
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="companyName">Επωνυμία Εταιρείας *</Label>
                  <Input
                    id="companyName"
                    value={formData.companyName}
                    onChange={(e) => handleInputChange('companyName', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="contactPerson">Υπεύθυνος Επικοινωνίας *</Label>
                  <Input
                    id="contactPerson"
                    value={formData.contactPerson}
                    onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    Τηλέφωνο *
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Διεύθυνση
                </Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">Πόλη</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="vatNumber">ΑΦΜ</Label>
                  <Input
                    id="vatNumber"
                    value={formData.vatNumber}
                    onChange={(e) => handleInputChange('vatNumber', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Περιγραφή Εταιρείας</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Security Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-500" />
                Ρυθμίσεις Ασφαλείας
              </CardTitle>
              <CardDescription>
                Διαχειριστείτε τις ρυθμίσεις ασφαλείας του λογαριασμού σας
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Αλλαγή Κωδικού Πρόσβασης</h4>
                  <p className="text-sm text-gray-600">
                    Ενημερώστε τον κωδικό πρόσβασής σας για μεγαλύτερη ασφάλεια
                  </p>
                </div>
                <Button variant="outline">
                  Αλλαγή Κωδικού
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Διπλή Επιβεβαίωση (2FA)</h4>
                  <p className="text-sm text-gray-600">
                    Προσθέστε επιπλέον επίπεδο ασφάλειας στον λογαριασμό σας
                  </p>
                </div>
                <Button variant="outline">
                  Ενεργοποίηση
                </Button>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <h4 className="font-medium">Ιστορικό Συνδέσεων</h4>
                  <p className="text-sm text-gray-600">
                    Δείτε πότε και από που έχετε συνδεθεί
                  </p>
                </div>
                <Button variant="outline">
                  Προβολή
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Ειδοποιήσεις</CardTitle>
              <CardDescription>
                Επιλέξτε τις ειδοποιήσεις που θέλετε να λαμβάνετε
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Email Ειδοποιήσεις</h4>
                  <p className="text-sm text-gray-600">
                    Λαμβάνετε ειδοποιήσεις για νέες κρατήσεις και ενημερώσεις
                  </p>
                </div>
                <input type="checkbox" defaultChecked className="toggle" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">SMS Ειδοποιήσεις</h4>
                  <p className="text-sm text-gray-600">
                    Λαμβάνετε SMS για επείγουσες ειδοποιήσεις
                  </p>
                </div>
                <input type="checkbox" className="toggle" />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Εβδομαδιαίες Αναφορές</h4>
                  <p className="text-sm text-gray-600">
                    Λαμβάνετε εβδομαδιαία σύνοψη των κρατήσεων
                  </p>
                </div>
                <input type="checkbox" defaultChecked className="toggle" />
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="flex justify-end">
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
              <Save className="h-4 w-4 mr-2" />
              Αποθήκευση Αλλαγών
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}