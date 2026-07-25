import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Card, 
  CardContent 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UserPlus, Edit, Ban, CheckCircle2, Info } from "lucide-react";

interface AgencyUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  status: "active" | "inactive";
  lastLogin: string | null;
}

const userFormSchema = z.object({
  name: z.string().min(2, { message: "Το όνομα πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }),
  role: z.enum(["admin", "user"], { required_error: "Παρακαλώ επιλέξτε ρόλο" }),
  password: z.string()
    .min(6, { message: "Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες" })
    .optional()
    .or(z.literal(''))
});

type UserFormValues = z.infer<typeof userFormSchema>;

export default function UserManagement() {
  const [editingUser, setEditingUser] = useState<AgencyUser | null>(null);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: users, isLoading } = useQuery({
    queryKey: ['/api/agency/users'],
  });

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "user",
      password: ""
    }
  });

  const { mutate: addUser, isPending: isAddingUser } = useMutation({
    mutationFn: async (data: UserFormValues) => {
      const response = await apiRequest('POST', '/api/agency/users', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Ο χρήστης προστέθηκε επιτυχώς.",
        variant: "default"
      });
      setIsAddUserOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/agency/users'] });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η προσθήκη του χρήστη. Παρακαλώ δοκιμάστε ξανά.",
        variant: "destructive"
      });
    }
  });

  const { mutate: updateUser, isPending: isUpdatingUser } = useMutation({
    mutationFn: async ({ id, data }: { id: string, data: Partial<UserFormValues> }) => {
      const response = await apiRequest('PATCH', `/api/agency/users/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Ο χρήστης ενημερώθηκε επιτυχώς.",
        variant: "default"
      });
      setEditingUser(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ['/api/agency/users'] });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ενημέρωση του χρήστη. Παρακαλώ δοκιμάστε ξανά.",
        variant: "destructive"
      });
    }
  });

  const { mutate: toggleUserStatus } = useMutation({
    mutationFn: async ({ id, active }: { id: string, active: boolean }) => {
      const response = await apiRequest('PATCH', `/api/agency/users/${id}/status`, { active });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Επιτυχία",
        description: "Η κατάσταση του χρήστη ενημερώθηκε επιτυχώς.",
        variant: "default"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/agency/users'] });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ενημέρωση της κατάστασης του χρήστη. Παρακαλώ δοκιμάστε ξανά.",
        variant: "destructive"
      });
    }
  });

  const handleEditUser = (user: AgencyUser) => {
    setEditingUser(user);
    form.reset({
      name: user.name,
      email: user.email,
      role: user.role,
      password: ""
    });
  };

  const handleAddNewUser = () => {
    setIsAddUserOpen(true);
    form.reset({
      name: "",
      email: "",
      role: "user",
      password: ""
    });
  };

  const onSubmitNew = (data: UserFormValues) => {
    addUser(data);
  };

  const onSubmitEdit = (data: UserFormValues) => {
    if (editingUser) {
      const updateData: Partial<UserFormValues> = {
        name: data.name,
        email: data.email,
        role: data.role
      };
      
      // Only include password if it's provided
      if (data.password) {
        updateData.password = data.password;
      }
      
      updateUser({ id: editingUser.id, data: updateData });
    }
  };

  const userCount = users?.length || 0;
  const maxUsers = 5;
  const canAddMoreUsers = userCount < maxUsers;

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Διαχείριση Χρηστών</h2>
          
          <Button 
            onClick={handleAddNewUser} 
            disabled={!canAddMoreUsers}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Νέος Χρήστης
          </Button>
        </div>
        
        <div className="mb-4 p-4 bg-info/10 rounded-md text-info flex items-start">
          <Info className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
          <p className="text-sm">
            Το τουριστικό σας γραφείο μπορεί να έχει έως 5 χρήστες. Έχετε δημιουργήσει {userCount} από τους {maxUsers} διαθέσιμους λογαριασμούς.
          </p>
        </div>
        
        {isLoading ? (
          <div className="flex justify-center py-8">Φόρτωση...</div>
        ) : (users?.length || 0) > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted">
                  <TableHead className="font-medium">Όνομα Χρήστη</TableHead>
                  <TableHead className="font-medium">Email</TableHead>
                  <TableHead className="font-medium">Ρόλος</TableHead>
                  <TableHead className="font-medium">Κατάσταση</TableHead>
                  <TableHead className="font-medium">Τελευταία Σύνδεση</TableHead>
                  <TableHead className="text-right font-medium">Ενέργειες</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.map((user: AgencyUser) => (
                  <TableRow key={user.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.role === "admin" ? "Διαχειριστής" : "Υπάλληλος"}</TableCell>
                    <TableCell>
                      <Badge variant={user.status === "active" ? "success" : "destructive"}>
                        {user.status === "active" ? "Ενεργός" : "Ανενεργός"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleString('el-GR') : 'Ποτέ'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleEditUser(user)}
                        title="Επεξεργασία"
                      >
                        <Edit className="h-4 w-4 text-primary" />
                      </Button>
                      
                      {user.status === "active" ? (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              title="Απενεργοποίηση"
                            >
                              <Ban className="h-4 w-4 text-destructive" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Απενεργοποίηση Χρήστη</AlertDialogTitle>
                              <AlertDialogDescription>
                                Είστε βέβαιοι ότι θέλετε να απενεργοποιήσετε τον χρήστη {user.name}; 
                                Δεν θα μπορεί να συνδεθεί στο σύστημα μέχρι να τον ενεργοποιήσετε ξανά.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Άκυρο</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => toggleUserStatus({ id: user.id, active: false })}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Απενεργοποίηση
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      ) : (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => toggleUserStatus({ id: user.id, active: true })}
                          title="Ενεργοποίηση"
                        >
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            Δεν έχουν προστεθεί χρήστες ακόμα. Κάντε κλικ στο "Νέος Χρήστης" για να προσθέσετε έναν.
          </div>
        )}
      </CardContent>

      {/* Add New User Dialog */}
      <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Προσθήκη Νέου Χρήστη</DialogTitle>
            <DialogDescription>
              Συμπληρώστε τα παρακάτω στοιχεία για να προσθέσετε έναν νέο χρήστη στο τουριστικό σας γραφείο.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitNew)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ονοματεπώνυμο</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="π.χ. Γιώργος Παπαδόπουλος" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" placeholder="example@email.com" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ρόλος</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Επιλέξτε ρόλο" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="admin">Διαχειριστής</SelectItem>
                        <SelectItem value="user">Υπάλληλος</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Κωδικός Πρόσβασης</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" placeholder="Τουλάχιστον 6 χαρακτήρες" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddUserOpen(false)}>
                  Άκυρο
                </Button>
                <Button type="submit" disabled={isAddingUser}>
                  Προσθήκη
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Επεξεργασία Χρήστη</DialogTitle>
            <DialogDescription>
              Τροποποιήστε τα στοιχεία του χρήστη. Αφήστε τον κωδικό κενό αν δεν θέλετε να τον αλλάξετε.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmitEdit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ονοματεπώνυμο</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input {...field} type="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ρόλος</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Επιλέξτε ρόλο" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="admin">Διαχειριστής</SelectItem>
                        <SelectItem value="user">Υπάλληλος</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Νέος Κωδικός Πρόσβασης (προαιρετικό)</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" placeholder="Αφήστε κενό για να μην αλλάξει" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingUser(null)}>
                  Άκυρο
                </Button>
                <Button type="submit" disabled={isUpdatingUser}>
                  Αποθήκευση
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
