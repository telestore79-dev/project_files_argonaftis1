import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
  ArrowLeft,
  Ship, 
  Route as RouteIcon,
  Users,
  Plus, 
  PenSquare, 
  Trash2, 
  Check, 
  X, 
  Search,
  Loader2
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export default function ShipownerShipsManagement() {
  const [isCreatingShip, setIsCreatingShip] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/admin/shipowners/:id/ships");
  const shipownerId = match ? params.id : null;
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();

  // Παράδειγμα δεδομένων πλοιοκτήτη
  const demoShipowner = {
    id: 1,
    name: "Ναυτιλιακή Εταιρεία Σποράδων",
    email: "info@sporadesferry.gr",
    phone: "2424091234",
    isActive: true,
  };

  // Παράδειγμα δεδομένων πλοίων
  const demoShips = [
    {
      id: 1,
      name: "E-Argonaftis I",
      capacity: 255,
      description: "Το κύριο πλοίο του στόλου για τη γραμμή Πευκί - Σκιάθος - Σκόπελος - Αλόννησος",
      isActive: true,
      routeCount: 3,
      createdAt: "2025-03-15T14:30:00.000Z"
    },
    {
      id: 2,
      name: "Ποσειδώνας",
      capacity: 180,
      description: "Πλοίο για ημερήσιες εκδρομές και κρουαζιέρες",
      isActive: true,
      routeCount: 2,
      createdAt: "2025-04-20T10:15:00.000Z"
    },
    {
      id: 3,
      name: "Ήλιος",
      capacity: 120,
      description: "Μικρότερο πλοίο για ειδικές κρουαζιέρες",
      isActive: false,
      routeCount: 0,
      createdAt: "2025-05-01T09:20:00.000Z"
    }
  ];

  // Προσομοίωση φόρτωσης δεδομένων
  const { data: shipowner, isLoading: isLoadingShipowner } = useQuery({
    queryKey: [`/api/admin/shipowners/${shipownerId}`],
    retry: false,
    enabled: !!shipownerId && false, // Απενεργοποιούμε προσωρινά
  });

  const { data: ships, isLoading: isLoadingShips } = useQuery({
    queryKey: [`/api/admin/shipowners/${shipownerId}/ships`],
    retry: false,
    enabled: !!shipownerId && false, // Απενεργοποιούμε προσωρινά
  });

  // Έλεγχος πρόσβασης - μόνο για διαχειριστές συστήματος
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    } else if (!isLoading && isAuthenticated && user?.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, user, setLocation]);

  // Προσομοίωση ενημέρωσης κατάστασης πλοίου
  const toggleShipStatus = async (id: number, isActive: boolean) => {
    try {
      // Εδώ θα υπήρχε το πραγματικό API call
      // await apiRequest(`/api/admin/ships/${id}/status`, "PATCH", { isActive });
      
      toast({
        title: `Επιτυχής ${isActive ? "ενεργοποίηση" : "απενεργοποίηση"}`,
        description: `Το πλοίο ${isActive ? "ενεργοποιήθηκε" : "απενεργοποιήθηκε"} επιτυχώς.`,
      });
      
      // Ανανέωση των δεδομένων
      // queryClient.invalidateQueries({ queryKey: [`/api/admin/shipowners/${shipownerId}/ships`] });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: `Δεν ήταν δυνατή η ${isActive ? "ενεργοποίηση" : "απενεργοποίηση"} του πλοίου.`,
      });
    }
  };

  // Προσομοίωση διαγραφής πλοίου
  const handleDeleteShip = async (id: number) => {
    if (window.confirm("Είστε βέβαιοι ότι θέλετε να διαγράψετε αυτό το πλοίο; Όλα τα σχετικά δεδομένα (δρομολόγια, κρατήσεις) θα διαγραφούν μόνιμα.")) {
      try {
        // Εδώ θα υπήρχε το πραγματικό API call
        // await apiRequest(`/api/admin/ships/${id}`, "DELETE");
        
        toast({
          title: "Επιτυχής διαγραφή",
          description: "Το πλοίο διαγράφηκε επιτυχώς.",
        });
        
        // Ανανέωση των δεδομένων
        // queryClient.invalidateQueries({ queryKey: [`/api/admin/shipowners/${shipownerId}/ships`] });
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Σφάλμα",
          description: "Δεν ήταν δυνατή η διαγραφή του πλοίου.",
        });
      }
    }
  };

  // Προσομοίωση δημιουργίας νέου πλοίου
  const handleCreateShip = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const shipData = {
      shipownerId: Number(shipownerId),
      name: formData.get("name") as string,
      capacity: Number(formData.get("capacity")),
      description: formData.get("description") as string,
      imageUrl: formData.get("imageUrl") as string || undefined,
    };

    try {
      setIsCreatingShip(true);
      // Εδώ θα υπήρχε το πραγματικό API call
      // await apiRequest("/api/admin/ships", "POST", shipData);
      
      toast({
        title: "Επιτυχής δημιουργία",
        description: "Το νέο πλοίο δημιουργήθηκε επιτυχώς.",
      });
      
      // Ανανέωση των δεδομένων
      // queryClient.invalidateQueries({ queryKey: [`/api/admin/shipowners/${shipownerId}/ships`] });
      
      // Κλείσιμο του modal
      setIsCreatingShip(false);
      
      // Καθαρισμός της φόρμας
      e.currentTarget.reset();
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η δημιουργία του πλοίου.",
      });
    } finally {
      setIsCreatingShip(false);
    }
  };

  // Φιλτράρισμα των πλοίων με βάση το searchTerm
  const filteredShips = demoShips.filter(ship => 
    ship.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ship.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Φόρτωση...</div>;
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  if (!shipownerId) {
    return <div className="text-center py-10">Σφάλμα: Δεν βρέθηκε ο πλοιοκτήτης</div>;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container py-10">
        <div className="mb-6">
          <Button 
            variant="outline" 
            className="mb-4"
            onClick={() => setLocation("/admin/shipowners")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Επιστροφή στους Πλοιοκτήτες
          </Button>
          
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2 flex items-center">
                <Ship className="mr-2 h-6 w-6" />
                Πλοία για {demoShipowner.name}
              </h1>
              <p className="text-muted-foreground">
                Διαχειριστείτε τα πλοία και τα δρομολόγια του πλοιοκτήτη.
              </p>
            </div>
            
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Νέο Πλοίο
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Προσθήκη Νέου Πλοίου</DialogTitle>
                  <DialogDescription>
                    Συμπληρώστε τα στοιχεία του νέου πλοίου για τον πλοιοκτήτη {demoShipowner.name}.
                  </DialogDescription>
                </DialogHeader>
                
                <form onSubmit={handleCreateShip}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">Όνομα Πλοίου</Label>
                      <Input
                        id="name"
                        name="name"
                        className="col-span-3"
                        required
                        placeholder="π.χ. E-Argonaftis I"
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="capacity" className="text-right">Χωρητικότητα</Label>
                      <Input
                        id="capacity"
                        name="capacity"
                        type="number"
                        min="1"
                        max="1000"
                        defaultValue="255"
                        className="col-span-3"
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="description" className="text-right">Περιγραφή</Label>
                      <Input
                        id="description"
                        name="description"
                        className="col-span-3"
                        placeholder="Περιγραφή του πλοίου"
                      />
                    </div>
                    
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="imageUrl" className="text-right">URL Εικόνας</Label>
                      <Input
                        id="imageUrl"
                        name="imageUrl"
                        className="col-span-3"
                        placeholder="https://example.com/ship.jpg"
                      />
                    </div>
                  </div>
                  
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button type="button" variant="outline">Ακύρωση</Button>
                    </DialogClose>
                    <Button type="submit" disabled={isCreatingShip}>
                      {isCreatingShip ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Υποβολή...
                        </>
                      ) : (
                        "Δημιουργία Πλοίου"
                      )}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <CardTitle>Λίστα Πλοίων</CardTitle>
              
              <div className="relative">
                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Αναζήτηση πλοίου..."
                  className="pl-8 w-full md:w-[300px]"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            {isLoadingShips ? (
              <div className="flex justify-center items-center py-10">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : filteredShips.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[200px]">Όνομα Πλοίου</TableHead>
                      <TableHead>Περιγραφή</TableHead>
                      <TableHead className="text-center">Επιβάτες</TableHead>
                      <TableHead className="text-center">Κατάσταση</TableHead>
                      <TableHead className="text-center">Δρομολόγια</TableHead>
                      <TableHead className="text-right">Ενέργειες</TableHead>
                    </TableRow>
                  </TableHeader>
                  
                  <TableBody>
                    {filteredShips.map((ship) => (
                      <TableRow key={ship.id}>
                        <TableCell className="font-medium">
                          {ship.name}
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs truncate">
                            {ship.description}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center">
                            <Users className="h-4 w-4 mr-1" />
                            {ship.capacity}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center">
                            <Switch
                              checked={ship.isActive}
                              onCheckedChange={(checked) => 
                                toggleShipStatus(ship.id, checked)
                              }
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={ship.routeCount > 0 ? "default" : "outline"}>
                            {ship.routeCount}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => setLocation(`/admin/ships/${ship.id}`)}
                            >
                              <PenSquare className="h-4 w-4" />
                              <span className="sr-only">Επεξεργασία</span>
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => setLocation(`/admin/ships/${ship.id}/routes`)}
                            >
                              <RouteIcon className="h-4 w-4" />
                              <span className="sr-only">Δρομολόγια</span>
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-destructive hover:text-destructive" 
                              onClick={() => handleDeleteShip(ship.id)}
                            >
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
                <div className="mb-2">
                  <Ship className="mx-auto h-10 w-10 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground mb-4">
                  Δεν βρέθηκαν πλοία για αυτόν τον πλοιοκτήτη.
                </p>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="mr-2 h-4 w-4" />
                      Προσθήκη Πρώτου Πλοίου
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[500px]">
                    {/* Same dialog content as above */}
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
      
      <Footer />
    </div>
  );
}