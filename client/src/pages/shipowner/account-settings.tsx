import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Settings, 
  ArrowLeft,
  User,
  Mail,
  Phone,
  Building,
  MapPin,
  Bell,
  Shield,
  Key,
  Trash2,
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle
} from "lucide-react";

interface AccountInfo {
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  taxId: string;
}

interface NotificationSettings {
  bookingAlerts: boolean;
  paymentReminders: boolean;
  systemUpdates: boolean;
  marketingEmails: boolean;
  smsNotifications: boolean;
}

export default function AccountSettings() {
  const [accountInfo, setAccountInfo] = useState<AccountInfo>({
    companyName: "KAPETAN NIKOLAS SHIPPING",
    contactPerson: "Νικόλαος Στεφάνης",
    email: "stefanis@kapitannikolas.gr",
    phone: "+30 6945123456",
    address: "Λιμάνι Πευκί",
    city: "Πευκί",
    postalCode: "34300",
    taxId: "123456789"
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    bookingAlerts: true,
    paymentReminders: true,
    systemUpdates: true,
    marketingEmails: false,
    smsNotifications: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();

  const handleSaveAccountInfo = () => {
    toast({
      title: "Στοιχεία Ενημερώθηκαν",
      description: "Τα στοιχεία του λογαριασμού σας αποθηκεύτηκαν επιτυχώς",
    });
    setIsEditing(false);
  };

  const handlePasswordChange = () => {
    if (newPassword !== confirmPassword) {
      toast({
        title: "Σφάλμα",
        description: "Οι κωδικοί δεν ταιριάζουν",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Κωδικός Άλλαξε",
      description: "Ο κωδικός πρόσβασης άλλαξε επιτυχώς",
    });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleNotificationChange = (key: keyof NotificationSettings) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleDeleteAccount = () => {
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteAccount = async () => {
    if (deleteConfirmation !== "ΔΙΑΓΡΑΦΗ") {
      toast({
        title: "Σφάλμα",
        description: "Παρακαλώ πληκτρολογήστε 'ΔΙΑΓΡΑΦΗ' για επιβεβαίωση",
        variant: "destructive",
      });
      return;
    }

    setIsDeleting(true);
    
    try {
      const shipownerId = localStorage.getItem('shipownerId');
      
      await apiRequest("DELETE", `/api/shipowner-account/${shipownerId}`);
      
      toast({
        title: "Λογαριασμός Διαγράφηκε",
        description: "Ο λογαριασμός σας διαγράφηκε επιτυχώς",
      });

      // Καθαρισμός τοπικών δεδομένων και ανακατεύθυνση
      localStorage.removeItem('shipownerId');
      sessionStorage.clear();
      
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
      
    } catch (error) {
      toast({
        title: "Σφάλμα",
        description: "Παρουσιάστηκε σφάλμα κατά τη διαγραφή του λογαριασμού",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/account-settings"

        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Settings className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Ρυθμίσεις Λογαριασμού</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Account Status */}
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 text-green-600 p-3 rounded-lg">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-green-800">Λογαριασμός Ενεργός</h3>
                    <p className="text-sm text-green-600">
                      Πακέτο RECOMMENDED • Λήγει στις 15 Ιουν 2024
                    </p>
                  </div>
                </div>
                <Badge className="bg-green-100 text-green-800">ΕΝΕΡΓΟΣ</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Company Information */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Στοιχεία Εταιρείας
                  </CardTitle>
                  <CardDescription>
                    Διαχειριστείτε τα βασικά στοιχεία της εταιρείας σας
                  </CardDescription>
                </div>
                <Button 
                  variant={isEditing ? "default" : "outline"}
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? "Ακύρωση" : "Επεξεργασία"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="company-name">Επωνυμία Εταιρείας</Label>
                  <Input
                    id="company-name"
                    value={accountInfo.companyName}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, companyName: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-person">Υπεύθυνος Επικοινωνίας</Label>
                  <Input
                    id="contact-person"
                    value={accountInfo.contactPerson}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, contactPerson: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={accountInfo.email}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, email: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Τηλέφωνο</Label>
                  <Input
                    id="phone"
                    value={accountInfo.phone}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, phone: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Διεύθυνση</Label>
                  <Input
                    id="address"
                    value={accountInfo.address}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, address: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">Πόλη</Label>
                  <Input
                    id="city"
                    value={accountInfo.city}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, city: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postal-code">Ταχυδρομικός Κώδικας</Label>
                  <Input
                    id="postal-code"
                    value={accountInfo.postalCode}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, postalCode: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tax-id">ΑΦΜ</Label>
                  <Input
                    id="tax-id"
                    value={accountInfo.taxId}
                    onChange={(e) => setAccountInfo(prev => ({ ...prev, taxId: e.target.value }))}
                    disabled={!isEditing}
                  />
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-4">
                  <Button onClick={handleSaveAccountInfo} className="flex items-center gap-2">
                    <Save className="h-4 w-4" />
                    Αποθήκευση
                  </Button>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Ακύρωση
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Password Change */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Αλλαγή Κωδικού Πρόσβασης
              </CardTitle>
              <CardDescription>
                Ενημερώστε τον κωδικό πρόσβασής σας για μεγαλύτερη ασφάλεια
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Τρέχων Κωδικός</Label>
                <div className="relative">
                  <Input
                    id="current-password"
                    type={showPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Εισάγετε τον τρέχοντα κωδικό"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">Νέος Κωδικός</Label>
                  <Input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Εισάγετε νέο κωδικό"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Επιβεβαίωση Κωδικού</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Επιβεβαιώστε τον κωδικό"
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-blue-800 mb-2">Απαιτήσεις Κωδικού:</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Τουλάχιστον 8 χαρακτήρες</li>
                  <li>• Ένα κεφαλαίο γράμμα</li>
                  <li>• Ένα μικρό γράμμα</li>
                  <li>• Έναν αριθμό</li>
                </ul>
              </div>

              <Button onClick={handlePasswordChange} className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Αλλαγή Κωδικού
              </Button>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Ρυθμίσεις Ειδοποιήσεων
              </CardTitle>
              <CardDescription>
                Διαχειριστείτε τις ειδοποιήσεις που θέλετε να λαμβάνετε
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium">Ειδοποιήσεις Κρατήσεων</div>
                    <div className="text-sm text-gray-500">Λάβετε ειδοποιήσεις για νέες κρατήσεις</div>
                  </div>
                  <Switch
                    checked={notifications.bookingAlerts}
                    onCheckedChange={() => handleNotificationChange('bookingAlerts')}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium">Υπενθυμίσεις Πληρωμής</div>
                    <div className="text-sm text-gray-500">Ειδοποιήσεις για εκκρεμείς πληρωμές</div>
                  </div>
                  <Switch
                    checked={notifications.paymentReminders}
                    onCheckedChange={() => handleNotificationChange('paymentReminders')}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium">Ενημερώσεις Συστήματος</div>
                    <div className="text-sm text-gray-500">Σημαντικές ενημερώσεις και νέες λειτουργίες</div>
                  </div>
                  <Switch
                    checked={notifications.systemUpdates}
                    onCheckedChange={() => handleNotificationChange('systemUpdates')}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium">Emails Marketing</div>
                    <div className="text-sm text-gray-500">Προσφορές και συμβουλές για τη βελτίωση των πωλήσεων</div>
                  </div>
                  <Switch
                    checked={notifications.marketingEmails}
                    onCheckedChange={() => handleNotificationChange('marketingEmails')}
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium">SMS Ειδοποιήσεις</div>
                    <div className="text-sm text-gray-500">Λάβετε σημαντικές ειδοποιήσεις μέσω SMS</div>
                  </div>
                  <Switch
                    checked={notifications.smsNotifications}
                    onCheckedChange={() => handleNotificationChange('smsNotifications')}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Danger Zone */}
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-800">
                <AlertCircle className="h-5 w-5" />
                Ζώνη Κινδύνου
              </CardTitle>
              <CardDescription className="text-red-600">
                Μη αναστρέψιμες ενέργειες που επηρεάζουν τον λογαριασμό σας
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-white p-4 rounded-lg border border-red-200">
                <h4 className="text-sm font-medium text-red-800 mb-2">Διαγραφή Λογαριασμού</h4>
                <p className="text-sm text-red-600 mb-4">
                  Η διαγραφή του λογαριασμού θα αφαιρέσει όλα τα δεδομένα σας μόνιμα. 
                  Αυτή η ενέργεια δεν μπορεί να αναιρεθεί.
                </p>
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteAccount}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Διαγραφή Λογαριασμού
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Account Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-red-600">Διαγραφή Λογαριασμού</DialogTitle>
            <DialogDescription>
              Αυτή η ενέργεια δεν μπορεί να αναιρεθεί. Όλα τα δεδομένα σας θα διαγραφούν μόνιμα.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Για να επιβεβαιώσετε τη διαγραφή, πληκτρολογήστε <strong>ΔΙΑΓΡΑΦΗ</strong> στο παρακάτω πεδίο:
            </p>
            <Input
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="Πληκτρολογήστε ΔΙΑΓΡΑΦΗ"
              className="font-mono"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setDeleteConfirmation("");
              }}
            >
              Ακύρωση
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteAccount}
              disabled={deleteConfirmation !== "ΔΙΑΓΡΑΦΗ" || isDeleting}
            >
              {isDeleting ? "Διαγραφή..." : "Διαγραφή Λογαριασμού"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}