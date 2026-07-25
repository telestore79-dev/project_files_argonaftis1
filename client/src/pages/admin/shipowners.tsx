import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardFooter 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { 
  Anchor, 
  User, 
  Ship, 
  Plus, 
  PenSquare, 
  Trash2, 
  Check, 
  X, 
  Search,
  Filter,
  Loader2,
  Key,
  Copy,
  RefreshCw
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function ShipownerManagement() {
  const [isCreatingShipowner, setIsCreatingShipowner] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showLoginCodesDialog, setShowLoginCodesDialog] = useState(false);
  const [selectedShipowner, setSelectedShipowner] = useState(null);
  const [generatedCodes, setGeneratedCodes] = useState({ username: '', password: '' });
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();

  // Παράδειγμα δεδομένων πλοιοκτητών
  const demoShipowners = [
    {
      id: 1,
      name: "Ναυτιλιακή Εταιρεία Σποράδων",
      email: "info@sporadesferry.gr",
      phone: "2424091234",
      isActive: true,
      shipCount: 3,
      createdAt: "2025-03-15T14:30:00.000Z"
    },
    {
      id: 2,
      name: "Αιγαίο Κρουαζιέρες",
      email: "contact@aegean-cruises.gr",
      phone: "2109876543",
      isActive: true,
      shipCount: 2,
      createdAt: "2025-04-20T10:15:00.000Z"
    },
    {
      id: 3,
      name: "Βόρειο Αιγαίο Ναυτιλιακή",
      email: "info@northaegean.gr",
      phone: "2251045678",
      isActive: false,
      shipCount: 0,
      createdAt: "2025-05-01T09:20:00.000Z"
    }
  ];

  // Προσομοίωση φόρτωσης δεδομένων
  const { data: shipowners, isLoading: isLoadingShipowners } = useQuery({
    queryKey: ["/api/admin/shipowners"],
    retry: false,
    enabled: false, // Απενεργοποιούμε προσωρινά μέχρι να υλοποιηθεί πλήρως το API
  });

  // Έλεγχος πρόσβασης - μόνο για διαχειριστές συστήματος
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    } else if (!isLoading && isAuthenticated && user?.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, user, setLocation]);

  // Προσομοίωση ενημέρωσης κατάστασης πλοιοκτήτη
  const toggleShipownerStatus = async (id: number, isActive: boolean) => {
    try {
      // Εδώ θα υπήρχε το πραγματικό API call
      // await apiRequest(`/api/admin/shipowners/${id}/status`, "PATCH", { isActive });
      
      toast({
        title: `Επιτυχής ${isActive ? "ενεργοποίηση" : "απενεργοποίηση"}`,
        description: `Ο πλοιοκτήτης ${isActive ? "ενεργοποιήθηκε" : "απενεργοποιήθηκε"} επιτυχώς.`,
      });
      
      // Ανανέωση των δεδομένων
      // queryClient.invalidateQueries({ queryKey: ["/api/admin/shipowners"] });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: `Δεν ήταν δυνατή η ${isActive ? "ενεργοποίηση" : "απενεργοποίηση"} του πλοιοκτήτη.`,
      });
    }
  };

  // Προσομοίωση διαγραφής πλοιοκτήτη
  const handleDeleteShipowner = async (id: number) => {
    if (window.confirm("Είστε βέβαιοι ότι θέλετε να διαγράψετε αυτόν τον πλοιοκτήτη; Όλα τα σχετικά δεδομένα (πλοία, δρομολόγια, κρατήσεις) θα διαγραφούν μόνιμα.")) {
      try {
        // Εδώ θα υπήρχε το πραγματικό API call
        // await apiRequest(`/api/admin/shipowners/${id}`, "DELETE");
        
        toast({
          title: "Επιτυχής διαγραφή",
          description: "Ο πλοιοκτήτης διαγράφηκε επιτυχώς.",
        });
        
        // Ανανέωση των δεδομένων
        // queryClient.invalidateQueries({ queryKey: ["/api/admin/shipowners"] });
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Σφάλμα",
          description: "Δεν ήταν δυνατή η διαγραφή του πλοιοκτήτη.",
        });
      }
    }
  };

  // Δημιουργία κωδικών εισόδου για πλοιοκτήτη
  const generateLoginCodes = (shipowner: any) => {
    setSelectedShipowner(shipowner);
    
    // Δημιουργία τυχαίων κωδικών
    const username = `ship${shipowner.id}_${Math.random().toString(36).substring(2, 8)}`;
    const password = Math.random().toString(36).substring(2, 12) + Math.random().toString(36).substring(2, 6).toUpperCase();
    
    setGeneratedCodes({ username, password });
    setShowLoginCodesDialog(true);
  };

  // Αντιγραφή κωδικού στο clipboard
  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Επιτυχής αντιγραφή",
        description: `Ο ${type} αντιγράφηκε στο clipboard.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η αντιγραφή.",
      });
    }
  };

  // Αποθήκευση κωδικών (προσομοίωση)
  const saveLoginCodes = async () => {
    try {
      // Εδώ θα υπήρχε το πραγματικό API call για αποθήκευση των κωδικών
      // await apiRequest(`/api/admin/shipowners/${selectedShipowner.id}/login-codes`, "POST", generatedCodes);
      
      toast({
        title: "Επιτυχής αποθήκευση",
        description: "Οι κωδικοί εισόδου αποθηκεύτηκαν επιτυχώς.",
      });
      
      setShowLoginCodesDialog(false);
      setSelectedShipowner(null);
      setGeneratedCodes({ username: '', password: '' });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η αποθήκευση των κωδικών.",
      });
    }
  };

  // Προσομοίωση δημιουργίας νέου πλοιοκτήτη
  const handleCreateShipowner = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const shipownerData = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      address: formData.get("address") as string,
      city: formData.get("city") as string,
      taxId: formData.get("taxId") as string,
    };

    try {
      setIsCreatingShipowner(true);
      // Εδώ θα υπήρχε το πραγματικό API call
      // await apiRequest("/api/admin/shipowners", "POST", shipownerData);
      
      toast({
        title: "Επιτυχής δημιουργία",
        description: "Ο νέος πλοιοκτήτης δημιουργήθηκε επιτυχώς.",
      });
      
      // Ανανέωση των δεδομένων
      // queryClient.invalidateQueries({ queryKey: ["/api/admin/shipowners"] });
      
      // Κλείσιμο του modal
      setIsCreatingShipowner(false);
      
      // Καθαρισμός της φόρμας
      e.currentTarget.reset();
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η δημιουργία του πλοιοκτήτη.",
      });
    } finally {
      setIsCreatingShipowner(false);
    }
  };

  // Φιλτράρισμα των πλοιοκτητών με βάση το searchTerm
  const filteredShipowners = demoShipowners.filter(owner => 
    owner.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    owner.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    owner.phone.includes(searchTerm)
  );

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Φόρτωση...</div>;
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container py-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2 flex items-center">
              <Anchor className="mr-2 h-6 w-6" />
              Διαχείριση Πλοιοκτητών
            </h1>
            <p className="text-muted-foreground">
              Διαχειριστείτε τους πλοιοκτήτες του συστήματος και τα πλοία τους.
            </p>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Νέος Πλοιοκτήτης
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Προσθήκη Νέου Πλοιοκτήτη</DialogTitle>
                <DialogDescription>
                  Συμπληρώστε τα στοιχεία του νέου πλοιοκτήτη.
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleCreateShipowner}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">Επωνυμία</Label>
                    <Input
                      id="name"
                      name="name"
                      className="col-span-3"
                      required
                      placeholder="π.χ. Ναυτιλιακή Εταιρεία ΑΕ"
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="email" className="text-right">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      className="col-span-3"
                      required
                      placeholder="π.χ. info@example.com"
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phone" className="text-right">Τηλέφωνο</Label>
                    <Input
                      id="phone"
                      name="phone"
                      className="col-span-3"
                      required
                      placeholder="π.χ. 2101234567"
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="taxId" className="text-right">ΑΦΜ</Label>
                    <Input
                      id="taxId"
                      name="taxId"
                      className="col-span-3"
                      required
                      placeholder="π.χ. 123456789"
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="address" className="text-right">Διεύθυνση</Label>
                    <Input
                      id="address"
                      name="address"
                      className="col-span-3"
                      placeholder="π.χ. Λεωφόρος Ποσειδώνος 123"
                    />
                  </div>
                  
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="city" className="text-right">Πόλη</Label>
                    <Input
                      id="city"
                      name="city"
                      className="col-span-3"
                      placeholder="π.χ. Αθήνα"
                    />
                  </div>
                </div>
                
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">Ακύρωση</Button>
                  </DialogClose>
                  <Button type="submit" disabled={isCreatingShipowner}>
                    {isCreatingShipowner ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Υποβολή...
                      </>
                    ) : (
                      "Δημιουργία Πλοιοκτήτη"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle>Λίστα Πλοιοκτητών</CardTitle>
              
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Αναζήτηση πλοιοκτήτη..."
                  className="pl-8 w-full md:w-[300px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {isLoadingShipowners ? (
              <div className="flex justify-center items-center py-10">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : filteredShipowners.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]">Επωνυμία</TableHead>
                      <TableHead>Επικοινωνία</TableHead>
                      <TableHead className="text-center">Κατάσταση</TableHead>
                      <TableHead className="text-center">Πλοία</TableHead>
                      <TableHead className="text-center">Ημ/νία Εγγραφής</TableHead>
                      <TableHead className="text-right">Ενέργειες</TableHead>
                    </TableRow>
                  </TableHeader>
                  
                  <TableBody>
                    {filteredShipowners.map((owner) => (
                      <TableRow key={owner.id}>
                        <TableCell className="font-medium">
                          {owner.name}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span>{owner.email}</span>
                            <span className="text-muted-foreground text-sm">{owner.phone}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center">
                            <Switch
                              checked={owner.isActive}
                              onCheckedChange={(checked) => 
                                toggleShipownerStatus(owner.id, checked)
                              }
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={owner.shipCount > 0 ? "default" : "outline"}>
                            {owner.shipCount}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(owner.createdAt).toLocaleDateString('el-GR')}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => setLocation(`/admin/shipowners/${owner.id}`)}>
                              <PenSquare className="h-4 w-4" />
                              <span className="sr-only">Επεξεργασία</span>
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => setLocation(`/admin/shipowners/${owner.id}/ships`)}>
                              <Ship className="h-4 w-4" />
                              <span className="sr-only">Πλοία</span>
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => generateLoginCodes(owner)} className="text-blue-600 hover:text-blue-800">
                              <Key className="h-4 w-4" />
                              <span className="sr-only">Κωδικοί Εισόδου</span>
                            </Button>
                            <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDeleteShipowner(owner.id)}>
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">Διαγραφή</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-muted-foreground">Δεν βρέθηκαν πλοιοκτήτες.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Dialog για κωδικούς εισόδου */}
        <Dialog open={showLoginCodesDialog} onOpenChange={setShowLoginCodesDialog}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Key className="h-5 w-5 text-blue-600" />
                Κωδικοί Εισόδου
              </DialogTitle>
              <DialogDescription>
                Νέοι κωδικοί εισόδου για τον πλοιοκτήτη: <strong>{selectedShipowner?.name}</strong>
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6 py-4">
              {/* Username */}
              <div className="space-y-2">
                <Label htmlFor="generated-username" className="text-sm font-medium">
                  Όνομα Χρήστη (Username)
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="generated-username"
                    value={generatedCodes.username}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(generatedCodes.username, "username")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="generated-password" className="text-sm font-medium">
                  Κωδικός Πρόσβασης (Password)
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="generated-password"
                    value={generatedCodes.password}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(generatedCodes.password, "κωδικός")}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Οδηγίες */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex gap-2">
                  <div className="text-blue-600 mt-0.5">
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Οδηγίες χρήσης:</p>
                    <ul className="text-xs space-y-1">
                      <li>• Αντιγράψτε και στείλτε τους κωδικούς στον πλοιοκτήτη</li>
                      <li>• Οι κωδικοί θα αντικαταστήσουν τους προηγούμενους</li>
                      <li>• Συνιστάται αλλαγή κωδικού μετά την πρώτη σύνδεση</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <DialogFooter className="flex gap-2">
              <Button variant="outline" onClick={() => setShowLoginCodesDialog(false)}>
                Ακύρωση
              </Button>
              <Button 
                variant="outline" 
                onClick={() => generateLoginCodes(selectedShipowner)}
                className="text-orange-600 hover:text-orange-800"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Νέοι Κωδικοί
              </Button>
              <Button onClick={saveLoginCodes} className="bg-blue-600 hover:bg-blue-700">
                Αποθήκευση
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
      
      <Footer />
    </div>
  );
}