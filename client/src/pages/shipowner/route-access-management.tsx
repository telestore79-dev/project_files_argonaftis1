import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Shield,
  UserCheck,
  MapPin,
  Users
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface Route {
  id: number;
  name: string;
  description: string;
  departureTime: string;
  arrivalTime: string;
  isActive: boolean;
}

interface Agency {
  id: number;
  name: string;
  email: string;
}

interface RouteAccess {
  id: number;
  agencyId: number;
  agencyName: string;
  canSellTickets: boolean;
  canViewBookings: boolean;
  canCancelBookings: boolean;
  canModifyBookings: boolean;
  canApplyDiscounts: boolean;
  maxDiscountPercent: number;
  isActive: boolean;
  notes?: string;
}

export default function RouteAccessManagement() {
  const [shipownerId, setShipownerId] = useState<number | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [isAccessModalOpen, setIsAccessModalOpen] = useState(false);
  const [selectedAgencyId, setSelectedAgencyId] = useState<string>("");
  const [accessForm, setAccessForm] = useState({
    canSellTickets: true,
    canViewBookings: true,
    canCancelBookings: false,
    canModifyBookings: false,
    canApplyDiscounts: false,
    maxDiscountPercent: 0,
    notes: ""
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Παίρνουμε το shipowner ID από το session
  useEffect(() => {
    const shipownerSession = sessionStorage.getItem('shipowner_session');
    if (shipownerSession) {
      try {
        const sessionData = JSON.parse(shipownerSession);
        if (sessionData.shipownerId) {
          setShipownerId(sessionData.shipownerId);
        }
      } catch (error) {
        console.error('Error parsing shipowner session:', error);
      }
    }
  }, []);

  // Fetch routes
  const { data: routes = [] } = useQuery({
    queryKey: [`/api/routes/by-shipowner/${shipownerId}`],
    queryFn: () => fetch(`/api/routes/by-shipowner/${shipownerId}`).then(res => res.json()),
    enabled: !!shipownerId
  });

  // Fetch agencies
  const { data: agencies = [] } = useQuery({
    queryKey: [`/api/agencies/by-shipowner/${shipownerId}`],
    queryFn: () => fetch(`/api/agencies/by-shipowner/${shipownerId}`).then(res => res.json()),
    enabled: !!shipownerId
  });

  // Fetch route access για επιλεγμένο δρομολόγιο
  const { data: routeAccess = [] } = useQuery({
    queryKey: [`/api/route-access/${selectedRoute?.id}`],
    queryFn: () => fetch(`/api/route-access/${selectedRoute?.id}`).then(res => res.json()),
    enabled: !!selectedRoute
  });

  // Mutation για χορήγηση πρόσβασης
  const grantAccessMutation = useMutation({
    mutationFn: async (accessData: any) => {
      const response = await fetch('/api/route-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...accessData,
          agencyId: parseInt(selectedAgencyId),
          routeId: selectedRoute?.id,
          shipownerId: shipownerId,
          grantedBy: "Πλοιοκτήτης"
        }),
      });
      if (!response.ok) throw new Error('Failed to grant access');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/route-access/${selectedRoute?.id}`] });
      setIsAccessModalOpen(false);
      setSelectedAgencyId("");
      setAccessForm({
        canSellTickets: true,
        canViewBookings: true,
        canCancelBookings: false,
        canModifyBookings: false,
        canApplyDiscounts: false,
        maxDiscountPercent: 0,
        notes: ""
      });
      toast({
        title: "Επιτυχία!",
        description: "Η πρόσβαση χορηγήθηκε επιτυχώς",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Αποτυχία χορήγησης πρόσβασης",
      });
    }
  });

  // Mutation για αφαίρεση πρόσβασης
  const removeAccessMutation = useMutation({
    mutationFn: async (accessId: number) => {
      const response = await fetch(`/api/route-access/${accessId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to remove access');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/route-access/${selectedRoute?.id}`] });
      toast({
        title: "Επιτυχία!",
        description: "Η πρόσβαση αφαιρέθηκε επιτυχώς",
      });
    },
    onError: () => {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Αποτυχία αφαίρεσης πρόσβασης",
      });
    }
  });

  const handleGrantAccess = () => {
    if (!selectedAgencyId) {
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Παρακαλώ επιλέξτε πρακτορείο",
      });
      return;
    }
    grantAccessMutation.mutate(accessForm);
  };

  const getAgenciesWithoutAccess = () => {
    const agenciesWithAccess = routeAccess.map((access: RouteAccess) => access.agencyId);
    return agencies.filter((agency: Agency) => !agenciesWithAccess.includes(agency.id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/route-access"
        shipownerName="Πλοιοκτήτης"
      />
      
      {/* Main Content */}
      <div className="w-full min-h-screen">
        <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Διαχείριση Πρόσβασης Πρακτορείων</h1>
              <p className="text-sm md:text-base text-muted-foreground mt-1">
                Ορίστε ποια πρακτορεία έχουν πρόσβαση σε κάθε δρομολόγιο
              </p>
            </div>
          </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
          {/* Αριστερή στήλη - Δρομολόγια */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Δρομολόγια
              </CardTitle>
              <CardDescription>
                Επιλέξτε δρομολόγιο για διαχείριση πρόσβασης
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 p-3 md:p-6">
              {routes.length > 0 ? (
                routes.map((route: Route) => (
                  <div
                    key={route.id}
                    className={`p-3 md:p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedRoute?.id === route.id
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedRoute(route)}
                  >
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm md:text-base">{route.name}</h4>
                        <p className="text-xs md:text-sm text-muted-foreground mt-1">
                          {route.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded whitespace-nowrap">
                            {route.departureTime} - {route.arrivalTime}
                          </span>
                          <Badge variant={route.isActive ? "default" : "secondary"} className="text-xs">
                            {route.isActive ? "Ενεργό" : "Ανενεργό"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-6 md:py-8 text-sm md:text-base">
                  Δεν βρέθηκαν δρομολόγια
                </p>
              )}
            </CardContent>
          </Card>

          {/* Δεξιά στήλη - Πρόσβαση Πρακτορείων */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Πρόσβαση Πρακτορείων
                {selectedRoute && (
                  <span className="text-sm font-normal text-muted-foreground">
                    - {selectedRoute.name}
                  </span>
                )}
              </CardTitle>
              <CardDescription>
                {selectedRoute 
                  ? "Διαχείριση δικαιωμάτων πρόσβασης"
                  : "Επιλέξτε δρομολόγιο για να δείτε τα δικαιώματα πρόσβασης"
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="p-3 md:p-6">
              {selectedRoute ? (
                <div className="space-y-3 md:space-y-4">
                  {/* Κουμπί προσθήκης νέας πρόσβασης */}
                  <Dialog open={isAccessModalOpen} onOpenChange={setIsAccessModalOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        className="w-full text-sm md:text-base"
                        disabled={getAgenciesWithoutAccess().length === 0}
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Χορήγηση Πρόσβασης
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md md:max-w-lg lg:max-w-xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-lg md:text-xl">Χορήγηση Πρόσβασης σε Πρακτορείο</DialogTitle>
                        <DialogDescription className="text-sm md:text-base">
                          Ορίστε τα δικαιώματα πρόσβασης για το δρομολόγιο "{selectedRoute.name}"
                        </DialogDescription>
                      </DialogHeader>
                      
                      <div className="space-y-3 md:space-y-4">
                        <div>
                          <Label htmlFor="agency">Πρακτορείο</Label>
                          <Select value={selectedAgencyId} onValueChange={setSelectedAgencyId}>
                            <SelectTrigger>
                              <SelectValue placeholder="Επιλέξτε πρακτορείο" />
                            </SelectTrigger>
                            <SelectContent>
                              {getAgenciesWithoutAccess().map((agency: Agency) => (
                                <SelectItem key={agency.id} value={agency.id.toString()}>
                                  {agency.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-3">
                          <Label>Δικαιώματα Πρόσβασης</Label>
                          
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="canSellTickets"
                              checked={accessForm.canSellTickets}
                              onCheckedChange={(checked) => 
                                setAccessForm(prev => ({ ...prev, canSellTickets: !!checked }))
                              }
                            />
                            <Label htmlFor="canSellTickets">Πώληση Εισιτηρίων</Label>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="canViewBookings"
                              checked={accessForm.canViewBookings}
                              onCheckedChange={(checked) => 
                                setAccessForm(prev => ({ ...prev, canViewBookings: !!checked }))
                              }
                            />
                            <Label htmlFor="canViewBookings">Προβολή Κρατήσεων</Label>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="canCancelBookings"
                              checked={accessForm.canCancelBookings}
                              onCheckedChange={(checked) => 
                                setAccessForm(prev => ({ ...prev, canCancelBookings: !!checked }))
                              }
                            />
                            <Label htmlFor="canCancelBookings">Ακύρωση Κρατήσεων</Label>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="canApplyDiscounts"
                              checked={accessForm.canApplyDiscounts}
                              onCheckedChange={(checked) => 
                                setAccessForm(prev => ({ ...prev, canApplyDiscounts: !!checked }))
                              }
                            />
                            <Label htmlFor="canApplyDiscounts">Εφαρμογή Εκπτώσεων</Label>
                          </div>

                          {accessForm.canApplyDiscounts && (
                            <div>
                              <Label htmlFor="maxDiscount">Μέγιστη Έκπτωση (%)</Label>
                              <Input
                                id="maxDiscount"
                                type="number"
                                min="0"
                                max="100"
                                value={accessForm.maxDiscountPercent}
                                onChange={(e) => 
                                  setAccessForm(prev => ({ 
                                    ...prev, 
                                    maxDiscountPercent: parseInt(e.target.value) || 0 
                                  }))
                                }
                              />
                            </div>
                          )}
                        </div>

                        <div>
                          <Label htmlFor="notes">Σημειώσεις (προαιρετικό)</Label>
                          <Input
                            id="notes"
                            value={accessForm.notes}
                            onChange={(e) => 
                              setAccessForm(prev => ({ ...prev, notes: e.target.value }))
                            }
                            placeholder="Επιπλέον σημειώσεις για την πρόσβαση"
                          />
                        </div>

                        <Button 
                          onClick={handleGrantAccess}
                          disabled={grantAccessMutation.isPending}
                          className="w-full"
                        >
                          {grantAccessMutation.isPending ? "Χορήγηση..." : "Χορήγηση Πρόσβασης"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  {/* Λίστα πρακτορείων με πρόσβαση */}
                  <div className="space-y-3">
                    {routeAccess.length > 0 ? (
                      routeAccess.map((access: RouteAccess) => (
                        <div key={access.id} className="border rounded-lg p-3 md:p-4">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm md:text-base truncate">{access.agencyName}</h4>
                              <div className="flex flex-wrap gap-1 mt-2">
                                {access.canSellTickets && (
                                  <Badge variant="default" className="text-xs">Πώληση</Badge>
                                )}
                                {access.canViewBookings && (
                                  <Badge variant="secondary" className="text-xs">Προβολή</Badge>
                                )}
                                {access.canCancelBookings && (
                                  <Badge variant="destructive" className="text-xs">Ακύρωση</Badge>
                                )}
                                {access.canApplyDiscounts && (
                                  <Badge variant="outline" className="text-xs">
                                    Έκπτωση {access.maxDiscountPercent}%
                                  </Badge>
                                )}
                              </div>
                              {access.notes && (
                                <p className="text-xs md:text-sm text-muted-foreground mt-1 break-words">
                                  {access.notes}
                                </p>
                              )}
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeAccessMutation.mutate(access.id)}
                              disabled={removeAccessMutation.isPending}
                              className="shrink-0 self-start sm:self-center"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 md:py-8 text-muted-foreground">
                        <Shield className="h-10 md:h-12 w-10 md:w-12 mx-auto mb-3 md:mb-4 opacity-50" />
                        <p className="text-sm md:text-base">Δεν έχουν χορηγηθεί δικαιώματα πρόσβασης</p>
                        <p className="text-xs md:text-sm">για αυτό το δρομολόγιο</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <UserCheck className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Επιλέξτε δρομολόγιο</p>
                  <p className="text-sm">για να διαχειριστείτε την πρόσβαση</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        </div>
      </div>
    </div>
  );
}