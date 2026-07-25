import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Building2, Plus, Users, Mail, Phone, MapPin, CheckCircle, XCircle, Clock } from "lucide-react";

interface Agency {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  taxId: string;
  status: "active" | "pending" | "inactive";
  userCount: number;
  totalBookings: number;
  monthlyRevenue: number;
  createdAt: string;
}

export default function AgencyPartnership() {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAgency, setNewAgency] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    taxId: "",
    contactPerson: "",
    description: ""
  });

  // Φόρτωση πρακτορείων
  const { data: agencies, isLoading } = useQuery<Agency[]>({
    queryKey: ["/api/shipowner/agencies"],
    retry: 2,
  });

  // Προσθήκη νέου πρακτορείου
  const addAgencyMutation = useMutation({
    mutationFn: async (agencyData: typeof newAgency) => {
      const response = await apiRequest("POST", "/api/shipowner/agencies", agencyData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipowner/agencies"] });
      setIsAddDialogOpen(false);
      setNewAgency({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        taxId: "",
        contactPerson: "",
        description: ""
      });
      toast({
        title: "Επιτυχής προσθήκη!",
        description: "Το πρακτορείο προστέθηκε και θα λάβει οδηγίες πρόσβασης.",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η προσθήκη του πρακτορείου.",
      });
    },
  });

  // Ενεργοποίηση/Απενεργοποίηση πρακτορείου
  const toggleAgencyMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "active" | "inactive" }) => {
      const response = await apiRequest("PUT", `/api/shipowner/agencies/${id}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/shipowner/agencies"] });
      toast({
        title: "Κατάσταση ενημερώθηκε!",
        description: "Η κατάσταση του πρακτορείου άλλαξε επιτυχώς.",
      });
    },
  });

  const handleAddAgency = (e: React.FormEvent) => {
    e.preventDefault();
    addAgencyMutation.mutate(newAgency);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Ενεργό</Badge>;
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Εκκρεμεί</Badge>;
      case "inactive":
        return <Badge className="bg-red-100 text-red-800">Ανενεργό</Badge>;
      default:
        return <Badge variant="secondary">Άγνωστο</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Διαχείριση Πρακτορείων</h1>
        </div>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Διαχείριση Πρακτορείων</h1>
          <p className="text-muted-foreground">
            Προσθέστε και διαχειριστείτε τα συνεργαζόμενα πρακτορεία
          </p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Νέο Πρακτορείο
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Προσθήκη Νέου Πρακτορείου</DialogTitle>
              <DialogDescription>
                Συμπληρώστε τα στοιχεία του πρακτορείου που θέλετε να προσθέσετε
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleAddAgency} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Επωνυμία *</label>
                  <Input
                    value={newAgency.name}
                    onChange={(e) => setNewAgency({...newAgency, name: e.target.value})}
                    placeholder="π.χ. Ταξιδιωτικό Πρακτορείο Αιγαίο"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">ΑΦΜ *</label>
                  <Input
                    value={newAgency.taxId}
                    onChange={(e) => setNewAgency({...newAgency, taxId: e.target.value})}
                    placeholder="123456789"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email *</label>
                  <Input
                    type="email"
                    value={newAgency.email}
                    onChange={(e) => setNewAgency({...newAgency, email: e.target.value})}
                    placeholder="info@agency.gr"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Τηλέφωνο *</label>
                  <Input
                    value={newAgency.phone}
                    onChange={(e) => setNewAgency({...newAgency, phone: e.target.value})}
                    placeholder="210 1234567"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Διεύθυνση *</label>
                  <Input
                    value={newAgency.address}
                    onChange={(e) => setNewAgency({...newAgency, address: e.target.value})}
                    placeholder="Οδός και αριθμός"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Πόλη *</label>
                  <Input
                    value={newAgency.city}
                    onChange={(e) => setNewAgency({...newAgency, city: e.target.value})}
                    placeholder="Αθήνα"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Υπεύθυνος Επικοινωνίας</label>
                  <Input
                    value={newAgency.contactPerson}
                    onChange={(e) => setNewAgency({...newAgency, contactPerson: e.target.value})}
                    placeholder="Ονοματεπώνυμο"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Περιγραφή</label>
                <Textarea
                  value={newAgency.description}
                  onChange={(e) => setNewAgency({...newAgency, description: e.target.value})}
                  placeholder="Επιπλέον πληροφορίες για το πρακτορείο..."
                  rows={3}
                />
              </div>
              
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                  className="w-full"
                >
                  Ακύρωση
                </Button>
                <Button
                  type="submit"
                  disabled={addAgencyMutation.isPending}
                  className="w-full"
                >
                  {addAgencyMutation.isPending ? "Προσθήκη..." : "Προσθήκη Πρακτορείου"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Στατιστικά */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Συνολικά Πρακτορεία</p>
                <p className="text-2xl font-bold">{agencies?.length || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Ενεργά</p>
                <p className="text-2xl font-bold text-green-600">
                  {agencies?.filter(a => a.status === "active").length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Clock className="h-4 w-4 text-yellow-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Εκκρεμή</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {agencies?.filter(a => a.status === "pending").length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Users className="h-4 w-4 text-blue-600" />
              <div className="ml-2">
                <p className="text-sm font-medium text-muted-foreground">Συνολικοί Χρήστες</p>
                <p className="text-2xl font-bold text-blue-600">
                  {agencies?.reduce((sum, a) => sum + (a.userCount || 0), 0) || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Λίστα πρακτορείων */}
      <div className="grid gap-4">
        {agencies?.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Δεν υπάρχουν πρακτορεία</h3>
              <p className="text-muted-foreground mb-4">
                Προσθέστε το πρώτο πρακτορείο για να ξεκινήσετε τη συνεργασία
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Προσθήκη Πρακτορείου
              </Button>
            </CardContent>
          </Card>
        ) : (
          agencies?.map((agency) => (
            <Card key={agency.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {agency.name}
                      {getStatusBadge(agency.status)}
                    </CardTitle>
                    <CardDescription>ΑΦΜ: {agency.taxId}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant={agency.status === "active" ? "destructive" : "default"}
                      size="sm"
                      onClick={() => toggleAgencyMutation.mutate({
                        id: agency.id,
                        status: agency.status === "active" ? "inactive" : "active"
                      })}
                      disabled={toggleAgencyMutation.isPending}
                    >
                      {agency.status === "active" ? (
                        <>
                          <XCircle className="h-4 w-4 mr-1" />
                          Απενεργοποίηση
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Ενεργοποίηση
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="flex items-center text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground mr-2" />
                    {agency.email}
                  </div>
                  <div className="flex items-center text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground mr-2" />
                    {agency.phone}
                  </div>
                  <div className="flex items-center text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground mr-2" />
                    {agency.city}
                  </div>
                  <div className="flex items-center text-sm">
                    <Users className="h-4 w-4 text-muted-foreground mr-2" />
                    {agency.userCount || 0} χρήστες
                  </div>
                </div>
                
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-muted p-3 rounded">
                    <p className="text-sm font-medium">Κρατήσεις Μήνα</p>
                    <p className="text-lg font-bold">{agency.totalBookings || 0}</p>
                  </div>
                  <div className="bg-muted p-3 rounded">
                    <p className="text-sm font-medium">Έσοδα Μήνα</p>
                    <p className="text-lg font-bold">€{agency.monthlyRevenue || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}