import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ShipEditModal } from "@/components/ship-edit-modal";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Ship, 
  Building2, 
  Route,
  Users, 
  LogOut, 
  Settings, 
  Plus,
  Eye,
  Edit,
  ArrowLeft,
  Shield,
  Lock,
  Unlock
} from "lucide-react";

interface Shipowner {
  id: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
}

interface Ship {
  id: number;
  name: string;
  capacity: number;
  description: string;
  isActive: boolean;
}

interface ShipRoute {
  id: number;
  origin: string;
  destination: string;
  departureTime: string;
  duration: number;
  regularPrice: number;
  reducedPrice: number;
  isActive: boolean;
}

export default function ShipownerDashboard() {
  const [, setLocation] = useLocation();
  
  // Διάβασμα του shipowner ID από το URL
  const urlParams = new URLSearchParams(window.location.search);
  const shipownerIdFromUrl = urlParams.get('shipowner');
  const [selectedShipownerId] = useState<number>(
    shipownerIdFromUrl ? parseInt(shipownerIdFromUrl) : 6
  );
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedShip, setSelectedShip] = useState<Ship | null>(null);
  const [isShipModalOpen, setIsShipModalOpen] = useState(false);
  const [isViewMode, setIsViewMode] = useState(false);
  const { toast } = useToast();

  // Έλεγχος αν ο χρήστης είναι υπερδιαχειριστής
  useEffect(() => {
    const adminSession = sessionStorage.getItem("admin_session");
    if (adminSession) {
      setIsAdminMode(true);
    }
  }, []);

  // Φόρτωση στοιχείων πλοιοκτήτη
  const { data: shipowner } = useQuery({
    queryKey: ['/api/shipowners', selectedShipownerId],
    queryFn: () => fetch(`/api/shipowners/${selectedShipownerId}`).then(res => res.json()),
  });

  // Φόρτωση πλοίων
  const { data: ships } = useQuery({
    queryKey: ['/api/ships/by-shipowner', selectedShipownerId],
    queryFn: () => fetch(`/api/ships/by-shipowner/${selectedShipownerId}`).then(res => res.json()),
    enabled: !!selectedShipownerId && !isNaN(selectedShipownerId),
  });

  // Φόρτωση δρομολογίων
  const { data: routes } = useQuery({
    queryKey: ['/api/routes/by-shipowner', selectedShipownerId],
    queryFn: () => fetch(`/api/routes/by-shipowner/${selectedShipownerId}`).then(res => res.json()),
  });

  // Φόρτωση πρακτορείων που συνεργάζονται
  const { data: agencies } = useQuery({
    queryKey: ['/api/agencies/by-shipowner', selectedShipownerId],
    queryFn: () => fetch(`/api/agencies/by-shipowner/${selectedShipownerId}`).then(res => res.json()),
  });

  const handleLogout = () => {
    setLocation("/");
  };

  const handleBackToAdmin = () => {
    setLocation("/admin/dashboard");
  };

  const toggleEditMode = () => {
    setEditMode(!editMode);
    toast({
      title: editMode ? "Λειτουργία Ανάγνωσης" : "Λειτουργία Επεξεργασίας",
      description: editMode ? "Επιστροφή σε λειτουργία προβολής μόνο" : "Ενεργοποιήθηκε η λειτουργία επεξεργασίας",
      variant: editMode ? "default" : "destructive"
    });
  };

  const handleViewShip = (ship: Ship) => {
    setSelectedShip(ship);
    setIsViewMode(true);
    setIsShipModalOpen(true);
  };

  const handleEditShip = (ship: Ship) => {
    if (isAdminMode && !editMode) {
      toast({
        title: "Περιορισμένη Πρόσβαση",
        description: "Ενεργοποιήστε τη λειτουργία επεξεργασίας για αλλαγές",
        variant: "destructive"
      });
      return;
    }
    setSelectedShip(ship);
    setIsViewMode(false);
    setIsShipModalOpen(true);
  };

  const handleCloseShipModal = () => {
    setIsShipModalOpen(false);
    setSelectedShip(null);
    setIsViewMode(false);
  };

  const handleViewRoute = (route: ShipRoute) => {
    toast({
      title: "Προβολή Δρομολογίου",
      description: `${route.origin} → ${route.destination}`,
    });
  };

  const handleEditRoute = (route: ShipRoute) => {
    if (isAdminMode && !editMode) {
      toast({
        title: "Περιορισμένη Πρόσβαση",
        description: "Ενεργοποιήστε τη λειτουργία επεξεργασίας για αλλαγές",
        variant: "destructive"
      });
      return;
    }
    toast({
      title: "Επεξεργασία Δρομολογίου",
      description: `Επεξεργασία: ${route.origin} → ${route.destination}`,
    });
  };

  const handleManageAgency = (agency: any) => {
    if (isAdminMode && !editMode) {
      toast({
        title: "Περιορισμένη Πρόσβαση",
        description: "Ενεργοποιήστε τη λειτουργία επεξεργασίας για αλλαγές",
        variant: "destructive"
      });
      return;
    }
    toast({
      title: "Διαχείριση Πρακτορείου",
      description: `Διαχείριση: ${agency.name}`,
    });
  };

  if (!shipowner) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner-management"
        shipownerName={shipowner.name}
        subscriptionPackage="recommended"
      />
      {/* Admin Navigation Header */}
      {isAdminMode && (
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white py-3 px-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={handleBackToAdmin}
                className="text-white hover:bg-white/10 text-sm"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Επιστροφή στο Admin Dashboard
              </Button>
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4" />
                <span className="text-sm font-medium">Λειτουργία Υπερδιαχειριστή</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <span className="text-sm">Τεχνική Υποστήριξη:</span>
                <Switch
                  checked={editMode}
                  onCheckedChange={toggleEditMode}
                  className="data-[state=checked]:bg-red-500"
                />
                {editMode ? (
                  <div className="flex items-center space-x-1">
                    <Unlock className="h-4 w-4 text-red-300" />
                    <span className="text-sm text-red-300 font-medium">Επεξεργασία Ενεργή</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-1">
                    <Lock className="h-4 w-4 text-green-300" />
                    <span className="text-sm text-green-300 font-medium">Μόνο Ανάγνωση</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header with Navigation Spacing */}
      <header className="lg:ml-80 bg-white border-b shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Ship className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">{shipowner.name}</h1>
                <p className="text-sm text-gray-500">
                  {isAdminMode ? "Προβολή από Υπερδιαχειριστή" : "Διαχείριση Πλοιοκτήτη"}
                  {isAdminMode && editMode && " • Λειτουργία Επεξεργασίας Ενεργή"}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{shipowner.city}</span>
              {!isAdminMode && (
                <Button variant="outline" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Αποσύνδεση
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with Navigation Spacing */}
      <main className="lg:ml-80 max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 transition-all duration-300">
        {/* Στατιστικά Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Πλοία</CardTitle>
              <Ship className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{ships?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                Ενεργά πλοία στόλου
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Δρομολόγια</CardTitle>
              <Route className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{routes?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                Διαθέσιμα δρομολόγια
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Πρακτορεία</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{agencies?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                Συνεργαζόμενα πρακτορεία
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Συνολική Χωρητικότητα</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Array.isArray(ships) ? ships.reduce((total: number, ship: Ship) => total + ship.capacity, 0) : 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Θέσεις σε όλα τα πλοία
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs για διαχείριση */}
        <Tabs defaultValue="ships" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="ships">Πλοία</TabsTrigger>
            <TabsTrigger value="routes">Δρομολόγια</TabsTrigger>
            <TabsTrigger value="agencies">Πρακτορεία</TabsTrigger>
            <TabsTrigger value="settings">Ρυθμίσεις</TabsTrigger>
          </TabsList>

          {/* Tab Πλοία */}
          <TabsContent value="ships">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Διαχείριση Πλοίων</CardTitle>
                    <CardDescription>
                      Διαχείριση των πλοίων του στόλου σας
                    </CardDescription>
                  </div>
                  <Button disabled={isAdminMode && !editMode}>
                    <Plus className="h-4 w-4 mr-2" />
                    Νέο Πλοίο
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {ships && ships.length > 0 ? (
                  <div className="space-y-4">
                    {ships.map((ship: Ship) => (
                      <div key={ship.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-lg">{ship.name}</h4>
                            <p className="text-sm text-muted-foreground">
                              Χωρητικότητα: {ship.capacity} επιβάτες
                            </p>
                            <p className="text-sm">{ship.description}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={ship.isActive ? "default" : "secondary"}>
                              {ship.isActive ? "Ενεργό" : "Ανενεργό"}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleViewShip(ship)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Προβολή
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              disabled={isAdminMode && !editMode}
                              onClick={() => handleEditShip(ship)}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Επεξεργασία
                            </Button>
                            <Button 
                              size="sm" 
                              disabled={isAdminMode && !editMode}
                              onClick={() => setLocation(`/shipowner/ship-settings?shipId=${ship.id}`)}
                            >
                              <Settings className="h-4 w-4 mr-2" />
                              Ρυθμίσεις Πλοίου
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Ship className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Δεν υπάρχουν πλοία στον στόλο</p>
                    <Button 
                      className="mt-4"
                      disabled={isAdminMode && !editMode}
                      onClick={() => handleEditShip(null)}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Προσθήκη Πρώτου Πλοίου
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Δρομολόγια */}
          <TabsContent value="routes">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Διαχείριση Δρομολογίων</CardTitle>
                    <CardDescription>
                      Διαχείριση των δρομολογίων και τιμών
                    </CardDescription>
                  </div>
                  <Button disabled={isAdminMode && !editMode}>
                    <Plus className="h-4 w-4 mr-2" />
                    Νέο Δρομολόγιο
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {routes && routes.length > 0 ? (
                  <div className="space-y-4">
                    {routes.map((route: ShipRoute) => (
                      <div key={route.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-lg">
                              {route.origin} → {route.destination}
                            </h4>
                            <p className="text-sm text-muted-foreground">
                              Αναχώρηση: {route.departureTime} • Διάρκεια: {route.duration} λεπτά
                            </p>
                            <div className="flex gap-4 mt-2">
                              <span className="text-sm">
                                Κανονικό: €{(route.regularPrice / 100).toFixed(2)}
                              </span>
                              <span className="text-sm">
                                Μειωμένο: €{(route.reducedPrice / 100).toFixed(2)}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={route.isActive ? "default" : "secondary"}>
                              {route.isActive ? "Ενεργό" : "Ανενεργό"}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleViewRoute(route)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Προβολή
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              disabled={isAdminMode && !editMode}
                              onClick={() => handleEditRoute(route)}
                            >
                              <Edit className="h-4 w-4 mr-2" />
                              Επεξεργασία
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Route className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Δεν υπάρχουν δρομολόγια</p>
                    <Button 
                      className="mt-4"
                      disabled={isAdminMode && !editMode}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Προσθήκη Πρώτου Δρομολογίου
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Πρακτορεία */}
          <TabsContent value="agencies">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Συνεργαζόμενα Πρακτορεία</CardTitle>
                    <CardDescription>
                      Διαχείριση πρακτορείων που μπορούν να κάνουν κρατήσεις
                    </CardDescription>
                  </div>
                  <Button disabled={isAdminMode && !editMode}>
                    <Plus className="h-4 w-4 mr-2" />
                    Νέο Πρακτορείο
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {agencies && agencies.length > 0 ? (
                  <div className="space-y-4">
                    {agencies.map((agency: any) => (
                      <div key={agency.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-lg">{agency.name}</h4>
                            <p className="text-sm text-muted-foreground">{agency.email}</p>
                            <p className="text-sm">{agency.phone} • {agency.city}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={agency.isActive ? "default" : "secondary"}>
                              {agency.isActive ? "Ενεργό" : "Ανενεργό"}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              disabled={isAdminMode && !editMode}
                              onClick={() => handleManageAgency(agency)}
                            >
                              <Settings className="h-4 w-4 mr-2" />
                              Διαχείριση
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Δεν υπάρχουν συνεργαζόμενα πρακτορεία</p>
                    <Button 
                      className="mt-4"
                      disabled={isAdminMode && !editMode}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Προσθήκη Πρώτου Πρακτορείου
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Ρυθμίσεις */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Ρυθμίσεις Εταιρείας</CardTitle>
                <CardDescription>
                  Διαχείριση στοιχείων και ρυθμίσεων της εταιρείας
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Όνομα Εταιρείας</label>
                      <p className="text-lg">{shipowner.name}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Email</label>
                      <p className="text-lg">{shipowner.email}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Τηλέφωνο</label>
                      <p className="text-lg">{shipowner.phone}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Πόλη</label>
                      <p className="text-lg">{shipowner.city}</p>
                    </div>
                  </div>
                  <div className="pt-4">
                    <Button>
                      <Edit className="h-4 w-4 mr-2" />
                      Επεξεργασία Στοιχείων
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Modal επεξεργασίας πλοίου */}
      <ShipEditModal
        ship={selectedShip}
        isOpen={isShipModalOpen}
        onClose={handleCloseShipModal}
        isAdminMode={isAdminMode}
        editMode={!isViewMode}
      />
    </div>
  );
}