import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Package, Euro, Users, Settings, ArrowLeft } from "lucide-react";

interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  monthly_price: number;
  commission_percentage: number;
  max_bookings_per_month: number | null;
  features: any;
  is_active: boolean;
  created_at: string;
}

export default function SubscriptionPlansPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    monthly_price: 0,
    commission_percentage: 0,
    max_bookings_per_month: null as number | null,
    features: {},
    is_active: true,
    feature1: "",
    feature2: "",
    feature3: "",
    feature4: "",
    feature5: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  // Φόρτωση πακέτων συνδρομής
  const { data: plans, isLoading } = useQuery({
    queryKey: ['/api/subscription-plans'],
    queryFn: async () => {
      const response = await fetch('/api/subscription-plans');
      if (!response.ok) throw new Error('Failed to fetch subscription plans');
      return response.json() as Promise<SubscriptionPlan[]>;
    }
  });

  // Δημιουργία νέου πακέτου
  const createPlanMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/subscription-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create plan');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Το πακέτο συνδρομής δημιουργήθηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription-plans'] });
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η δημιουργία του πακέτου συνδρομής",
        variant: "destructive"
      });
    }
  });

  // Ενημέρωση πακέτου
  const updatePlanMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      const response = await fetch(`/api/subscription-plans/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update plan');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Το πακέτο συνδρομής ενημερώθηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription-plans'] });
      setIsEditDialogOpen(false);
      setEditingPlan(null);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ενημέρωση του πακέτου συνδρομής",
        variant: "destructive"
      });
    }
  });

  // Διαγραφή πακέτου
  const deletePlanMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/subscription-plans/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete plan');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Το πακέτο συνδρομής διαγράφηκε επιτυχώς",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription-plans'] });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η διαγραφή του πακέτου συνδρομής",
        variant: "destructive"
      });
    }
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      monthly_price: 0,
      commission_percentage: 0,
      max_bookings_per_month: null,
      features: {},
      is_active: true,
      feature1: "",
      feature2: "",
      feature3: "",
      feature4: "",
      feature5: ""
    });
  };

  const handleEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    
    // Extract features from the plan
    let featuresList = [];
    try {
      if (typeof plan.features === 'string') {
        featuresList = JSON.parse(plan.features);
      } else if (Array.isArray(plan.features)) {
        featuresList = plan.features;
      }
    } catch (error) {
      console.error('Error parsing features:', error);
      featuresList = [];
    }
    
    setFormData({
      name: plan.name,
      description: plan.description,
      monthly_price: plan.monthly_price,
      commission_percentage: plan.commission_percentage,
      max_bookings_per_month: plan.max_bookings_per_month,
      features: plan.features,
      is_active: plan.is_active,
      feature1: featuresList[0] || "",
      feature2: featuresList[1] || "",
      feature3: featuresList[2] || "",
      feature4: featuresList[3] || "",
      feature5: featuresList[4] || ""
    });
    setIsEditDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build features array from individual fields
    const featuresArray = [
      formData.feature1,
      formData.feature2,
      formData.feature3,
      formData.feature4,
      formData.feature5
    ].filter(feature => feature.trim() !== ""); // Remove empty features
    
    const submissionData = {
      ...formData,
      features: featuresArray
    };
    
    if (editingPlan) {
      updatePlanMutation.mutate({ id: editingPlan.id, ...submissionData });
    } else {
      createPlanMutation.mutate(submissionData);
    }
  };

  const formatPrice = (price: number) => {
    return (price / 100).toFixed(2) + "€";
  };

  const getPlanStatusColor = (isActive: boolean) => {
    return isActive ? "success" : "secondary";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-lg text-slate-600">Φόρτωση πακέτων συνδρομής...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-between mb-6">
            <Button 
              onClick={() => setLocation("/admin")}
              variant="ghost"
              className="text-slate-600 hover:text-blue-600 hover:bg-blue-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Πίσω στο Admin Panel
            </Button>
          </div>
          
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full mb-4">
            <Package className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">
            Πακέτα Συνδρομής
          </h1>
          <p className="text-slate-600 text-lg">Διαχειριστείτε τα πακέτα συνδρομής του e-Argonaftis</p>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-8">
          <div className="text-slate-600">
            Σύνολο: <span className="font-semibold text-slate-800">{plans?.length || 0}</span> πακέτα
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200">
                <Plus className="w-4 h-4 mr-2" />
                Νέο Πακέτο
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Δημιουργία Νέου Πακέτου Συνδρομής</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Όνομα Πακέτου</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="π.χ. Δωρεάν, Basic, Professional"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Περιγραφή</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Περιγράψτε το πακέτο συνδρομής"
                    rows={3}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="monthly_price">Μηνιαίο Κόστος (€)</Label>
                    <Input
                      id="monthly_price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.monthly_price / 100}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        monthly_price: Math.round(parseFloat(e.target.value) * 100) 
                      }))}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="commission_percentage">Ποσοστό Κομισιόν (%)</Label>
                    <Input
                      id="commission_percentage"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={formData.commission_percentage}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        commission_percentage: parseFloat(e.target.value) 
                      }))}
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="max_bookings">Μέγιστες Κρατήσεις/Μήνα</Label>
                  <Input
                    id="max_bookings"
                    type="number"
                    min="1"
                    value={formData.max_bookings_per_month || ""}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      max_bookings_per_month: e.target.value ? parseInt(e.target.value) : null 
                    }))}
                    placeholder="Κενό για απεριόριστες"
                  />
                </div>

                {/* Χαρακτηριστικά Πακέτου */}
                <div className="space-y-4 border-t pt-4">
                  <Label className="text-base font-semibold">Χαρακτηριστικά Πακέτου</Label>
                  
                  <div>
                    <Label htmlFor="feature1">Χαρακτηριστικό 1</Label>
                    <Input
                      id="feature1"
                      value={formData.feature1}
                      onChange={(e) => setFormData(prev => ({ ...prev, feature1: e.target.value }))}
                      placeholder="π.χ. Απεριόριστα Πλοία"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="feature2">Χαρακτηριστικό 2</Label>
                    <Input
                      id="feature2"
                      value={formData.feature2}
                      onChange={(e) => setFormData(prev => ({ ...prev, feature2: e.target.value }))}
                      placeholder="π.χ. Απεριόριστα Δρομολόγια"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="feature3">Χαρακτηριστικό 3</Label>
                    <Input
                      id="feature3"
                      value={formData.feature3}
                      onChange={(e) => setFormData(prev => ({ ...prev, feature3: e.target.value }))}
                      placeholder="π.χ. Απεριόριστα Πρακτορεία"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="feature4">Χαρακτηριστικό 4</Label>
                    <Input
                      id="feature4"
                      value={formData.feature4}
                      onChange={(e) => setFormData(prev => ({ ...prev, feature4: e.target.value }))}
                      placeholder="π.χ. Βασικά Analytics"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="feature5">Χαρακτηριστικό 5</Label>
                    <Input
                      id="feature5"
                      value={formData.feature5}
                      onChange={(e) => setFormData(prev => ({ ...prev, feature5: e.target.value }))}
                      placeholder="π.χ. Email Υποστήριξη"
                    />
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_active"
                    checked={formData.is_active}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                  />
                  <Label htmlFor="is_active">Ενεργό Πακέτο</Label>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Ακύρωση
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createPlanMutation.isPending}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                  >
                    {createPlanMutation.isPending ? "Δημιουργία..." : "Δημιουργία"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Plans Table */}
        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Πακέτα Συνδρομής
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Όνομα</TableHead>
                  <TableHead>Περιγραφή</TableHead>
                  <TableHead className="text-center">Μηνιαίο Κόστος</TableHead>
                  <TableHead className="text-center">Κομισιόν</TableHead>
                  <TableHead className="text-center">Όριο Κρατήσεων</TableHead>
                  <TableHead className="text-center">Κατάσταση</TableHead>
                  <TableHead className="text-right">Ενέργειες</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plans?.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="font-medium">{plan.name}</TableCell>
                    <TableCell className="max-w-xs truncate">{plan.description}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Euro className="w-4 h-4 text-green-600" />
                        <span className="font-medium">{formatPrice(plan.monthly_price)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="font-medium text-blue-600">{plan.commission_percentage}%</span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Users className="w-4 h-4 text-slate-500" />
                        <span>{plan.max_bookings_per_month || "∞"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={getPlanStatusColor(plan.is_active)}>
                        {plan.is_active ? "Ενεργό" : "Ανενεργό"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(plan)}
                          className="h-8 w-8"
                        >
                          <Edit className="h-4 w-4 text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deletePlanMutation.mutate(plan.id)}
                          className="h-8 w-8"
                          disabled={deletePlanMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {!plans || plans.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <p className="text-slate-500 text-lg mb-2">Δεν υπάρχουν πακέτα συνδρομής</p>
                <p className="text-slate-400">Δημιουργήστε το πρώτο πακέτο συνδρομής</p>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Επεξεργασία Πακέτου Συνδρομής</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="edit_name">Όνομα Πακέτου</Label>
                <Input
                  id="edit_name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="edit_description">Περιγραφή</Label>
                <Textarea
                  id="edit_description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_monthly_price">Μηνιαίο Κόστος (€)</Label>
                  <Input
                    id="edit_monthly_price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.monthly_price / 100}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      monthly_price: Math.round(parseFloat(e.target.value) * 100) 
                    }))}
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit_commission_percentage">Ποσοστό Κομισιόν (%)</Label>
                  <Input
                    id="edit_commission_percentage"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.commission_percentage}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      commission_percentage: parseFloat(e.target.value) 
                    }))}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="edit_max_bookings">Μέγιστες Κρατήσεις/Μήνα</Label>
                <Input
                  id="edit_max_bookings"
                  type="number"
                  min="1"
                  value={formData.max_bookings_per_month || ""}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    max_bookings_per_month: e.target.value ? parseInt(e.target.value) : null 
                  }))}
                  placeholder="Κενό για απεριόριστες"
                />
              </div>

              {/* Χαρακτηριστικά Πακέτου */}
              <div className="space-y-4 border-t pt-4">
                <Label className="text-base font-semibold">Χαρακτηριστικά Πακέτου</Label>
                
                <div>
                  <Label htmlFor="edit_feature1">Χαρακτηριστικό 1</Label>
                  <Input
                    id="edit_feature1"
                    value={formData.feature1}
                    onChange={(e) => setFormData(prev => ({ ...prev, feature1: e.target.value }))}
                    placeholder="π.χ. Απεριόριστα Πλοία"
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit_feature2">Χαρακτηριστικό 2</Label>
                  <Input
                    id="edit_feature2"
                    value={formData.feature2}
                    onChange={(e) => setFormData(prev => ({ ...prev, feature2: e.target.value }))}
                    placeholder="π.χ. Απεριόριστα Δρομολόγια"
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit_feature3">Χαρακτηριστικό 3</Label>
                  <Input
                    id="edit_feature3"
                    value={formData.feature3}
                    onChange={(e) => setFormData(prev => ({ ...prev, feature3: e.target.value }))}
                    placeholder="π.χ. Απεριόριστα Πρακτορεία"
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit_feature4">Χαρακτηριστικό 4</Label>
                  <Input
                    id="edit_feature4"
                    value={formData.feature4}
                    onChange={(e) => setFormData(prev => ({ ...prev, feature4: e.target.value }))}
                    placeholder="π.χ. Βασικά Analytics"
                  />
                </div>
                
                <div>
                  <Label htmlFor="edit_feature5">Χαρακτηριστικό 5</Label>
                  <Input
                    id="edit_feature5"
                    value={formData.feature5}
                    onChange={(e) => setFormData(prev => ({ ...prev, feature5: e.target.value }))}
                    placeholder="π.χ. Email Υποστήριξη"
                  />
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit_is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                />
                <Label htmlFor="edit_is_active">Ενεργό Πακέτο</Label>
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Ακύρωση
                </Button>
                <Button 
                  type="submit" 
                  disabled={updatePlanMutation.isPending}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                >
                  {updatePlanMutation.isPending ? "Ενημέρωση..." : "Ενημέρωση"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}