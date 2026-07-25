import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Shield, 
  Users, 
  Ship, 
  Building2, 
  LogOut, 
  Settings, 
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock,
  Trash2,
  Key,
  CreditCard
} from "lucide-react";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const [adminUser, setAdminUser] = useState("");
  const [loginTime, setLoginTime] = useState<Date | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    // Έλεγχος εάν ο χρήστης είναι συνδεδεμένος ως admin
    const adminSession = sessionStorage.getItem("admin_session");
    const user = sessionStorage.getItem("admin_user");
    const time = sessionStorage.getItem("admin_login_time");

    if (!adminSession || !user) {
      setLocation("/admin/login");
      return;
    }

    setAdminUser(user);
    if (time) {
      setLoginTime(new Date(parseInt(time)));
    }
  }, [setLocation]);

  const handleLogout = () => {
    sessionStorage.removeItem("admin_session");
    sessionStorage.removeItem("admin_user");
    sessionStorage.removeItem("admin_login_time");
    
    toast({
      title: "Αποσύνδεση",
      description: "Αποσυνδεθήκατε με επιτυχία",
    });
    
    setLocation("/");
  };

  // Φόρτωση πραγματικών δεδομένων από τη βάση
  const { data: shipmownersData } = useQuery({
    queryKey: ['/api/owner/shipowners'],
    queryFn: () => fetch('/api/owner/shipowners-dev').then(res => res.json()),
  });

  const { data: agenciesData } = useQuery({
    queryKey: ['/api/owner/agencies'],
    queryFn: () => fetch('/api/owner/agencies-dev').then(res => res.json()),
  });

  const { data: usersData } = useQuery({
    queryKey: ['/api/owner/users'],
    queryFn: () => fetch('/api/owner/users-dev').then(res => res.json()),
  });

  const { data: bookingsData } = useQuery({
    queryKey: ['/api/owner/bookings'],
    queryFn: () => fetch('/api/owner/bookings-dev').then(res => res.json()),
  });

  const { data: shipsData } = useQuery({
    queryKey: ['/api/ships'],
    queryFn: () => fetch('/api/ships').then(res => res.json()),
  });

  // Mutation για διαγραφή πλοίου
  const deleteShipMutation = useMutation({
    mutationFn: async (shipId: number) => {
      const response = await fetch(`/api/ships/${shipId}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error('Σφάλμα κατά τη διαγραφή του πλοίου');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ships'] });
      toast({
        title: "Επιτυχία",
        description: "Το πλοίο διαγράφηκε επιτυχώς",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα",
        description: error.message || "Σφάλμα κατά τη διαγραφή του πλοίου",
        variant: "destructive",
      });
    },
  });

  // Mutation για απενεργοποίηση/ενεργοποίηση πλοίου
  const toggleShipStatusMutation = useMutation({
    mutationFn: async (shipId: number) => {
      const response = await fetch(`/api/ships/${shipId}/toggle-status`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error('Σφάλμα κατά την αλλαγή κατάστασης πλοίου');
      }
      return response.json();
    },
    onSuccess: (data) => {
      // Ενημέρωση όλων των βασικών query keys
      queryClient.invalidateQueries({ queryKey: ['/api/ships'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ships/by-shipowner'] });
      
      // Αν έχουμε το shipownerId από την απάντηση, ενημερώνουμε και τα συγκεκριμένα queries
      if (data.shipownerId) {
        queryClient.invalidateQueries({ queryKey: [`/api/ships/by-shipowner/${data.shipownerId}`] });
        queryClient.invalidateQueries({ queryKey: ['/api/shipowners', data.shipownerId] });
      }
      
      // Ενημέρωση όλων των queries που περιέχουν ships ή shipowners
      queryClient.invalidateQueries({ 
        predicate: (query) => {
          const key = query.queryKey[0];
          return typeof key === 'string' && (
            key.includes('/api/ships') || 
            key.includes('/api/shipowners')
          );
        }
      });
      
      toast({
        title: "Επιτυχία",
        description: "Η κατάσταση του πλοίου άλλαξε επιτυχώς",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα",
        description: error.message || "Σφάλμα κατά την αλλαγή κατάστασης",
        variant: "destructive",
      });
    },
  });

  // Mutation για απενεργοποίηση/ενεργοποίηση πλοιοκτήτη
  const toggleShipownerStatusMutation = useMutation({
    mutationFn: async (shipownerId: number) => {
      const response = await fetch(`/api/shipowners/${shipownerId}/toggle-status`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error('Σφάλμα κατά την αλλαγή κατάστασης');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/owner/shipowners-dev'] });
      queryClient.invalidateQueries({ queryKey: ['/api/shipowners'] });
      
      toast({
        title: "Επιτυχία",
        description: "Η κατάσταση του πλοιοκτήτη άλλαξε επιτυχώς",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα",
        description: error.message || "Σφάλμα κατά την αλλαγή κατάστασης",
        variant: "destructive",
      });
    },
  });

  const handleToggleShipownerStatus = (shipowner: any) => {
    const action = shipowner.status === 'approved' ? 'απενεργοποιήσετε' : 'ενεργοποιήσετε';
    const confirmAction = window.confirm(
      `Είστε σίγουροι ότι θέλετε να ${action} τον πλοιοκτήτη "${shipowner.name}"?`
    );
    
    if (confirmAction) {
      // Άμεση ενημέρωση του UI (optimistic update)
      const newStatus = shipowner.status === 'approved' ? 'suspended' : 'approved';
      queryClient.setQueryData(['/api/owner/shipowners'], (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.map((s: any) => 
          s.id === shipowner.id 
            ? { ...s, status: newStatus }
            : s
        );
      });
      
      toggleShipownerStatusMutation.mutate(shipowner.id);
    }
  };

  const handleToggleShipStatus = (ship: any) => {
    const action = ship.isActive ? 'απενεργοποιήσετε' : 'ενεργοποιήσετε';
    const confirmAction = window.confirm(
      `Είστε σίγουροι ότι θέλετε να ${action} το πλοίο "${ship.name}"?`
    );
    
    if (confirmAction) {
      // Άμεση ενημέρωση του UI (optimistic update)
      queryClient.setQueryData(['/api/ships'], (oldData: any) => {
        if (!oldData) return oldData;
        return oldData.map((s: any) => 
          s.id === ship.id 
            ? { ...s, isActive: !s.isActive }
            : s
        );
      });
      
      // Βρίσκουμε το shipownerId από τα δεδομένα του πλοίου
      const shipownerId = ship.shipownerId;
      
      // Ενημερώνουμε και τα δεδομένα του συγκεκριμένου πλοιοκτήτη
      if (shipownerId) {
        queryClient.setQueryData([`/api/ships/by-shipowner/${shipownerId}`], (oldData: any) => {
          if (!oldData) return oldData;
          return oldData.map((s: any) => 
            s.id === ship.id 
              ? { ...s, isActive: !s.isActive }
              : s
          );
        });
      }
      
      toggleShipStatusMutation.mutate(ship.id);
    }
  };

  const handleGenerateCredentials = (shipowner: any) => {
    const confirmGenerate = window.confirm(
      `Δημιουργία νέων κωδικών εισόδου για τον πλοιοκτήτη "${shipowner.name}"?\n\n` +
      `Θα δημιουργηθούν νέα στοιχεία σύνδεσης που θα σταλούν στο email: ${shipowner.email}`
    );
    
    if (confirmGenerate) {
      generateCredentialsMutation.mutate(shipowner.id);
    }
  };

  const generateCredentialsMutation = useMutation({
    mutationFn: async (shipownerId: number) => {
      const response = await fetch(`/api/admin/generate-credentials/${shipownerId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Σφάλμα κατά τη δημιουργία κωδικών');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Επιτυχής δημιουργία κωδικών",
        description: `Οι νέοι κωδικοί εισόδου στάλθηκαν στο email του πλοιοκτήτη`,
      });
      
      // Ενημέρωση των δεδομένων
      queryClient.invalidateQueries({ queryKey: ['/api/owner/shipowners-dev'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Σφάλμα",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeleteShip = (ship: any) => {
    const confirmDelete = window.confirm(
      `ΠΡΟΣΟΧΗ: Θα διαγραφεί οριστικά το πλοίο "${ship.name}"\n\n` +
      `Αυτή η ενέργεια θα διαγράψει:\n` +
      `• Το πλοίο και όλα τα στοιχεία του\n` +
      `• Όλες τις διαδρομές του πλοίου\n` +
      `• Όλους τους τύπους εισιτηρίων\n` +
      `• Όλες τις κρατήσεις (ΙΣΤΟΡΙΚΟ)\n\n` +
      `Η ενέργεια αυτή ΔΕΝ ΜΠΟΡΕΙ να αναιρεθεί!\n\n` +
      `Είστε σίγουροι ότι θέλετε να συνεχίσετε;`
    );
    
    if (confirmDelete) {
      const finalConfirm = window.confirm(
        `ΤΕΛΙΚΗ ΕΠΙΒΕΒΑΙΩΣΗ:\n\n` +
        `Πληκτρολογήστε "ΝΑΙ" για να επιβεβαιώσετε τη διαγραφή του πλοίου "${ship.name}"`
      );
      
      if (finalConfirm) {
        const userInput = window.prompt(
          `Για να ολοκληρώσετε τη διαγραφή, πληκτρολογήστε ακριβώς: DELETE-${ship.name.toUpperCase()}`
        );
        
        if (userInput === `DELETE-${ship.name.toUpperCase()}`) {
          deleteShipMutation.mutate(ship.id);
        } else {
          toast({
            title: "Ακύρωση",
            description: "Η διαγραφή ακυρώθηκε - εσφαλμένη επιβεβαίωση",
          });
        }
      }
    }
  };

  const stats = {
    totalShipowners: Array.isArray(shipmownersData) ? shipmownersData.length : 0,
    activeShipowners: Array.isArray(shipmownersData) ? shipmownersData.filter((s: any) => s.status === 'approved').length : 0,
    totalAgencies: Array.isArray(agenciesData) ? agenciesData.length : 0,
    activeAgencies: Array.isArray(agenciesData) ? agenciesData.filter((a: any) => a.isActive === true).length : 0,
    totalUsers: Array.isArray(usersData) ? usersData.length : 0,
    activeUsers: Array.isArray(usersData) ? usersData.filter((u: any) => u.status === 'active').length : 0,
    totalBookings: Array.isArray(bookingsData) ? bookingsData.length : 0,
    todayBookings: Array.isArray(bookingsData) ? bookingsData.filter((b: any) => {
      const today = new Date().toISOString().split('T')[0];
      return b.date === today;
    }).length : 0,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-purple-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-white/20 p-2 rounded-full">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Πάνελ Υπερ-Διαχειριστή</h1>
              <p className="text-blue-200 text-sm">Σύστημα Αργοναύτης</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="font-medium">Καλώς ήρθατε, {adminUser}</p>
              {loginTime && (
                <p className="text-xs text-blue-200">
                  Σύνδεση: {loginTime.toLocaleString('el-GR')}
                </p>
              )}
            </div>
            <Button 
              variant="ghost" 
              onClick={handleLogout}
              className="text-white hover:bg-white/10"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Αποσύνδεση
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Πλοιοκτήτες</p>
                  <p className="text-2xl font-bold">{stats.activeShipowners}/{stats.totalShipowners}</p>
                </div>
                <Ship className="h-8 w-8 text-blue-500" />
              </div>
              <Badge variant="secondary" className="mt-2">
                {Math.round((stats.activeShipowners / stats.totalShipowners) * 100)}% ενεργοί
              </Badge>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Πρακτορεία</p>
                  <p className="text-2xl font-bold">{stats.activeAgencies}/{stats.totalAgencies}</p>
                </div>
                <Building2 className="h-8 w-8 text-green-500" />
              </div>
              <Badge variant="secondary" className="mt-2">
                {Math.round((stats.activeAgencies / stats.totalAgencies) * 100)}% ενεργά
              </Badge>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Χρήστες</p>
                  <p className="text-2xl font-bold">{stats.activeUsers}/{stats.totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-purple-500" />
              </div>
              <Badge variant="secondary" className="mt-2">
                {Math.round((stats.activeUsers / stats.totalUsers) * 100)}% ενεργοί
              </Badge>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Κρατήσεις Σήμερα</p>
                  <p className="text-2xl font-bold">{stats.todayBookings}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-orange-500" />
              </div>
              <Badge variant="secondary" className="mt-2">
                {stats.totalBookings} συνολικά
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Επισκόπηση</TabsTrigger>
            <TabsTrigger value="shipowners">Πλοιοκτήτες</TabsTrigger>
            <TabsTrigger value="ships">Πλοία</TabsTrigger>
            <TabsTrigger value="agencies">Πρακτορεία</TabsTrigger>
            <TabsTrigger value="system">Σύστημα</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    Πρόσφατες Δραστηριότητες
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Νέα εγγραφή πλοιοκτήτη</p>
                        <p className="text-xs text-muted-foreground">Πριν από 2 ώρες</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <Clock className="h-4 w-4 text-blue-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Ενεργοποίηση πρακτορείου</p>
                        <p className="text-xs text-muted-foreground">Πριν από 4 ώρες</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                      <Users className="h-4 w-4 text-purple-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Νέος χρήστης πρακτορείου</p>
                        <p className="text-xs text-muted-foreground">Πριν από 6 ώρες</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-orange-500" />
                    Ειδοποιήσεις Συστήματος
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                      <AlertTriangle className="h-4 w-4 text-orange-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Υψηλή κίνηση σήμερα</p>
                        <p className="text-xs text-muted-foreground">23 νέες κρατήσεις</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                      <Settings className="h-4 w-4 text-blue-500" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Αναμονή έγκρισης πληρωμής</p>
                        <p className="text-xs text-muted-foreground">2 πλοιοκτήτες</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="shipowners">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Διαχείριση Πλοιοκτητών</CardTitle>
                    <CardDescription>
                      Παρακολούθηση και διαχείριση όλων των πλοιοκτητών στο σύστημα
                    </CardDescription>
                  </div>
                  <Button 
                    onClick={() => setLocation("/admin/pending-approvals")}
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Διαχείριση Εγγραφών
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shipmownersData && shipmownersData.length > 0 ? (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-lg">Λίστα Πλοιοκτητών</h3>
                      {shipmownersData.map((shipowner: any) => (
                        <div key={shipowner.id} className="border rounded-lg p-4 bg-white">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-medium text-lg">{shipowner.name}</h4>
                                <Badge variant="outline" className="text-blue-700 border-blue-300 bg-blue-50 font-mono text-xs">
                                  {shipowner.verificationToken 
                                    ? `Κωδικός: ${shipowner.verificationToken.substring(0, 8)}...`
                                    : `ID: PLK-${shipowner.id}`
                                  }
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{shipowner.email}</p>
                              <p className="text-sm">{shipowner.phone} • {shipowner.city}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={shipowner.status === 'approved' ? "default" : "secondary"}>
                                {shipowner.status === 'approved' ? "Ενεργός" : "Ανενεργός"}
                              </Badge>
                              <Button 
                                size="sm" 
                                variant={shipowner.status === 'approved' ? "destructive" : "default"}
                                onClick={() => handleToggleShipownerStatus(shipowner)}
                                disabled={toggleShipownerStatusMutation.isPending}
                                className={shipowner.status === 'approved' ? "bg-orange-600 hover:bg-orange-700" : "bg-green-600 hover:bg-green-700"}
                              >
                                {toggleShipownerStatusMutation.isPending ? "Αλλαγή..." : 
                                 shipowner.status === 'approved' ? "Απενεργοποίηση" : "Ενεργοποίηση"}
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleGenerateCredentials(shipowner)}
                              >
                                <Key className="h-4 w-4 mr-2" />
                                Κωδικοί Εισόδου
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => {
                                  // Αποθήκευση του shipownerId στο sessionStorage για άμεση σύνδεση
                                  sessionStorage.setItem('adminAccessShipownerId', shipowner.id.toString());
                                  sessionStorage.setItem('adminAccessShipownerEmail', shipowner.email);
                                  // Μετάβαση στο Πάνελ Πλοιοκτήτη
                                  window.location.href = '/shipowner/dashboard';
                                }}
                              >
                                <Settings className="h-4 w-4 mr-2" />
                                Μετάβαση στο Πάνελ
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Ship className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Δεν υπάρχουν εγγεγραμμένοι πλοιοκτήτες</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ships">
            <Card>
              <CardHeader>
                <CardTitle>Διαχείριση Πλοίων</CardTitle>
                <CardDescription>
                  Παρακολούθηση και διαχείριση όλων των πλοίων στο σύστημα
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shipsData && shipsData.length > 0 ? (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-lg">Λίστα Πλοίων</h3>
                      {shipsData.map((ship: any) => (
                        <div key={ship.id} className="border rounded-lg p-4 bg-gradient-to-r from-blue-50 to-blue-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className="bg-blue-600 p-3 rounded-lg">
                                <Ship className="h-6 w-6 text-white" />
                              </div>
                              <div>
                                <h4 className="text-lg font-semibold text-blue-900">{ship.name}</h4>
                                <p className="text-blue-700 text-sm">{ship.shipType || 'Τύπος πλοίου'}</p>
                                <div className="flex gap-4 mt-2 text-sm text-blue-600">
                                  <span>• Χωρητικότητα: {ship.capacity} επιβάτες</span>
                                  <span>• Έτος κατασκευής: {ship.yearBuilt}</span>
                                  <span>• IMO: {ship.imoNumber}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <Badge className={ship.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                                {ship.isActive ? "Ενεργό" : "Ανενεργό"}
                              </Badge>
                              <Button 
                                size="sm" 
                                variant={ship.isActive ? "destructive" : "default"}
                                onClick={() => handleToggleShipStatus(ship)}
                                disabled={toggleShipStatusMutation.isPending}
                                className={ship.isActive ? "bg-orange-600 hover:bg-orange-700" : "bg-green-600 hover:bg-green-700"}
                              >
                                {toggleShipStatusMutation.isPending ? "Αλλαγή..." : 
                                 ship.isActive ? "Απενεργοποίηση" : "Ενεργοποίηση"}
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                onClick={() => handleDeleteShip(ship)}
                                disabled={deleteShipMutation.isPending}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                {deleteShipMutation.isPending ? "Διαγραφή..." : "Διαγραφή"}
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
                      <Ship className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium mb-2">Δεν υπάρχουν πλοία</p>
                      <p className="text-sm">Τα πλοία θα εμφανίζονται εδώ όταν οι πλοιοκτήτες τα προσθέσουν</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="agencies">
            <Card>
              <CardHeader>
                <CardTitle>Διαχείριση Πρακτορείων</CardTitle>
                <CardDescription>
                  Παρακολούθηση και διαχείριση όλων των πρακτορείων και των χρηστών τους
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {agenciesData && agenciesData.length > 0 ? (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-lg">Λίστα Πρακτορείων</h3>
                      {agenciesData.map((agency: any) => (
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
                              <Button size="sm" variant="outline">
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
                      <p>Δεν υπάρχουν εγγεγραμμένα πρακτορεία</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system">
            <div className="space-y-6">
              {/* Κουμπιά Διαχείρισης Συστήματος */}
              <Card>
                <CardHeader>
                  <CardTitle>Διαχείριση Συστήματος</CardTitle>
                  <CardDescription>
                    Πρόσβαση σε εργαλεία και ρυθμίσεις διαχείρισης
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Button 
                      onClick={() => setLocation("/admin/subscription-plans")}
                      className="h-auto p-6 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                      size="lg"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <CreditCard className="h-8 w-8" />
                        <div className="text-center">
                          <p className="font-semibold">Πακέτα Συνδρομής</p>
                          <p className="text-xs opacity-90">Διαχείριση τιμολογίων</p>
                        </div>
                      </div>
                    </Button>
                    
                    <Button 
                      onClick={() => setLocation("/admin/pending-approvals")}
                      className="h-auto p-6 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white"
                      size="lg"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Clock className="h-8 w-8" />
                        <div className="text-center">
                          <p className="font-semibold">Εγγραφές</p>
                          <p className="text-xs opacity-90">Έγκριση πλοιοκτητών</p>
                        </div>
                      </div>
                    </Button>
                    
                    <Button 
                      className="h-auto p-6 bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white"
                      size="lg"
                      disabled
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Settings className="h-8 w-8" />
                        <div className="text-center">
                          <p className="font-semibold">Ρυθμίσεις</p>
                          <p className="text-xs opacity-90">Σύντομα διαθέσιμο</p>
                        </div>
                      </div>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Κρατήσεις */}
              <Card>
                <CardHeader>
                  <CardTitle>Διαχείριση Κρατήσεων</CardTitle>
                  <CardDescription>
                    Παρακολούθηση όλων των κρατήσεων στο σύστημα
                  </CardDescription>
                </CardHeader>
                <CardContent>
                <div className="space-y-4">
                  {bookingsData && bookingsData.length > 0 ? (
                    <div className="space-y-3">
                      <h3 className="font-semibold text-lg">Πρόσφατες Κρατήσεις</h3>
                      {bookingsData.map((booking: any) => (
                        <div key={booking.id} className="border rounded-lg p-4 bg-white">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium text-lg">Κράτηση #{booking.bookingNumber || booking.id}</h4>
                              <p className="text-sm text-muted-foreground">
                                {booking.destination} • {new Date(booking.date).toLocaleDateString('el-GR')}
                              </p>
                              <p className="text-sm">
                                {booking.passengerCount || booking.passengers?.length || 0} επιβάτες
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={booking.status === 'confirmed' ? "default" : "secondary"}>
                                {booking.status === 'confirmed' ? "Επιβεβαιωμένη" : "Εκκρεμής"}
                              </Badge>
                              <Badge variant={booking.paymentStatus === 'paid' ? "default" : "destructive"}>
                                {booking.paymentStatus === 'paid' ? "Πληρωμένη" : "Κράτηση"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Δεν υπάρχουν κρατήσεις</p>
                    </div>
                  )}
                </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}