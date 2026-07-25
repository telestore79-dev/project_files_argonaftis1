import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ship } from "@shared/schema";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Ship as ShipIcon,
  Users,
  PenSquare,
  Trash2,
  Plus,
  Settings,
  Route,
  Info
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function ShipManagement() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  
  // Φόρτωση των πλοίων από το API - προς το παρόν χρησιμοποιούμε δοκιμαστικά δεδομένα
  const { data: shipsData, isLoading: isLoadingShips } = useQuery({
    queryKey: ["/api/shipowner/ships"],
    retry: false,
    enabled: false // Απενεργοποιούμε προσωρινά το αίτημα μέχρι να υλοποιηθεί πλήρως το API
  });
  
  // Δοκιμαστικά δεδομένα για την επίδειξη του UI
  const ships = [
    {
      id: 1,
      name: "E-Argonaftis I",
      capacity: 255,
      description: "Το κύριο πλοίο του στόλου για τη γραμμή Πευκί - Σκιάθος - Σκόπελος - Αλόννησος",
      isActive: true
    },
    {
      id: 2,
      name: "Ποσειδώνας",
      capacity: 180,
      description: "Πλοίο για ημερήσιες εκδρομές και κρουαζιέρες",
      isActive: true
    }
  ];

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    } else if (!isLoading && isAuthenticated && user?.role !== "admin") {
      // Προσωρινά επιτρέπουμε μόνο admin, στο μέλλον θα προσθέσουμε ρόλο "owner"
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, user, setLocation]);

  const handleAddShip = () => {
    setLocation("/shipowner/ships/new-ship");
  };

  const handleEditShip = (shipId: number) => {
    // Προσθήκη λειτουργικότητας επεξεργασίας στο μέλλον
    toast({
      title: "Λειτουργία σε εξέλιξη",
      description: "Η επεξεργασία πλοίων θα είναι σύντομα διαθέσιμη.",
    });
  };

  const handleManageRoutes = (shipId: number) => {
    // Προσθήκη λειτουργικότητας διαχείρισης δρομολογίων στο μέλλον
    toast({
      title: "Λειτουργία σε εξέλιξη",
      description: "Η διαχείριση δρομολογίων θα είναι σύντομα διαθέσιμη.",
    });
  };

  const handleDeleteShip = async (shipId: number) => {
    // Επιβεβαίωση διαγραφής πριν την εκτέλεση
    if (window.confirm("Είστε βέβαιοι ότι θέλετε να διαγράψετε αυτό το πλοίο;")) {
      try {
        await apiRequest(`/api/ships/${shipId}`, "DELETE");
        
        toast({
          title: "Επιτυχία!",
          description: "Το πλοίο διαγράφηκε επιτυχώς.",
        });
        
        // Ανανέωση των δεδομένων
        queryClient.invalidateQueries({ queryKey: ["/api/shipowner/ships"] });
      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Σφάλμα",
          description: "Δεν ήταν δυνατή η διαγραφή του πλοίου. Παρακαλώ δοκιμάστε ξανά.",
        });
      }
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Φόρτωση...</div>;
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center">
            <ShipIcon className="mr-2 h-6 w-6" />
            Διαχείριση Πλοίων
          </h1>
          <p className="text-muted-foreground">
            Διαχειριστείτε τα πλοία του στόλου σας και τα δρομολόγιά τους.
          </p>
        </div>

        <Button onClick={handleAddShip}>
          <Plus className="h-4 w-4 mr-2" />
          Προσθήκη Πλοίου
        </Button>
      </div>

      {isLoadingShips ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[1, 2, 3].map(i => (
            <Card key={i} className="h-64"></Card>
          ))}
        </div>
      ) : ships && ships.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Δοκιμαστικά δεδομένα μέχρι να συνδέσουμε το API */}
          {[
            {
              id: 1,
              name: "E-Argonaftis I",
              capacity: 255,
              description: "Το κύριο πλοίο του στόλου για τη γραμμή Πευκί - Σκιάθος - Σκόπελος - Αλόννησος",
              isActive: true
            },
            {
              id: 2,
              name: "Ποσειδώνας",
              capacity: 180,
              description: "Πλοίο για ημερήσιες εκδρομές και κρουαζιέρες",
              isActive: true
            }
          ].map((ship) => (
            <Card key={ship.id} className="overflow-hidden h-full flex flex-col">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{ship.name}</CardTitle>
                  <Badge variant={ship.isActive ? "default" : "secondary"}>
                    {ship.isActive ? "Ενεργό" : "Ανενεργό"}
                  </Badge>
                </div>
                <CardDescription className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  {ship.capacity} επιβάτες
                </CardDescription>
              </CardHeader>
              
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">{ship.description}</p>
              </CardContent>
              
              <CardFooter className="flex flex-wrap gap-2 pt-2 border-t">
                <Button variant="outline" size="sm" onClick={() => handleEditShip(ship.id)}>
                  <PenSquare className="h-4 w-4 mr-1" />
                  Επεξεργασία
                </Button>
                
                <Button variant="outline" size="sm" onClick={() => handleManageRoutes(ship.id)}>
                  <Route className="h-4 w-4 mr-1" />
                  Δρομολόγια
                </Button>
                
                <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDeleteShip(ship.id)}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Διαγραφή
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <Info className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Δεν υπάρχουν καταχωρημένα πλοία</h3>
            <p className="text-muted-foreground text-center mb-4">
              Δεν έχετε καταχωρήσει ακόμα κανένα πλοίο στο σύστημα. Προσθέστε το πρώτο σας πλοίο για να ξεκινήσετε.
            </p>
            <Button onClick={handleAddShip}>
              <Plus className="h-4 w-4 mr-2" />
              Προσθήκη Πλοίου
            </Button>
          </CardContent>
        </Card>
      )}
    </>
  );
}