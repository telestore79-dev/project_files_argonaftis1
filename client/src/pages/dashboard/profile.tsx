import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Save, Phone, Mail, MapPin, Building, User, UserCircle2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { apiRequest } from "@/lib/queryClient";

// Σχήμα για την επικύρωση της φόρμας προφίλ πρακτορείου
const agencyProfileSchema = z.object({
  name: z.string().min(2, { message: "Το όνομα πρακτορείου πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }),
  phone: z.string().min(10, { message: "Εισάγετε ένα έγκυρο αριθμό τηλεφώνου" }).optional(),
  address: z.string().min(5, { message: "Η διεύθυνση είναι πολύ σύντομη" }).optional(),
  city: z.string().min(2, { message: "Εισάγετε μια έγκυρη πόλη" }).optional(),
  taxId: z.string().min(9, { message: "Εισάγετε ένα έγκυρο ΑΦΜ" }).optional(),
  logoUrl: z.string().url({ message: "Παρακαλώ εισάγετε ένα έγκυρο URL για το λογότυπο" }).optional().or(z.literal("")),
  description: z.string().max(500, { message: "Η περιγραφή δεν μπορεί να υπερβαίνει τους 500 χαρακτήρες" }).optional(),
});

// Σχήμα για την επικύρωση της φόρμας προφίλ χρήστη
const userProfileSchema = z.object({
  firstName: z.string().min(2, { message: "Το όνομα πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }).optional(),
  lastName: z.string().min(2, { message: "Το επώνυμο πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }).optional(),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }),
  phone: z.string().min(10, { message: "Εισάγετε ένα έγκυρο αριθμό τηλεφώνου" }).optional(),
  currentPassword: z.string().min(1, { message: "Απαιτείται ο τρέχων κωδικός πρόσβασης" }).optional(),
  newPassword: z.string().min(6, { message: "Ο νέος κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες" }).optional(),
  confirmPassword: z.string().optional(),
}).refine(data => {
  if (data.newPassword && !data.currentPassword) {
    return false;
  }
  return true;
}, {
  message: "Ο τρέχων κωδικός είναι απαραίτητος για την αλλαγή κωδικού",
  path: ["currentPassword"]
}).refine(data => {
  if (data.newPassword && data.confirmPassword && data.newPassword !== data.confirmPassword) {
    return false;
  }
  return true;
}, {
  message: "Οι κωδικοί δεν ταιριάζουν",
  path: ["confirmPassword"]
});

type AgencyProfileFormValues = z.infer<typeof agencyProfileSchema>;
type UserProfileFormValues = z.infer<typeof userProfileSchema>;

export default function ProfilePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("agency");
  
  // Φόρτωση των στοιχείων του πρακτορείου
  const { data: agencyData, isLoading: isLoadingAgency } = useQuery({
    queryKey: ["/api/agency/profile"],
    retry: false,
  });
  
  // Φόρτωση των στοιχείων του χρήστη
  const { data: userData, isLoading: isLoadingUser } = useQuery({
    queryKey: ["/api/user/profile"],
    retry: false,
  });
  
  // Φόρμα για τα στοιχεία του πρακτορείου
  const agencyForm = useForm<AgencyProfileFormValues>({
    resolver: zodResolver(agencyProfileSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      taxId: "",
      logoUrl: "",
      description: "",
    },
  });
  
  // Φόρμα για τα στοιχεία του χρήστη
  const userForm = useForm<UserProfileFormValues>({
    resolver: zodResolver(userProfileSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  
  // Ενημέρωση των φορμών όταν φορτωθούν τα δεδομένα
  useState(() => {
    if (agencyData) {
      agencyForm.reset({
        name: agencyData.name || "",
        email: agencyData.email || "",
        phone: agencyData.phone || "",
        address: agencyData.address || "",
        city: agencyData.city || "",
        taxId: agencyData.taxId || "",
        logoUrl: agencyData.logoUrl || "",
        description: agencyData.description || "",
      });
    }
    
    if (userData) {
      userForm.reset({
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        email: userData.email || "",
        phone: userData.phone || "",
      });
    }
  }, [agencyData, userData]);
  
  // Mutation για την ενημέρωση του προφίλ του πρακτορείου
  const { mutate: updateAgency, isPending: isUpdatingAgency } = useMutation({
    mutationFn: async (data: AgencyProfileFormValues) => {
      const response = await apiRequest("/api/agency/profile", "PATCH", data);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχής ενημέρωση",
        description: "Τα στοιχεία του πρακτορείου ενημερώθηκαν επιτυχώς.",
        variant: "default"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agency/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα ενημέρωσης",
        description: error.message || "Παρουσιάστηκε σφάλμα κατά την ενημέρωση του προφίλ του πρακτορείου.",
        variant: "destructive"
      });
    }
  });
  
  // Mutation για την ενημέρωση του προφίλ του χρήστη
  const { mutate: updateUser, isPending: isUpdatingUser } = useMutation({
    mutationFn: async (data: UserProfileFormValues) => {
      const response = await apiRequest("/api/user/profile", "PATCH", data);
      return response;
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχής ενημέρωση",
        description: "Τα στοιχεία του χρήστη ενημερώθηκαν επιτυχώς.",
        variant: "default"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      // Καθαρισμός των πεδίων κωδικού
      userForm.reset({
        ...userForm.getValues(),
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Σφάλμα ενημέρωσης",
        description: error.message || "Παρουσιάστηκε σφάλμα κατά την ενημέρωση των στοιχείων χρήστη.",
        variant: "destructive"
      });
    }
  });
  
  const onSubmitAgency = (data: AgencyProfileFormValues) => {
    updateAgency(data);
  };
  
  const onSubmitUser = (data: UserProfileFormValues) => {
    updateUser(data);
  };
  
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Το προφίλ μου</h1>
      
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="agency" className="flex items-center">
            <Building className="mr-2 h-4 w-4" />
            Στοιχεία Πρακτορείου
          </TabsTrigger>
          <TabsTrigger value="user" className="flex items-center">
            <UserCircle2 className="mr-2 h-4 w-4" />
            Προσωπικά Στοιχεία
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="agency">
          <Card>
            <CardHeader>
              <CardTitle>Στοιχεία Πρακτορείου</CardTitle>
              <CardDescription>
                Διαχειριστείτε τα στοιχεία του πρακτορείου σας
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingAgency ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <Form {...agencyForm}>
                  <form onSubmit={agencyForm.handleSubmit(onSubmitAgency)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={agencyForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Όνομα Πρακτορείου</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Όνομα πρακτορείου" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={agencyForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <Input {...field} type="email" placeholder="email@example.com" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={agencyForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Τηλέφωνο</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Τηλέφωνο επικοινωνίας" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={agencyForm.control}
                        name="taxId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ΑΦΜ</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="ΑΦΜ πρακτορείου" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={agencyForm.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Διεύθυνση</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Διεύθυνση" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={agencyForm.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Πόλη</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Πόλη" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={agencyForm.control}
                        name="logoUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>URL Λογότυπου</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="https://example.com/logo.png" />
                            </FormControl>
                            <FormDescription>
                              Προσθέστε το URL μιας εικόνας για το λογότυπο του πρακτορείου σας
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={agencyForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Περιγραφή</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="Περιγραφή του πρακτορείου σας" 
                              className="min-h-[120px]"
                            />
                          </FormControl>
                          <FormDescription>
                            Μια σύντομη περιγραφή του πρακτορείου σας (έως 500 χαρακτήρες)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex justify-end">
                      <Button type="submit" disabled={isUpdatingAgency}>
                        {isUpdatingAgency && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Save className="mr-2 h-4 w-4" />
                        Αποθήκευση αλλαγών
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="user">
          <Card>
            <CardHeader>
              <CardTitle>Προσωπικά Στοιχεία</CardTitle>
              <CardDescription>
                Ενημερώστε τα προσωπικά σας στοιχεία και τον κωδικό πρόσβασης
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingUser ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-1 flex flex-col items-center">
                    <Avatar className="h-32 w-32 mb-4">
                      <AvatarFallback className="text-4xl">
                        {userData?.firstName?.charAt(0) || user?.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-center">
                      <h3 className="font-medium text-lg">{userData?.firstName} {userData?.lastName}</h3>
                      <p className="text-muted-foreground">{userData?.email || user?.email}</p>
                      <p className="text-muted-foreground mt-1">Ρόλος: {user?.role === "admin" ? "Διαχειριστής" : "Χρήστης"}</p>
                    </div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <Form {...userForm}>
                      <form onSubmit={userForm.handleSubmit(onSubmitUser)} className="space-y-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <FormField
                            control={userForm.control}
                            name="firstName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Όνομα</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Όνομα" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={userForm.control}
                            name="lastName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Επώνυμο</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Επώνυμο" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={userForm.control}
                            name="email"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                  <Input {...field} type="email" placeholder="email@example.com" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={userForm.control}
                            name="phone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Τηλέφωνο</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="Τηλέφωνο επικοινωνίας" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <div className="border-t pt-6 mt-6">
                          <h3 className="font-medium mb-4">Αλλαγή Κωδικού</h3>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <FormField
                              control={userForm.control}
                              name="currentPassword"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Τρέχων Κωδικός</FormLabel>
                                  <FormControl>
                                    <Input {...field} type="password" placeholder="Τρέχων κωδικός" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            
                            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                              <FormField
                                control={userForm.control}
                                name="newPassword"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Νέος Κωδικός</FormLabel>
                                    <FormControl>
                                      <Input {...field} type="password" placeholder="Νέος κωδικός" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              
                              <FormField
                                control={userForm.control}
                                name="confirmPassword"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Επιβεβαίωση Κωδικού</FormLabel>
                                    <FormControl>
                                      <Input {...field} type="password" placeholder="Επιβεβαίωση κωδικού" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex justify-end">
                          <Button type="submit" disabled={isUpdatingUser}>
                            {isUpdatingUser && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            <Save className="mr-2 h-4 w-4" />
                            Αποθήκευση αλλαγών
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}