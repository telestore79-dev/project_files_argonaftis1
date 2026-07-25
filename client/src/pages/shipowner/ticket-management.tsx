import React, { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Trash2, Euro, Ticket, Ship } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ShipownerNavigation } from "@/components/shipowner-navigation";

interface TicketType {
  id: number;
  routeId: number;
  name: string;
  description: string | null;
  price: number; // σε cents
  ageMin: number | null;
  ageMax: number | null;
  requiresId: boolean;
  isActive: boolean;
  sortOrder: number;
}

interface Route {
  id: number;
  name: string;
  description: string;
  shipId: number;
  isActive: boolean;
}

interface Ship {
  id: number;
  name: string;
  capacity: number;
  isActive: boolean;
}

export default function TicketManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<TicketType | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>("all");

  const [ticketForm, setTicketForm] = useState({
    name: "",
    description: "",
    price: "",
    ageMin: "",
    ageMax: "",
    requiresId: false,
    shipId: "",
    routeId: "",
  });

  // Λήψη shipowner ID από το user profile ή από localStorage  
  const shipownerId = user?.shipownerId || parseInt(localStorage.getItem('shipownerId') || '17');

  // Λήψη δρομολογίων
  const { data: routes, isLoading: routesLoading } = useQuery<Route[]>({
    queryKey: [`/api/routes/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId,
  });

  // Λήψη πλοίων
  const { data: ships, isLoading: shipsLoading, error: shipsError } = useQuery<Ship[]>({
    queryKey: [`/api/ships/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId,
  });

  console.log("Ticket Management - Ships data:", ships);
  console.log("Ticket Management - ShipownerId:", shipownerId);
  console.log("Ticket Management - Ships error:", shipsError);

  // Λήψη τύπων εισιτηρίων
  const { data: ticketTypes, isLoading: ticketsLoading } = useQuery<TicketType[]>({
    queryKey: [`/api/ticket-types/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId,
  });

  console.log("Ticket Types data:", ticketTypes);
  console.log("Ticket Types loading:", ticketsLoading);

  // Δημιουργία/Επεξεργασία εισιτηρίου
  const saveTicketMutation = useMutation({
    mutationFn: async (ticketData: any) => {
      const url = editingTicket 
        ? `/api/ticket-types/${editingTicket.id}`
        : '/api/ticket-types';
      const method = editingTicket ? "PATCH" : "POST";
      
      return await apiRequest(url, method, {
        ...ticketData,
        price: Math.round(parseFloat(ticketData.price) * 100), // Μετατροπή σε cents
        ageMin: ticketData.ageMin ? parseInt(ticketData.ageMin) : null,
        ageMax: ticketData.ageMax ? parseInt(ticketData.ageMax) : null,
        routeId: parseInt(ticketData.routeId),
      });
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: editingTicket ? "Το εισιτήριο ενημερώθηκε επιτυχώς" : "Το εισιτήριο δημιουργήθηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/ticket-types/by-shipowner/${shipownerId}`] });
      resetForm();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά την αποθήκευση του εισιτηρίου",
        variant: "destructive",
      });
    }
  });

  // Διαγραφή εισιτηρίου
  const deleteTicketMutation = useMutation({
    mutationFn: async (ticketId: number) => {
      return await apiRequest(`/api/ticket-types/${ticketId}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Το εισιτήριο διαγράφηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/ticket-types/by-shipowner/${shipownerId}`] });
      queryClient.refetchQueries({ queryKey: [`/api/ticket-types/by-shipowner/${shipownerId}`] });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά τη διαγραφή του εισιτηρίου",
        variant: "destructive",
      });
    }
  });

  // Ενεργοποίηση/Απενεργοποίηση εισιτηρίου
  const toggleTicketStatusMutation = useMutation({
    mutationFn: async ({ ticketId, isActive }: { ticketId: number; isActive: boolean }) => {
      return await apiRequest(`/api/ticket-types/${ticketId}`, "PUT", { isActive });
    },
    onSuccess: (response, { isActive }) => {
      toast({
        title: "Επιτυχία",
        description: `Το εισιτήριο ${isActive ? 'ενεργοποιήθηκε' : 'απενεργοποιήθηκε'} επιτυχώς`,
      });
      // Άμεση ανανέωση των ticket types
      queryClient.invalidateQueries({ 
        queryKey: [`/api/ticket-types/by-shipowner/${shipownerId}`],
        exact: true
      });
      queryClient.refetchQueries({ 
        queryKey: [`/api/ticket-types/by-shipowner/${shipownerId}`] 
      });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά την αλλαγή κατάστασης του εισιτηρίου",
        variant: "destructive",
      });
    }
  });

  const resetForm = () => {
    setTicketForm({
      name: "",
      description: "",
      price: "",
      ageMin: "",
      ageMax: "",
      requiresId: false,
      shipId: "",
      routeId: "",
    });
    setEditingTicket(null);
  };

  const handleEditTicket = (ticket: TicketType) => {
    setEditingTicket(ticket);
    // Βρίσκουμε το πλοίο από το route
    const route = routes?.find(r => r.id === ticket.routeId);
    setTicketForm({
      name: ticket.name,
      description: ticket.description || "",
      price: (ticket.price / 100).toFixed(2),
      ageMin: ticket.ageMin?.toString() || "",
      ageMax: ticket.ageMax?.toString() || "",
      requiresId: ticket.requiresId,
      shipId: route?.shipId.toString() || "",
      routeId: ticket.routeId.toString(),
    });
    setIsDialogOpen(true);
  };

  const handleDeleteTicket = (ticketId: number) => {
    if (window.confirm("Είστε σίγουροι ότι θέλετε να διαγράψετε αυτό το εισιτήριο;")) {
      deleteTicketMutation.mutate(ticketId);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketForm.name || !ticketForm.price || !ticketForm.routeId) {
      toast({
        title: "Σφάλμα",
        description: "Παρακαλώ συμπληρώστε όλα τα απαιτούμενα πεδία",
        variant: "destructive",
      });
      return;
    }
    saveTicketMutation.mutate(ticketForm);
  };

  // Φιλτράρισμα εισιτηρίων ανά δρομολόγιο
  const filteredTickets = selectedRouteId && selectedRouteId !== "all"
    ? ticketTypes?.filter(ticket => ticket.routeId === parseInt(selectedRouteId))
    : ticketTypes;

  console.log("Selected Route ID:", selectedRouteId);
  console.log("Filtered Tickets:", filteredTickets);

  // Helper function για να βρούμε το όνομα του δρομολογίου
  const getRouteName = (routeId: number) => {
    return routes?.find(route => route.id === routeId)?.name || "Άγνωστο δρομολόγιο";
  };

  // Helper function για να βρούμε το όνομα του πλοίου
  const getShipName = (routeId: number) => {
    const route = routes?.find(route => route.id === routeId);
    const ship = ships?.find(ship => ship.id === route?.shipId);
    return ship?.name || "Άγνωστο πλοίο";
  };

  if (routesLoading || shipsLoading || ticketsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Φόρτωση δεδομένων...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/tickets"
        shipownerName="Πλοιοκτήτης"
      />

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-3 rounded-lg">
                <Ticket className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Διαχείριση Εισιτηρίων</h1>
                <p className="text-gray-600">Διαχειριστείτε τους τύπους και τις τιμές των εισιτηρίων σας</p>
              </div>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Νέο Εισιτήριο
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingTicket ? "Επεξεργασία Εισιτηρίου" : "Νέο Εισιτήριο"}
                  </DialogTitle>
                  <DialogDescription>
                    Συμπληρώστε τα στοιχεία του εισιτηρίου
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="shipId">Πλοίο *</Label>
                    <Select
                      value={ticketForm.shipId || ""}
                      onValueChange={(value) => setTicketForm({ ...ticketForm, shipId: value, routeId: "" })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε πλοίο" />
                      </SelectTrigger>
                      <SelectContent>
                        {ships?.filter(ship => ship.isActive).map((ship) => (
                          <SelectItem key={ship.id} value={ship.id.toString()}>
                            {ship.name} (Χωρητικότητα: {ship.capacity})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="routeId">Δρομολόγιο *</Label>
                    <Select
                      value={ticketForm.routeId}
                      onValueChange={(value) => setTicketForm({ ...ticketForm, routeId: value })}
                      disabled={!ticketForm.shipId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={!ticketForm.shipId ? "Επιλέξτε πρώτα πλοίο" : "Επιλέξτε δρομολόγιο"} />
                      </SelectTrigger>
                      <SelectContent>
                        {routes?.filter(route => 
                          route.isActive && 
                          (!ticketForm.shipId || route.shipId === parseInt(ticketForm.shipId))
                        ).map((route) => (
                          <SelectItem key={route.id} value={route.id.toString()}>
                            {route.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="name">Όνομα Εισιτηρίου *</Label>
                    <Input
                      id="name"
                      value={ticketForm.name}
                      onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                      placeholder="π.χ. Κανονικό, Παιδικό, Φοιτητικό"
                    />
                  </div>

                  <div>
                    <Label htmlFor="price">Τιμή (€) *</Label>
                    <Input
                      id="price"
                      type="number"
                      step="0.01"
                      value={ticketForm.price}
                      onChange={(e) => setTicketForm({ ...ticketForm, price: e.target.value })}
                      placeholder="π.χ. 25.50"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Περιγραφή</Label>
                    <Textarea
                      id="description"
                      value={ticketForm.description}
                      onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                      placeholder="π.χ. Παιδιά 4-14 ετών"
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="ageMin">Ελάχιστη Ηλικία</Label>
                      <Input
                        id="ageMin"
                        type="number"
                        value={ticketForm.ageMin}
                        onChange={(e) => setTicketForm({ ...ticketForm, ageMin: e.target.value })}
                        placeholder="π.χ. 4"
                      />
                    </div>
                    <div>
                      <Label htmlFor="ageMax">Μέγιστη Ηλικία</Label>
                      <Input
                        id="ageMax"
                        type="number"
                        value={ticketForm.ageMax}
                        onChange={(e) => setTicketForm({ ...ticketForm, ageMax: e.target.value })}
                        placeholder="π.χ. 14"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="requiresId"
                      checked={ticketForm.requiresId}
                      onChange={(e) => setTicketForm({ ...ticketForm, requiresId: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <Label htmlFor="requiresId">Απαιτεί ταυτότητα</Label>
                  </div>

                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Ακύρωση
                    </Button>
                    <Button type="submit" disabled={saveTicketMutation.isPending}>
                      {saveTicketMutation.isPending ? "Αποθήκευση..." : "Αποθήκευση"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Φίλτρα */}
        <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
          <div className="flex items-center gap-4">
            <Label htmlFor="routeFilter">Φιλτράρισμα ανά δρομολόγιο:</Label>
            <Select value={selectedRouteId} onValueChange={setSelectedRouteId}>
              <SelectTrigger className="w-80">
                <SelectValue placeholder="Όλα τα δρομολόγια" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Όλα τα δρομολόγια</SelectItem>
                {routes?.filter(route => route.isActive).map((route) => (
                  <SelectItem key={route.id} value={route.id.toString()}>
                    {route.name} - {getShipName(route.id)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Λίστα εισιτηρίων */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {!filteredTickets || filteredTickets.length === 0 ? (
            <div className="col-span-full">
              <Card>
                <CardContent className="text-center py-12">
                  <Ticket className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Δεν έχετε εισιτήρια ακόμα
                  </h3>
                  <p className="text-gray-500 mb-4">
                    Δημιουργήστε το πρώτο σας εισιτήριο για να ξεκινήσετε
                  </p>
                  <Button onClick={() => { resetForm(); setIsDialogOpen(true); }}>
                    <Plus className="h-4 w-4 mr-2" />
                    Δημιουργία Εισιτηρίου
                  </Button>
                </CardContent>
              </Card>
            </div>
          ) : (
            filteredTickets.map((ticket) => (
              <Card key={ticket.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{ticket.name}</CardTitle>
                      <CardDescription className="mt-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Ship className="h-3 w-3" />
                          {getShipName(ticket.routeId)}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {getRouteName(ticket.routeId)}
                        </div>
                      </CardDescription>
                    </div>
                    <Badge variant={ticket.isActive ? "default" : "secondary"}>
                      {ticket.isActive ? "Ενεργό" : "Ανενεργό"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Τιμή:</span>
                      <div className="flex items-center gap-1 font-semibold text-lg text-green-600">
                        <Euro className="h-4 w-4" />
                        {(ticket.price / 100).toFixed(2)}
                      </div>
                    </div>

                    {ticket.description && (
                      <div>
                        <span className="text-sm text-gray-600">Περιγραφή:</span>
                        <p className="text-sm mt-1">{ticket.description}</p>
                      </div>
                    )}

                    {(ticket.ageMin || ticket.ageMax) && (
                      <div>
                        <span className="text-sm text-gray-600">Ηλικία:</span>
                        <p className="text-sm mt-1">
                          {ticket.ageMin && ticket.ageMax 
                            ? `${ticket.ageMin} - ${ticket.ageMax} ετών`
                            : ticket.ageMin 
                            ? `Από ${ticket.ageMin} ετών`
                            : `Έως ${ticket.ageMax} ετών`
                          }
                        </p>
                      </div>
                    )}

                    {ticket.requiresId && (
                      <div className="flex items-center gap-2 text-sm text-amber-600">
                        <span>⚠️ Απαιτεί ταυτότητα</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 mt-4">
                    <Button
                      variant={ticket.isActive ? "outline" : "default"}
                      size="sm"
                      onClick={() => toggleTicketStatusMutation.mutate({ 
                        ticketId: ticket.id, 
                        isActive: !ticket.isActive 
                      })}
                      disabled={toggleTicketStatusMutation.isPending}
                      className={ticket.isActive ? "text-red-600 hover:text-red-700" : "bg-green-600 hover:bg-green-700"}
                    >
                      {ticket.isActive ? "Απενεργοποίηση" : "Ενεργοποίηση"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditTicket(ticket)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteTicket(ticket.id)}
                      disabled={deleteTicketMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}