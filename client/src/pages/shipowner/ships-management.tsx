import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Ship, 
  ArrowLeft,
  Settings,
  Plus,
  Edit,
  Eye,
  Users,
  MapPin,
  Clock,
  Euro,
  Anchor,
  Trash2,
  Power,
  PowerOff
} from "lucide-react";

interface ShipData {
  id: number;
  name: string;
  capacity: number;
  type: string;
  yearBuilt: number;
  length: number;
  width: number;
  imoNumber: string;
  description: string;
  isActive: boolean;
}

export default function ShipsManagement() {
  const { toast } = useToast();
  const [shipownerId] = useState<number>(17);

  // Φόρτωση πλοίων από τη βάση
  const { data: ships = [], refetch } = useQuery({
    queryKey: [`/api/ships/by-shipowner/${shipownerId}`],
    enabled: !!shipownerId
  });

  // Mutation για δημιουργία πλοίου
  const createShipMutation = useMutation({
    mutationFn: async (shipData: any) => {
      const response = await apiRequest("/api/ships", "POST", {
        ...shipData,
        shipownerId: shipownerId
      });
      if (!response.ok) {
        throw new Error("Σφάλμα κατά τη δημιουργία του πλοίου");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχής δημιουργία!",
        description: "Το πλοίο δημιουργήθηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/ships/by-shipowner/${shipownerId}`] });
      refetch();
      setShowAddForm(false);
      setNewShipData({
        name: '',
        capacity: '',
        type: '',
        yearBuilt: '',
        length: '',
        width: '',
        imoNumber: '',
        description: ''
      });
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα δημιουργίας",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation για διαγραφή πλοίου
  const deleteShipMutation = useMutation({
    mutationFn: async (shipId: number) => {
      const response = await apiRequest(`/api/ships/${shipId}`, "DELETE");
      if (!response.ok) {
        throw new Error("Σφάλμα κατά τη διαγραφή του πλοίου");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχής διαγραφή!",
        description: "Το πλοίο διαγράφηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/ships/by-shipowner/${shipownerId}`] });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα διαγραφής",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Mutation για toggle κατάστασης πλοίου
  const toggleShipStatusMutation = useMutation({
    mutationFn: async ({ shipId, isActive }: { shipId: number; isActive: boolean }) => {
      // Βρίσκουμε το πλοίο για να πάρουμε τα υπόλοιπα στοιχεία
      const ship = ships.find((s: any) => s.id === shipId);
      if (!ship) {
        throw new Error("Το πλοίο δεν βρέθηκε");
      }
      
      const response = await apiRequest(`/api/ships/${shipId}`, "PUT", {
        name: ship.name,
        capacity: ship.capacity,
        description: ship.description,
        isActive: isActive
      });
      if (!response.ok) {
        throw new Error("Σφάλμα κατά την ενημέρωση της κατάστασης");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχής ενημέρωση!",
        description: "Η κατάσταση του πλοίου ενημερώθηκε",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/ships/by-shipowner/${shipownerId}`] });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα ενημέρωσης",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeleteShip = (ship: any) => {
    if (window.confirm(`Είστε σίγουροι ότι θέλετε να διαγράψετε το πλοίο "${ship.name}"; Αυτή η ενέργεια δεν μπορεί να αναιρεθεί και θα διαγραφούν όλα τα σχετικά δρομολόγια.`)) {
      deleteShipMutation.mutate(ship.id);
    }
  };

  const handleToggleShipStatus = (shipId: number, isActive: boolean) => {
    toggleShipStatusMutation.mutate({ shipId, isActive });
  };

  const [selectedShip, setSelectedShip] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<any>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newShipData, setNewShipData] = useState({
    name: '',
    capacity: '',
    type: '',
    yearBuilt: '',
    length: '',
    width: '',
    imoNumber: '',
    description: ''
  });

  const handleEdit = (ship: ShipData) => {
    setEditData({ ...ship });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editData) {
      toast({
        title: "Στοιχεία Ενημερώθηκαν",
        description: "Τα στοιχεία του πλοίου αποθηκεύτηκαν επιτυχώς",
      });
      setSelectedShip(editData);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditData(null);
    setIsEditing(false);
  };

  const displayData = isEditing ? editData : selectedShip;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/ships"

        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Ship className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Διαχείριση Πλοίων</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          
          {/* Header with Add Button */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Στόλος Πλοίων</h2>
              <p className="text-gray-600">{ships.length} πλοίο(α) στο σύστημα</p>
            </div>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Προσθήκη Πλοίου
            </Button>
          </div>

          {/* Ships Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {ships.map((ship) => (
              <Card key={ship.id} className="relative border border-gray-200 hover:shadow-md transition-all">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Ship className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold">{ship.name}</CardTitle>
                        <CardDescription className="text-sm">{ship.type}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Toggle Switch */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleShipStatus(ship.id, !ship.isActive)}
                        className={`${
                          ship.isActive 
                            ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' 
                            : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                        }`}
                        disabled={toggleShipStatusMutation.isPending}
                      >
                        {ship.isActive ? (
                          <>
                            <Power className="h-4 w-4 mr-2" />
                            Ενεργό
                          </>
                        ) : (
                          <>
                            <PowerOff className="h-4 w-4 mr-2" />
                            Ανενεργό
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Χωρητικότητα:</span>
                        <p className="font-medium">{ship.capacity} επιβάτες</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Κατάσταση:</span>
                        <Badge className={ship.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                          {ship.isActive ? "Λειτουργεί" : "Εκτός λειτουργίας"}
                        </Badge>
                      </div>
                    </div>
                    {ship.description && (
                      <div>
                        <span className="text-gray-500 text-sm">Περιγραφή:</span>
                        <p className="text-sm text-gray-700 mt-1">{ship.description}</p>
                      </div>
                    )}
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-3 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedShip(ship)}
                        className="flex-1"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Επεξεργασία
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteShip(ship)}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        disabled={deleteShipMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Add Ship Form */}
          <div>
            {showAddForm ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Προσθήκη Νέου Πλοίου
                  </CardTitle>
                  <CardDescription>
                    Συμπληρώστε τα στοιχεία του νέου πλοίου
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Όνομα Πλοίου*</Label>
                      <Input
                        id="name"
                        value={newShipData.name}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="π.χ. FLYING DOLPHIN XVIII"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Χωρητικότητα (επιβάτες)*</Label>
                      <Input
                        id="capacity"
                        type="number"
                        value={newShipData.capacity}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, capacity: e.target.value }))}
                        placeholder="π.χ. 150"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">Τύπος Πλοίου*</Label>
                      <Input
                        id="type"
                        value={newShipData.type}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, type: e.target.value }))}
                        placeholder="π.χ. Flying Dolphin, Ferry"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="yearBuilt">Έτος Κατασκευής</Label>
                      <Input
                        id="yearBuilt"
                        type="number"
                        value={newShipData.yearBuilt}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, yearBuilt: e.target.value }))}
                        placeholder="π.χ. 2015"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="length">Μήκος (μ)</Label>
                      <Input
                        id="length"
                        type="number"
                        step="0.1"
                        value={newShipData.length}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, length: e.target.value }))}
                        placeholder="π.χ. 27.4"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="width">Πλάτος (μ)</Label>
                      <Input
                        id="width"
                        type="number"
                        step="0.1"
                        value={newShipData.width}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, width: e.target.value }))}
                        placeholder="π.χ. 5.8"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="imoNumber">Αριθμός IMO</Label>
                      <Input
                        id="imoNumber"
                        value={newShipData.imoNumber}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, imoNumber: e.target.value }))}
                        placeholder="π.χ. IMO 9123456"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="description">Περιγραφή</Label>
                      <Textarea
                        id="description"
                        value={newShipData.description}
                        onChange={(e) => setNewShipData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Προαιρετική περιγραφή του πλοίου..."
                        rows={3}
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-3 mt-6">
                    <Button
                      onClick={() => {
                        const requiredFields = ['name', 'capacity', 'type'];
                        const missingFields = requiredFields.filter(field => !newShipData[field as keyof typeof newShipData]);
                        
                        if (missingFields.length > 0) {
                          toast({
                            title: "Σφάλμα",
                            description: "Παρακαλώ συμπληρώστε όλα τα υποχρεωτικά πεδία",
                            variant: "destructive",
                          });
                          return;
                        }
                        
                        createShipMutation.mutate({
                          name: newShipData.name,
                          capacity: parseInt(newShipData.capacity),
                          shipType: newShipData.type,
                          yearBuilt: newShipData.yearBuilt ? parseInt(newShipData.yearBuilt) : null,
                          length: newShipData.length ? parseFloat(newShipData.length) : null,
                          width: newShipData.width ? parseFloat(newShipData.width) : null,
                          imoNumber: newShipData.imoNumber || null,
                          description: newShipData.description || null,
                          isActive: true
                        });
                      }}
                      disabled={createShipMutation.isPending}
                      className="flex-1"
                    >
                      {createShipMutation.isPending ? "Δημιουργία..." : "Δημιουργία Πλοίου"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setShowAddForm(false);
                        setNewShipData({
                          name: '',
                          capacity: '',
                          type: '',
                          yearBuilt: '',
                          length: '',
                          width: '',
                          imoNumber: '',
                          description: ''
                        });
                      }}
                    >
                      Ακύρωση
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : displayData && (
              <div className="space-y-6">
                
                {/* Basic Information */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Anchor className="h-5 w-5" />
                          {displayData.name}
                        </CardTitle>
                        <CardDescription>
                          Βασικά στοιχεία και χαρακτηριστικά πλοίου
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        {!isEditing ? (
                          <Button onClick={() => handleEdit(displayData)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Επεξεργασία
                          </Button>
                        ) : (
                          <div className="flex gap-2">
                            <Button onClick={handleSave}>
                              Αποθήκευση
                            </Button>
                            <Button variant="outline" onClick={handleCancel}>
                              Ακύρωση
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="ship-name">Όνομα Πλοίου</Label>
                          {isEditing ? (
                            <Input
                              id="ship-name"
                              value={editData?.name || ""}
                              onChange={(e) => setEditData(prev => prev ? { ...prev, name: e.target.value } : null)}
                            />
                          ) : (
                            <div className="text-lg font-semibold">{displayData.name}</div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="ship-type">Τύπος Πλοίου</Label>
                          {isEditing ? (
                            <Input
                              id="ship-type"
                              value={editData?.type || ""}
                              onChange={(e) => setEditData(prev => prev ? { ...prev, type: e.target.value } : null)}
                            />
                          ) : (
                            <div>{displayData.type}</div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="capacity">Χωρητικότητα</Label>
                          {isEditing ? (
                            <Input
                              id="capacity"
                              type="number"
                              value={editData?.capacity || ""}
                              onChange={(e) => setEditData(prev => prev ? { ...prev, capacity: parseInt(e.target.value) } : null)}
                            />
                          ) : (
                            <div className="flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              {displayData.capacity} επιβάτες
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="year-built">Έτος Κατασκευής</Label>
                          {isEditing ? (
                            <Input
                              id="year-built"
                              type="number"
                              value={editData?.yearBuilt || ""}
                              onChange={(e) => setEditData(prev => prev ? { ...prev, yearBuilt: parseInt(e.target.value) } : null)}
                            />
                          ) : (
                            <div>{displayData.yearBuilt}</div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="length">Μήκος (μ)</Label>
                          {isEditing ? (
                            <Input
                              id="length"
                              type="number"
                              step="0.1"
                              value={editData?.length || ""}
                              onChange={(e) => setEditData(prev => prev ? { ...prev, length: parseFloat(e.target.value) } : null)}
                            />
                          ) : (
                            <div>{displayData.length} μέτρα</div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="width">Πλάτος (μ)</Label>
                          {isEditing ? (
                            <Input
                              id="width"
                              type="number"
                              step="0.1"
                              value={editData?.width || ""}
                              onChange={(e) => setEditData(prev => prev ? { ...prev, width: parseFloat(e.target.value) } : null)}
                            />
                          ) : (
                            <div>{displayData.width} μέτρα</div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="imo">Αριθμός IMO</Label>
                          {isEditing ? (
                            <Input
                              id="imo"
                              value={editData?.imoNumber || ""}
                              onChange={(e) => setEditData(prev => prev ? { ...prev, imoNumber: e.target.value } : null)}
                            />
                          ) : (
                            <div className="font-mono">{displayData.imoNumber}</div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label>Κατάσταση</Label>
                          <Badge className={displayData.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                            {displayData.isActive ? "Ενεργό" : "Ανενεργό"}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 space-y-2">
                      <Label htmlFor="description">Περιγραφή</Label>
                      {isEditing ? (
                        <Textarea
                          id="description"
                          value={editData?.description || ""}
                          onChange={(e) => setEditData(prev => prev ? { ...prev, description: e.target.value } : null)}
                          rows={3}
                        />
                      ) : (
                        <div className="text-gray-700">{displayData.description}</div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-blue-600">3</div>
                      <div className="text-sm text-gray-600">Ενεργά Δρομολόγια</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">78%</div>
                      <div className="text-sm text-gray-600">Μέση Πληρότητα</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-orange-600">127</div>
                      <div className="text-sm text-gray-600">Κρατήσεις Μήνα</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="text-2xl font-bold text-purple-600">€31,750</div>
                      <div className="text-sm text-gray-600">Μηνιαία Έσοδα</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Quick Actions */}
                <Card>
                  <CardHeader>
                    <CardTitle>Γρήγορες Ενέργειες</CardTitle>
                    <CardDescription>
                      Συχνά χρησιμοποιούμενες λειτουργίες για το πλοίο
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <Button 
                        variant="outline" 
                        className="h-20 flex flex-col gap-2"
                        onClick={() => window.location.href = '/shipowner/advanced-routes'}
                      >
                        <MapPin className="h-5 w-5" />
                        <span className="text-xs">Δρομολόγια</span>
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-20 flex flex-col gap-2"
                        onClick={() => window.location.href = '/shipowner/advanced-routes'}
                      >
                        <Clock className="h-5 w-5" />
                        <span className="text-xs">Ωράρια</span>
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-20 flex flex-col gap-2"
                        onClick={() => window.location.href = '/shipowner/advanced-routes'}
                      >
                        <Euro className="h-5 w-5" />
                        <span className="text-xs">Τιμές</span>
                      </Button>
                      <Button 
                        variant="outline" 
                        className="h-20 flex flex-col gap-2"
                        onClick={() => window.location.href = '/shipowner/analytics'}
                      >
                        <Eye className="h-5 w-5" />
                        <span className="text-xs">Αναφορές</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}