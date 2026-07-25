import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Ship, MapPin, Users, Clock, AlertTriangle, LogOut, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock data για το demo
const mockPartnerships = [
  {
    id: 1,
    code: "travel_agency_argo_001",
    shipName: "ΑΡΓΩ",
    destination: "Βόρειες Σποράδες",
    isActive: true,
    sessionExpiry: "14:30",
    commissionRate: "8%",
    maxUsers: 5,
    activeBookings: 45
  },
  {
    id: 2,
    code: "travel_agency_poseidon_002",
    shipName: "ΠΟΣΕΙΔΩΝ",
    destination: "Κυκλάδες",
    isActive: true,
    sessionExpiry: "15:15",
    commissionRate: "7%",
    maxUsers: 3,
    activeBookings: 23
  },
  {
    id: 3,
    code: "travel_agency_nereus_003",
    shipName: "ΝΗΡΕΥΣ",
    destination: "Ιόνιο",
    isActive: false,
    sessionExpiry: null,
    commissionRate: "6%",
    maxUsers: 4,
    activeBookings: 12
  }
];

const mockBookings = {
  1: [
    { id: 101, passenger: "Μαρία Παπαδοπούλου", destination: "Σκιάθος", date: "2024-05-25", status: "confirmed" },
    { id: 102, passenger: "Γιάννης Κοτσιός", destination: "Σκόπελος", date: "2024-05-25", status: "pending" },
    { id: 103, passenger: "Ελένη Νικολάου", destination: "Αλόννησος", date: "2024-05-26", status: "confirmed" }
  ],
  2: [
    { id: 201, passenger: "Νίκος Παντελής", destination: "Μύκονος", date: "2024-05-27", status: "confirmed" },
    { id: 202, passenger: "Σοφία Δημητρίου", destination: "Σαντορίνη", date: "2024-05-28", status: "pending" }
  ],
  3: [
    { id: 301, passenger: "Κώστας Αλεξίου", destination: "Κέρκυρα", date: "2024-05-29", status: "confirmed" }
  ]
};

export default function PartnershipDemo() {
  const [selectedPartnership, setSelectedPartnership] = useState<number | null>(null);
  const [sessionWarning, setSessionWarning] = useState(false);
  const { toast } = useToast();

  const currentPartnership = selectedPartnership ? mockPartnerships.find(p => p.id === selectedPartnership) : null;
  const currentBookings = selectedPartnership ? mockBookings[selectedPartnership as keyof typeof mockBookings] || [] : [];

  const handlePartnershipSelect = (partnershipId: string) => {
    const id = parseInt(partnershipId);
    setSelectedPartnership(id);
    const partnership = mockPartnerships.find(p => p.id === id);
    
    toast({
      title: "Επιλογή Συνεργασίας",
      description: `Συνδεθήκατε στο πλοίο ${partnership?.shipName}`,
    });

    // Simulate session warning after 5 seconds
    setTimeout(() => {
      setSessionWarning(true);
      toast({
        title: "Προειδοποίηση Συνεδρίας",
        description: "Η συνεδρία σας θα λήξει σε 5 λεπτά. Αποθηκεύστε την εργασία σας.",
        variant: "destructive"
      });
    }, 5000);
  };

  const handleLogout = () => {
    setSelectedPartnership(null);
    setSessionWarning(false);
    toast({
      title: "Αποσύνδεση",
      description: "Αποσυνδεθήκατε με ασφάλεια",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🚢 Demo: Σύστημα Πολλαπλών Συνεργασιών
          </h1>
          <p className="text-gray-600">
            Διαχείριση κρατήσεων για πολλαπλά πλοία με ξεχωριστούς κωδικούς ασφαλείας
          </p>
        </div>

        {/* Partnership Selection */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Ship className="h-5 w-5" />
              Επιλογή Συνεργασίας
            </CardTitle>
            <CardDescription>
              Επιλέξτε το πλοίο για το οποίο θέλετε να κάνετε κρατήσεις
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Διαθέσιμες Συνεργασίες</label>
                <Select onValueChange={handlePartnershipSelect}>
                  <SelectTrigger>
                    <SelectValue placeholder="Επιλέξτε πλοίο..." />
                  </SelectTrigger>
                  <SelectContent>
                    {mockPartnerships.map((partnership) => (
                      <SelectItem key={partnership.id} value={partnership.id.toString()}>
                        <div className="flex items-center gap-2">
                          <Ship className="h-4 w-4" />
                          <span>{partnership.shipName}</span>
                          <Badge variant={partnership.isActive ? "default" : "secondary"}>
                            {partnership.isActive ? "Ενεργό" : "Ανενεργό"}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {currentPartnership && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Κωδικός Συνεργασίας:</span>
                    <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {currentPartnership.code}
                    </code>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Προμήθεια:</span>
                    <span className="text-sm font-medium">{currentPartnership.commissionRate}</span>
                  </div>
                  {sessionWarning && (
                    <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-2 rounded">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-xs">Η συνεδρία λήγει σύντομα!</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Partnership Dashboard */}
        {currentPartnership && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Stats */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Στατιστικά</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Ενεργές Κρατήσεις</span>
                    <span className="font-bold text-blue-600">{currentPartnership.activeBookings}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Μέγιστοι Χρήστες</span>
                    <span className="font-bold">{currentPartnership.maxUsers}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Προορισμός</span>
                    <span className="font-medium">{currentPartnership.destination}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Session Info */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Ασφάλεια Συνεδρίας
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Λήξη Συνεδρίας</span>
                    <span className="font-bold text-green-600">
                      {currentPartnership.sessionExpiry || "Αδρανής"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Timeout</span>
                    <span className="font-medium">30 λεπτά</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleLogout}
                    className="w-full"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Ασφαλής Αποσύνδεση
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Γρήγορες Ενέργειες</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button className="w-full" size="sm">
                    <Users className="h-4 w-4 mr-2" />
                    Νέα Κράτηση
                  </Button>
                  <Button variant="outline" className="w-full" size="sm">
                    <MapPin className="h-4 w-4 mr-2" />
                    Προβολή Δρομολογίων
                  </Button>
                  <Button variant="outline" className="w-full" size="sm">
                    <Clock className="h-4 w-4 mr-2" />
                    Ιστορικό Κρατήσεων
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Bookings List */}
        {currentPartnership && (
          <Card>
            <CardHeader>
              <CardTitle>Κρατήσεις - {currentPartnership.shipName}</CardTitle>
              <CardDescription>
                Διαχείριση κρατήσεων για το επιλεγμένο πλοίο
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {currentBookings.map((booking) => (
                  <div 
                    key={booking.id} 
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium">{booking.passenger}</p>
                      <p className="text-sm text-gray-600">
                        {booking.destination} • {booking.date}
                      </p>
                    </div>
                    <Badge 
                      variant={booking.status === "confirmed" ? "default" : "secondary"}
                    >
                      {booking.status === "confirmed" ? "Επιβεβαιωμένη" : "Εκκρεμής"}
                    </Badge>
                  </div>
                ))}
                
                {currentBookings.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Ship className="h-12 w-12 mx-auto mb-4 opacity-30" />
                    <p>Δεν υπάρχουν κρατήσεις για αυτό το πλοίο</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Security Guidelines */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-800">🔒 Οδηγίες Ασφαλούς Χρήσης</CardTitle>
          </CardHeader>
          <CardContent className="text-blue-700">
            <ul className="space-y-2 text-sm">
              <li>• Χρησιμοποιείτε διαφορετικό browser για κάθε πλοίο</li>
              <li>• Κάντε logout όταν τελειώνετε την εργασία σας</li>
              <li>• Αποφεύγετε να αφήνετε ανοιχτές πολλές καρτέλες</li>
              <li>• Χρησιμοποιείτε Incognito/Private mode για επιπλέον ασφάλεια</li>
              <li>• Προσέχετε τις προειδοποιήσεις λήξης συνεδρίας</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}