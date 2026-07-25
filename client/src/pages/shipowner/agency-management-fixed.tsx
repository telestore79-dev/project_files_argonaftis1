import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Eye, Edit, Trash2, Users, Ship, CheckCircle, XCircle, Power } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { ShipownerNavigation } from "@/components/shipowner-navigation";

interface Agency {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  taxId?: string | null;
  description?: string | null;
  shipId?: number | null;
  username?: string | null;
  password?: string | null;
  shipId2?: string | null;
  username2?: string | null;
  password2?: string | null;
  shipId3?: string | null;
  username3?: string | null;
  password3?: string | null;
  isActive?: boolean | null;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

interface Ship {
  id: number;
  name: string;
  type?: string | null;
  isActive?: boolean | null;
}

interface NewAgencyForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  taxId: string;
  description: string;
  shipId: string;
  username: string;
  password: string;
  shipId2?: string;
  username2?: string;
  password2?: string;
  shipId3?: string;
  username3?: string;
  password3?: string;
}

export default function AgencyManagementFixed() {
  const { toast } = useToast();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [shipownerId, setShipownerId] = useState<number | null>(null);

  // Παίρνουμε το shipowner ID από το session ή fallback στο 17
  useEffect(() => {
    const shipownerSession = sessionStorage.getItem('shipowner_session');
    console.log('Shipowner session:', shipownerSession);
    
    if (shipownerSession) {
      try {
        const sessionData = JSON.parse(shipownerSession);
        console.log('Session data:', sessionData);
        if (sessionData.shipownerId) {
          console.log('Setting shipownerId from session:', sessionData.shipownerId);
          setShipownerId(sessionData.shipownerId);
          return;
        }
      } catch (error) {
        console.error('Error parsing shipowner session:', error);
      }
    }
    
    // Fallback για το hardcoded shipowner ID
    console.log('No valid session found, using fallback shipownerId: 17');
    setShipownerId(17);
  }, []);

  const [formData, setFormData] = useState<NewAgencyForm>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    taxId: "",
    description: "",
    shipId: "",
    username: "",
    password: "",
    shipId2: "",
    username2: "",
    password2: "",
    shipId3: "",
    username3: "",
    password3: "",
  });

  const [editFormData, setEditFormData] = useState<any>({});

  // Fetch agencies and ships data
  const { data: agencies, isLoading: agenciesLoading } = useQuery({
    queryKey: [`/api/agencies/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId,
    queryFn: async () => {
      console.log('Fetching agencies for shipowner:', shipownerId);
      const response = await fetch(`/api/agencies/by-shipowner/${shipownerId}`);
      if (!response.ok) throw new Error('Failed to fetch agencies');
      const data = await response.json();
      console.log('Agencies response:', data);
      console.log('Agencies type:', typeof data, 'isArray:', Array.isArray(data));
      return data;
    }
  });

  const { data: ships, isLoading: shipsLoading } = useQuery({
    queryKey: ['/api/ships'],
    queryFn: async () => {
      const response = await fetch('/api/ships');
      if (!response.ok) {
        throw new Error('Failed to fetch ships');
      }
      return response.json();
    },
  });

  // Create agency mutation
  const createAgencyMutation = useMutation({
    mutationFn: async (newAgency: NewAgencyForm) => {
      const response = await fetch('/api/agencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shipownerId: shipownerId,
          ...newAgency,
          shipId: newAgency.shipId ? parseInt(newAgency.shipId) : null,
        }),
      });
      if (!response.ok) throw new Error('Failed to create agency');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/agencies/by-shipowner/${shipownerId}`] });
      setShowAddDialog(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        taxId: "",
        description: "",
        shipId: "",
        username: "",
        password: "",
        shipId2: "",
        username2: "",
        password2: "",
        shipId3: "",
        username3: "",
        password3: "",
      });
      toast({ title: "Επιτυχία", description: "Το πρακτορείο δημιουργήθηκε με επιτυχία!" });
    },
    onError: () => {
      toast({ title: "Σφάλμα", description: "Αποτυχία δημιουργίας πρακτορείου", variant: "destructive" });
    },
  });

  // Update agency mutation
  const updateAgencyMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      const response = await fetch(`/api/agencies/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update agency');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/agencies/by-shipowner/${shipownerId}`] });
      setIsEditModalOpen(false);
      toast({ title: "Επιτυχία", description: "Το πρακτορείο ενημερώθηκε με επιτυχία!" });
    },
    onError: () => {
      toast({ title: "Σφάλμα", description: "Αποτυχία ενημέρωσης πρακτορείου", variant: "destructive" });
    },
  });

  // Delete agency mutation
  const deleteAgencyMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/agencies/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete agency');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/agencies/by-shipowner/18'] });
      toast({ title: "Επιτυχία", description: "Το πρακτορείο διαγράφηκε με επιτυχία!" });
    },
    onError: () => {
      toast({ title: "Σφάλμα", description: "Αποτυχία διαγραφής πρακτορείου", variant: "destructive" });
    },
  });

  // Toggle agency active status mutation
  const toggleAgencyStatusMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const response = await fetch(`/api/agencies/${id}`, { 
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive })
      });
      if (!response.ok) throw new Error('Failed to update agency status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/agencies/by-shipowner/17'] });
      toast({ title: "Επιτυχία", description: "Η κατάσταση του πρακτορείου ενημερώθηκε!" });
    },
    onError: () => {
      toast({ title: "Σφάλμα", description: "Αποτυχία ενημέρωσης κατάστασης", variant: "destructive" });
    },
  });

  const handleViewAgency = (agency: Agency) => {
    setSelectedAgency(agency);
    setIsViewModalOpen(true);
  };

  const handleEditAgency = (agency: Agency) => {
    setSelectedAgency(agency);
    setEditFormData({
      name: agency.name,
      email: agency.email,
      phone: agency.phone || "",
      address: agency.address || "",
      city: agency.city || "",
      taxId: agency.taxId || "",
      description: agency.description || "",
      username: agency.username || "",
      password: agency.password || "",
      shipId: agency.shipId?.toString() || "",
      username2: agency.username2 || "",
      password2: agency.password2 || "",
      shipId2: agency.shipId2?.toString() || "",
      username3: agency.username3 || "",
      password3: agency.password3 || "",
      shipId3: agency.shipId3?.toString() || "",
    });
    setIsEditModalOpen(true);
  };

  const handleDeleteAgency = (agency: Agency) => {
    if (confirm(`Είστε σίγουροι ότι θέλετε να διαγράψετε το πρακτορείο "${agency.name}";`)) {
      deleteAgencyMutation.mutate(agency.id);
    }
  };

  const handleToggleAgencyStatus = (agency: Agency) => {
    const action = agency.isActive ? "απενεργοποιήσετε" : "ενεργοποιήσετε";
    if (confirm(`Είστε σίγουροι ότι θέλετε να ${action} το πρακτορείο "${agency.name}";`)) {
      toggleAgencyStatusMutation.mutate({ id: agency.id, isActive: !agency.isActive });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAgencyMutation.mutate(formData);
  };

  const filteredAgencies = Array.isArray(agencies) 
    ? agencies.filter((agency: Agency) =>
        agency.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agency.email.toLowerCase().includes(searchTerm.toLowerCase())
      ) 
    : [];

  if (agenciesLoading || shipsLoading) {
    return <div className="p-6">Φόρτωση...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/agency-management"
        shipownerName="Πλοιοκτήτης"
      />

      <div className="p-6 max-w-7xl mx-auto">
        <div className="container">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Διαχείριση Πρακτορείων</h1>
          <p className="text-gray-600 mt-2">Διαχειριστείτε τα πρακτορεία που συνεργάζονται με τα πλοία σας</p>
        </div>
        <Button onClick={() => setShowAddDialog(true)} size="lg">
          <Plus className="h-5 w-5 mr-2" />
          Προσθήκη Πρακτορείου
        </Button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <Input
          placeholder="Αναζήτηση πρακτορείων..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      {/* Agencies List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Πρακτορεία ({filteredAgencies.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredAgencies.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Δεν βρέθηκαν πρακτορεία</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredAgencies.map((agency: Agency) => (
                <div key={agency.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{agency.name}</h3>
                        <Badge variant={agency.isActive ? "default" : "secondary"}>
                          {agency.isActive ? "Ενεργό" : "Ανενεργό"}
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-1">{agency.email}</p>
                      {agency.phone && <p className="text-gray-600 mb-1">📞 {agency.phone}</p>}
                      {agency.city && <p className="text-gray-600">📍 {agency.city}</p>}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleViewAgency(agency)}>
                        <Eye className="h-4 w-4 mr-1" />
                        Προβολή
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleEditAgency(agency)}>
                        <Edit className="h-4 w-4 mr-1" />
                        Επεξεργασία
                      </Button>
                      <Button 
                        variant={agency.isActive ? "outline" : "default"}
                        size="sm" 
                        onClick={() => handleToggleAgencyStatus(agency)}
                        disabled={toggleAgencyStatusMutation.isPending}
                        className={agency.isActive ? "text-orange-600 border-orange-600 hover:bg-orange-50" : "bg-green-600 hover:bg-green-700 text-white"}
                      >
                        {agency.isActive ? (
                          <>
                            <Power className="h-4 w-4 mr-1" />
                            {toggleAgencyStatusMutation.isPending ? 'Απενεργοποίηση...' : 'Απενεργοποίηση'}
                          </>
                        ) : (
                          <>
                            <Power className="h-4 w-4 mr-1" />
                            {toggleAgencyStatusMutation.isPending ? 'Ενεργοποίηση...' : 'Ενεργοποίηση'}
                          </>
                        )}
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        onClick={() => handleDeleteAgency(agency)}
                        disabled={deleteAgencyMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        {deleteAgencyMutation.isPending ? 'Διαγραφή...' : 'Διαγραφή'}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Agency Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Προσθήκη Νέου Πρακτορείου</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Όνομα Πρακτορείου *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="π.χ. Skiathos Travel"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="info@agency.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Τηλέφωνο</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="210 1234567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">Πόλη</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Αθήνα"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address">Διεύθυνση</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Οδός 123, ΤΚ 12345"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxId">ΑΦΜ</Label>
                <Input
                  id="taxId"
                  value={formData.taxId}
                  onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                  placeholder="123456789"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Περιγραφή</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Σύντομη περιγραφή του πρακτορείου..."
                rows={3}
              />
            </div>

            {/* Ship Access */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium mb-4">Πρόσβαση σε Πλοία</h3>
              
              {/* First Ship */}
              <div className="border rounded-lg p-4 mb-4 bg-blue-50">
                <h4 className="font-medium mb-3 text-blue-700">1η Αντιστοίχηση - Κύριο Πλοίο</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="shipId">Επιλογή Πλοίου *</Label>
                    <Select value={formData.shipId} onValueChange={(value) => setFormData({ ...formData, shipId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε πλοίο" />
                      </SelectTrigger>
                      <SelectContent>
                        {ships?.map((ship: Ship) => (
                          <SelectItem key={ship.id} value={ship.id.toString()}>
                            {ship.name} {ship.type && `(${ship.type})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username *</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="π.χ. agency_001"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="Ασφαλής κωδικός"
                      required
                    />
                  </div>
                  <div className="col-span-3 flex gap-2 mt-3">
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        toast({ title: "Κωδικοί αποθηκεύτηκαν", description: "Οι κωδικοί για το 1ο πλοίο αποθηκεύτηκαν προσωρινά" });
                      }}
                      disabled={!formData.shipId || !formData.username || !formData.password}
                    >
                      Αποθήκευση
                    </Button>
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          shipId: "",
                          username: "",
                          password: ""
                        });
                        toast({ title: "Reset", description: "Οι κωδικοί για το 1ο πλοίο καθαρίστηκαν" });
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
                
                {/* Display saved credentials */}
                {formData.username && formData.password && (
                  <div className="mt-3 p-3 bg-blue-100 border border-blue-200 rounded-lg">
                    <h6 className="font-medium text-blue-800 text-sm mb-2">Οι κωδικοί σου είναι:</h6>
                    <div className="space-y-1 text-sm">
                      <p><strong>Username:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{formData.username}</span></p>
                      <p><strong>Password:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{formData.password}</span></p>
                    </div>
                  </div>
                )}
              </div>

              {/* Second Ship */}
              <div className="border rounded-lg p-4 mb-4 bg-green-50">
                <h4 className="font-medium mb-3 text-green-700">2η Αντιστοίχηση - Δευτερεύον Πλοίο (Προαιρετικό)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="shipId2">Επιλογή Πλοίου</Label>
                    <Select value={formData.shipId2} onValueChange={(value) => setFormData({ ...formData, shipId2: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε πλοίο" />
                      </SelectTrigger>
                      <SelectContent>
                        {ships?.map((ship: Ship) => (
                          <SelectItem key={ship.id} value={ship.id.toString()}>
                            {ship.name} {ship.type && `(${ship.type})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username2">Username</Label>
                    <Input
                      id="username2"
                      value={formData.username2}
                      onChange={(e) => setFormData({ ...formData, username2: e.target.value })}
                      placeholder="π.χ. agency_002"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password2">Password</Label>
                    <Input
                      id="password2"
                      value={formData.password2}
                      onChange={(e) => setFormData({ ...formData, password2: e.target.value })}
                      placeholder="Ασφαλής κωδικός"
                    />
                  </div>
                  <div className="col-span-3 flex gap-2 mt-3">
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        toast({ title: "Κωδικοί αποθηκεύτηκαν", description: "Οι κωδικοί για το 2ο πλοίο αποθηκεύτηκαν προσωρινά" });
                      }}
                      disabled={!formData.shipId2 || !formData.username2 || !formData.password2}
                    >
                      Αποθήκευση
                    </Button>
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          shipId2: "",
                          username2: "",
                          password2: ""
                        });
                        toast({ title: "Reset", description: "Οι κωδικοί για το 2ο πλοίο καθαρίστηκαν" });
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
                
                {/* Display saved credentials */}
                {formData.username2 && formData.password2 && (
                  <div className="mt-3 p-3 bg-green-100 border border-green-200 rounded-lg">
                    <h6 className="font-medium text-green-800 text-sm mb-2">Οι κωδικοί σου είναι:</h6>
                    <div className="space-y-1 text-sm">
                      <p><strong>Username:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{formData.username2}</span></p>
                      <p><strong>Password:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{formData.password2}</span></p>
                    </div>
                  </div>
                )}
              </div>

              {/* Third Ship */}
              <div className="border rounded-lg p-4 mb-4 bg-purple-50">
                <h4 className="font-medium mb-3 text-purple-700">3η Αντιστοίχηση - Τριτεύον Πλοίο (Προαιρετικό)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="shipId3">Επιλογή Πλοίου</Label>
                    <Select value={formData.shipId3} onValueChange={(value) => setFormData({ ...formData, shipId3: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε πλοίο" />
                      </SelectTrigger>
                      <SelectContent>
                        {ships?.map((ship: Ship) => (
                          <SelectItem key={ship.id} value={ship.id.toString()}>
                            {ship.name} {ship.type && `(${ship.type})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username3">Username</Label>
                    <Input
                      id="username3"
                      value={formData.username3}
                      onChange={(e) => setFormData({ ...formData, username3: e.target.value })}
                      placeholder="π.χ. agency_003"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password3">Password</Label>
                    <Input
                      id="password3"
                      value={formData.password3}
                      onChange={(e) => setFormData({ ...formData, password3: e.target.value })}
                      placeholder="Ασφαλής κωδικός"
                    />
                  </div>
                  <div className="col-span-3 flex gap-2 mt-3">
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        toast({ title: "Κωδικοί αποθηκεύτηκαν", description: "Οι κωδικοί για το 3ο πλοίο αποθηκεύτηκαν προσωρινά" });
                      }}
                      disabled={!formData.shipId3 || !formData.username3 || !formData.password3}
                    >
                      Αποθήκευση
                    </Button>
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          shipId3: "",
                          username3: "",
                          password3: ""
                        });
                        toast({ title: "Reset", description: "Οι κωδικοί για το 3ο πλοίο καθαρίστηκαν" });
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
                
                {/* Display saved credentials */}
                {formData.username3 && formData.password3 && (
                  <div className="mt-3 p-3 bg-purple-100 border border-purple-200 rounded-lg">
                    <h6 className="font-medium text-purple-800 text-sm mb-2">Οι κωδικοί σου είναι:</h6>
                    <div className="space-y-1 text-sm">
                      <p><strong>Username:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{formData.username3}</span></p>
                      <p><strong>Password:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{formData.password3}</span></p>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 leading-relaxed">
                  <strong>💡 Σημείωση:</strong> Κάθε πρακτορείο μπορεί να έχει πρόσβαση σε έως 3 διαφορετικά πλοία 
                  με ξεχωριστούς κωδικούς πρόσβασης για κάθε πλοίο. Αυτό εξασφαλίζει μέγιστη ασφάλεια και ευελιξία.
                </p>
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                Ακύρωση
              </Button>
              <Button type="submit" disabled={createAgencyMutation.isPending}>
                {createAgencyMutation.isPending ? 'Δημιουργία...' : 'Δημιουργία Πρακτορείου'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Agency Dialog */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Επεξεργασία Πρακτορείου - {selectedAgency?.name}</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={(e) => {
            e.preventDefault();
            if (selectedAgency) {
              updateAgencyMutation.mutate({ id: selectedAgency.id, data: editFormData });
            }
          }} className="space-y-6">
            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Όνομα Πρακτορείου *</Label>
                <Input
                  id="edit-name"
                  value={editFormData.name || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  placeholder="π.χ. Skiathos Travel"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editFormData.email || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  placeholder="info@agency.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Τηλέφωνο</Label>
                <Input
                  id="edit-phone"
                  value={editFormData.phone || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  placeholder="210 1234567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-city">Πόλη</Label>
                <Input
                  id="edit-city"
                  value={editFormData.city || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                  placeholder="Αθήνα"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-address">Διεύθυνση</Label>
                <Input
                  id="edit-address"
                  value={editFormData.address || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  placeholder="Οδός 123, ΤΚ 12345"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-taxId">ΑΦΜ</Label>
                <Input
                  id="edit-taxId"
                  value={editFormData.taxId || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, taxId: e.target.value })}
                  placeholder="123456789"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Περιγραφή</Label>
              <Textarea
                id="edit-description"
                value={editFormData.description || ""}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                placeholder="Σύντομη περιγραφή του πρακτορείου..."
                rows={3}
              />
            </div>

            {/* Ship Access */}
            <div className="border-t pt-6">
              <h3 className="text-lg font-medium mb-4">Πρόσβαση σε Πλοία</h3>
              
              {/* First Ship */}
              <div className="border rounded-lg p-4 mb-4 bg-blue-50">
                <h4 className="font-medium mb-3 text-blue-700">1η Αντιστοίχηση - Κύριο Πλοίο</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-shipId">Επιλογή Πλοίου</Label>
                    <Select value={editFormData.shipId || ""} onValueChange={(value) => setEditFormData({ ...editFormData, shipId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε πλοίο" />
                      </SelectTrigger>
                      <SelectContent>
                        {ships?.map((ship: Ship) => (
                          <SelectItem key={ship.id} value={ship.id.toString()}>
                            {ship.name} {ship.type && `(${ship.type})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-username">Username</Label>
                    <Input
                      id="edit-username"
                      value={editFormData.username || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, username: e.target.value })}
                      placeholder="π.χ. agency_001"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-password">Password</Label>
                    <Input
                      id="edit-password"
                      value={editFormData.password || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                      placeholder="Ασφαλής κωδικός"
                    />
                  </div>
                  <div className="col-span-3 flex gap-2 mt-3">
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        toast({ title: "Κωδικοί αποθηκεύτηκαν", description: "Οι κωδικοί για το 1ο πλοίο αποθηκεύτηκαν προσωρινά" });
                      }}
                      disabled={!editFormData.shipId || !editFormData.username || !editFormData.password}
                    >
                      Αποθήκευση
                    </Button>
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        setEditFormData({
                          ...editFormData,
                          shipId: "",
                          username: "",
                          password: ""
                        });
                        toast({ title: "Reset", description: "Οι κωδικοί για το 1ο πλοίο καθαρίστηκαν" });
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
                
                {/* Display saved credentials */}
                {editFormData.username && editFormData.password && (
                  <div className="mt-3 p-3 bg-blue-100 border border-blue-200 rounded-lg">
                    <h6 className="font-medium text-blue-800 text-sm mb-2">Οι κωδικοί σου είναι:</h6>
                    <div className="space-y-1 text-sm">
                      <p><strong>Username:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{editFormData.username}</span></p>
                      <p><strong>Password:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{editFormData.password}</span></p>
                    </div>
                  </div>
                )}
              </div>

              {/* Second Ship */}
              <div className="border rounded-lg p-4 mb-4 bg-green-50">
                <h4 className="font-medium mb-3 text-green-700">2η Αντιστοίχηση - Δευτερεύον Πλοίο (Προαιρετικό)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-shipId2">Επιλογή Πλοίου</Label>
                    <Select value={editFormData.shipId2 || ""} onValueChange={(value) => setEditFormData({ ...editFormData, shipId2: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε πλοίο" />
                      </SelectTrigger>
                      <SelectContent>
                        {ships?.map((ship: Ship) => (
                          <SelectItem key={ship.id} value={ship.id.toString()}>
                            {ship.name} {ship.type && `(${ship.type})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-username2">Username</Label>
                    <Input
                      id="edit-username2"
                      value={editFormData.username2 || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, username2: e.target.value })}
                      placeholder="π.χ. agency_002"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-password2">Password</Label>
                    <Input
                      id="edit-password2"
                      value={editFormData.password2 || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, password2: e.target.value })}
                      placeholder="Ασφαλής κωδικός"
                    />
                  </div>
                  <div className="col-span-3 flex gap-2 mt-3">
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        toast({ title: "Κωδικοί αποθηκεύτηκαν", description: "Οι κωδικοί για το 2ο πλοίο αποθηκεύτηκαν προσωρινά" });
                      }}
                      disabled={!editFormData.shipId2 || !editFormData.username2 || !editFormData.password2}
                    >
                      Αποθήκευση
                    </Button>
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        setEditFormData({
                          ...editFormData,
                          shipId2: "",
                          username2: "",
                          password2: ""
                        });
                        toast({ title: "Reset", description: "Οι κωδικοί για το 2ο πλοίο καθαρίστηκαν" });
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
                
                {/* Display saved credentials */}
                {editFormData.username2 && editFormData.password2 && (
                  <div className="mt-3 p-3 bg-green-100 border border-green-200 rounded-lg">
                    <h6 className="font-medium text-green-800 text-sm mb-2">Οι κωδικοί σου είναι:</h6>
                    <div className="space-y-1 text-sm">
                      <p><strong>Username:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{editFormData.username2}</span></p>
                      <p><strong>Password:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{editFormData.password2}</span></p>
                    </div>
                  </div>
                )}
              </div>

              {/* Third Ship */}
              <div className="border rounded-lg p-4 mb-4 bg-purple-50">
                <h4 className="font-medium mb-3 text-purple-700">3η Αντιστοίχηση - Τριτεύον Πλοίο (Προαιρετικό)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-shipId3">Επιλογή Πλοίου</Label>
                    <Select value={editFormData.shipId3 || ""} onValueChange={(value) => setEditFormData({ ...editFormData, shipId3: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε πλοίο" />
                      </SelectTrigger>
                      <SelectContent>
                        {ships?.map((ship: Ship) => (
                          <SelectItem key={ship.id} value={ship.id.toString()}>
                            {ship.name} {ship.type && `(${ship.type})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-username3">Username</Label>
                    <Input
                      id="edit-username3"
                      value={editFormData.username3 || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, username3: e.target.value })}
                      placeholder="π.χ. agency_003"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-password3">Password</Label>
                    <Input
                      id="edit-password3"
                      value={editFormData.password3 || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, password3: e.target.value })}
                      placeholder="Ασφαλής κωδικός"
                    />
                  </div>
                  <div className="col-span-3 flex gap-2 mt-3">
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        toast({ title: "Κωδικοί αποθηκεύτηκαν", description: "Οι κωδικοί για το 3ο πλοίο αποθηκεύτηκαν προσωρινά" });
                      }}
                      disabled={!editFormData.shipId3 || !editFormData.username3 || !editFormData.password3}
                    >
                      Αποθήκευση
                    </Button>
                    <Button 
                      type="button" 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        setEditFormData({
                          ...editFormData,
                          shipId3: "",
                          username3: "",
                          password3: ""
                        });
                        toast({ title: "Reset", description: "Οι κωδικοί για το 3ο πλοίο καθαρίστηκαν" });
                      }}
                    >
                      Reset
                    </Button>
                  </div>
                </div>
                
                {/* Display saved credentials */}
                {editFormData.username3 && editFormData.password3 && (
                  <div className="mt-3 p-3 bg-purple-100 border border-purple-200 rounded-lg">
                    <h6 className="font-medium text-purple-800 text-sm mb-2">Οι κωδικοί σου είναι:</h6>
                    <div className="space-y-1 text-sm">
                      <p><strong>Username:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{editFormData.username3}</span></p>
                      <p><strong>Password:</strong> <span className="font-mono bg-white px-2 py-1 rounded">{editFormData.password3}</span></p>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditModalOpen(false)}>
                Ακύρωση
              </Button>
              <Button type="submit" disabled={updateAgencyMutation.isPending}>
                {updateAgencyMutation.isPending ? 'Ενημέρωση...' : 'Ενημέρωση Πρακτορείου'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Agency Dialog */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Προβολή Πρακτορείου - {selectedAgency?.name}</DialogTitle>
          </DialogHeader>
          
          {selectedAgency && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-700">Όνομα</h4>
                  <p className="text-gray-900">{selectedAgency.name}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Email</h4>
                  <p className="text-gray-900">{selectedAgency.email}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Τηλέφωνο</h4>
                  <p className="text-gray-900">{selectedAgency.phone || 'Δεν έχει οριστεί'}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Πόλη</h4>
                  <p className="text-gray-900">{selectedAgency.city || 'Δεν έχει οριστεί'}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Διεύθυνση</h4>
                  <p className="text-gray-900">{selectedAgency.address || 'Δεν έχει οριστεί'}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">ΑΦΜ</h4>
                  <p className="text-gray-900">{selectedAgency.taxId || 'Δεν έχει οριστεί'}</p>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Κατάσταση</h4>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    selectedAgency.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedAgency.isActive ? 'Ενεργό' : 'Ανενεργό'}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-700">Ημερομηνία Δημιουργίας</h4>
                  <p className="text-gray-900">
                    {new Date(selectedAgency.createdAt).toLocaleDateString('el-GR')}
                  </p>
                </div>
              </div>
              
              {selectedAgency.description && (
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Περιγραφή</h4>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedAgency.description}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <h4 className="font-medium text-gray-700 mb-3">Πρόσβαση σε Πλοία</h4>
                <div className="space-y-3">
                  {selectedAgency.shipId && (
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <h5 className="font-medium text-blue-700">Κύριο Πλοίο</h5>
                      <p className="text-sm text-blue-600">
                        Username: <span className="font-mono">{selectedAgency.username}</span>
                      </p>
                    </div>
                  )}
                  {selectedAgency.shipId2 && (
                    <div className="bg-green-50 p-3 rounded-lg">
                      <h5 className="font-medium text-green-700">Δευτερεύον Πλοίο</h5>
                      <p className="text-sm text-green-600">
                        Username: <span className="font-mono">{selectedAgency.username2}</span>
                      </p>
                    </div>
                  )}
                  {selectedAgency.shipId3 && (
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <h5 className="font-medium text-purple-700">Τριτεύον Πλοίο</h5>
                      <p className="text-sm text-purple-600">
                        Username: <span className="font-mono">{selectedAgency.username3}</span>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Κλείσιμο
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        </div>
      </div>
    </div>
  );
}