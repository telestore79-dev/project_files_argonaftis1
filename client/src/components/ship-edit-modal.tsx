import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Ship, Save, X } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface Ship {
  id: number;
  name: string;
  capacity: number;
  description: string | null;
  isActive: boolean;
  shipownerId: number;
}

interface ShipEditModalProps {
  ship: Ship | null;
  isOpen: boolean;
  onClose: () => void;
  isAdminMode?: boolean;
  editMode?: boolean;
}

export function ShipEditModal({ ship, isOpen, onClose, isAdminMode = false, editMode = true }: ShipEditModalProps) {
  const [formData, setFormData] = useState({
    name: ship?.name || "",
    capacity: ship?.capacity || 255,
    description: ship?.description || "",
    isActive: ship?.isActive || true
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const isReadOnly = isAdminMode && !editMode;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isReadOnly) {
      toast({
        title: "Περιορισμένη Πρόσβαση",
        description: "Ενεργοποιήστε τη λειτουργία επεξεργασίας για αλλαγές",
        variant: "destructive"
      });
      return;
    }

    if (!ship) return;

    setIsLoading(true);
    
    try {
      await apiRequest("PUT", `/api/ships/${ship.id}`, formData);
      
      // Invalidate cache to refresh data
      await queryClient.invalidateQueries({ queryKey: [`/api/ships/by-shipowner/${ship.shipownerId}`] });
      
      toast({
        title: "Επιτυχής Ενημέρωση",
        description: `Το πλοίο ${formData.name} ενημερώθηκε επιτυχώς`,
      });
      
      onClose();
    } catch (error) {
      console.error("Ship update error:", error);
      toast({
        title: "Σφάλμα Ενημέρωσης",
        description: "Παρουσιάστηκε σφάλμα κατά την ενημέρωση του πλοίου",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    if (isReadOnly) return;
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ship className="h-5 w-5" />
            {isReadOnly ? "Προβολή" : "Επεξεργασία"} Πλοίου
          </DialogTitle>
          <DialogDescription>
            {isReadOnly 
              ? "Προβολή στοιχείων πλοίου σε λειτουργία μόνο ανάγνωσης"
              : "Επεξεργασία στοιχείων και ρυθμίσεων του πλοίου"
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Όνομα Πλοίου</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="π.χ. ΑΡΓΩ"
              disabled={isReadOnly}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="capacity">Χωρητικότητα (Επιβάτες)</Label>
            <Input
              id="capacity"
              type="number"
              value={formData.capacity}
              onChange={(e) => handleInputChange("capacity", parseInt(e.target.value))}
              min="1"
              max="1000"
              disabled={isReadOnly}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Περιγραφή</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Περιγραφή του πλοίου και των υπηρεσιών του..."
              disabled={isReadOnly}
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="isActive">Κατάσταση Πλοίου</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Ανενεργό</span>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => handleInputChange("isActive", checked)}
                disabled={isReadOnly}
              />
              <span className="text-sm text-gray-600">Ενεργό</span>
            </div>
          </div>

          {isAdminMode && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-700">
                <strong>Λειτουργία Διαχειριστή:</strong> {editMode ? "Επεξεργασία ενεργοποιημένη" : "Μόνο ανάγνωση"}
              </p>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              className="flex-1"
            >
              <X className="h-4 w-4 mr-2" />
              {isReadOnly ? "Κλείσιμο" : "Ακύρωση"}
            </Button>
            
            {!isReadOnly && (
              <Button 
                type="submit" 
                disabled={isLoading}
                className="flex-1"
              >
                <Save className="h-4 w-4 mr-2" />
                {isLoading ? "Αποθήκευση..." : "Αποθήκευση"}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}