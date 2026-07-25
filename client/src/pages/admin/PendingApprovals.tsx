import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock, Eye, Building2, Mail, Phone, MapPin, Calendar, ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface PendingShipowner {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  taxId: string | null;
  description: string | null;
  status: string;
  createdAt: Date | null;
}

interface ApprovalStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  suspended: number;
}

export default function PendingApprovals() {
  const [selectedShipowner, setSelectedShipowner] = useState<PendingShipowner | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Φόρτωση εκκρεμών εγγραφών
  const { data: pendingShipowners, isLoading: loadingPending } = useQuery({
    queryKey: ['/api/admin/pending-shipowners'],
    refetchInterval: 30000, // Ανανέωση κάθε 30 δευτερόλεπτα
  });

  // Φόρτωση στατιστικών
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['/api/admin/approval-stats'],
    refetchInterval: 30000,
  });

  // Mutation για έγκριση
  const approveMutation = useMutation({
    mutationFn: async (shipownerId: number) => {
      return await apiRequest(`/api/admin/approve-shipowner/${shipownerId}`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχής έγκριση",
        description: "Ο πλοιοκτήτης εγκρίθηκε και ειδοποιήθηκε μέσω email.",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/pending-shipowners'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/approval-stats'] });
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα έγκρισης",
        description: error.message || "Δεν ήταν δυνατή η έγκριση του πλοιοκτήτη",
        variant: "destructive",
      });
    },
  });

  // Mutation για απόρριψη
  const rejectMutation = useMutation({
    mutationFn: async ({ shipownerId, reason }: { shipownerId: number; reason: string }) => {
      return await apiRequest(`/api/admin/reject-shipowner/${shipownerId}`, {
        method: "POST",
        body: { reason },
      });
    },
    onSuccess: () => {
      toast({
        title: "Απόρριψη ολοκληρώθηκε",
        description: "Ο πλοιοκτήτης απορρίφθηκε και ειδοποιήθηκε μέσω email.",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/pending-shipowners'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/approval-stats'] });
      setShowRejectDialog(false);
      setRejectionReason("");
      setSelectedShipowner(null);
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα απόρριψης",
        description: error.message || "Δεν ήταν δυνατή η απόρριψη του πλοιοκτήτη",
        variant: "destructive",
      });
    },
  });

  const handleApprove = (shipowner: PendingShipowner) => {
    approveMutation.mutate(shipowner.id);
  };

  const handleReject = (shipowner: PendingShipowner) => {
    setSelectedShipowner(shipowner);
    setShowRejectDialog(true);
  };

  const confirmReject = () => {
    if (!selectedShipowner || !rejectionReason.trim()) {
      toast({
        title: "Απαιτείται λόγος",
        description: "Παρακαλώ εισάγετε λόγο απόρριψης",
        variant: "destructive",
      });
      return;
    }

    rejectMutation.mutate({
      shipownerId: selectedShipowner.id,
      reason: rejectionReason.trim(),
    });
  };

  const formatDate = (date: Date | null | string) => {
    if (!date) return "Δεν καταγράφηκε";
    const d = new Date(date);
    return d.toLocaleDateString('el-GR') + ' ' + d.toLocaleTimeString('el-GR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loadingPending || loadingStats) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Διαχείριση Εγγραφών Πλοιοκτητών
            </h1>
            <p className="text-gray-600">
              Έγκριση ή απόρριψη νέων εγγραφών πλοιοκτητών στην πλατφόρμα
            </p>
          </div>
          <Button 
            variant="outline" 
            onClick={() => setLocation("/admin")}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Επιστροφή στο Πάνελ Υπερ-Διαχειριστή
          </Button>
        </div>
      </div>

      {/* Στατιστικά */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Σύνολο</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Εκκρεμείς</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Εγκεκριμένοι</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Απορριφθέντες</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.rejected}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Αναστολή</CardTitle>
              <XCircle className="h-4 w-4 text-gray-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{stats.suspended}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Εκκρεμείς εγγραφές */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold">
          Εκκρεμείς Εγγραφές ({pendingShipowners?.length || 0})
        </h2>

        {!pendingShipowners || pendingShipowners.length === 0 ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Δεν υπάρχουν εκκρεμείς εγγραφές
                </h3>
                <p className="text-gray-500">
                  Όλες οι εγγραφές έχουν επεξεργαστεί.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {pendingShipowners.map((shipowner: PendingShipowner) => (
              <Card key={shipowner.id} className="border-l-4 border-l-yellow-400">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        {shipowner.name}
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                          <Clock className="h-3 w-3 mr-1" />
                          Εκκρεμής
                        </Badge>
                      </CardTitle>
                      <CardDescription className="mt-1">
                        Υποβλήθηκε: {formatDate(shipowner.createdAt)}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApprove(shipowner)}
                        disabled={approveMutation.isPending}
                        className="text-green-600 border-green-200 hover:bg-green-50"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Έγκριση
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(shipowner)}
                        disabled={rejectMutation.isPending}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Απόρριψη
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{shipowner.email}</span>
                    </div>
                    {shipowner.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{shipowner.phone}</span>
                      </div>
                    )}
                    {shipowner.city && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{shipowner.city}</span>
                      </div>
                    )}
                    {shipowner.taxId && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">ΑΦΜ:</span>
                        <span className="text-sm">{shipowner.taxId}</span>
                      </div>
                    )}
                  </div>
                  {shipowner.description && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">{shipowner.description}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Dialog απόρριψης */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Απόρριψη Εγγραφής</DialogTitle>
            <DialogDescription>
              Παρακαλώ εισάγετε τον λόγο απόρριψης για τον πλοιοκτήτη "{selectedShipowner?.name}".
              Θα αποσταλεί email ειδοποίησης με τον λόγο απόρριψης.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="reason">Λόγος Απόρριψης</Label>
              <Textarea
                id="reason"
                placeholder="π.χ. Ελλιπή στοιχεία, μη έγκυρο ΑΦΜ, κ.λπ."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectDialog(false);
                setRejectionReason("");
                setSelectedShipowner(null);
              }}
            >
              Ακύρωση
            </Button>
            <Button
              variant="destructive"
              onClick={confirmReject}
              disabled={!rejectionReason.trim() || rejectMutation.isPending}
            >
              {rejectMutation.isPending ? "Επεξεργασία..." : "Απόρριψη"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}