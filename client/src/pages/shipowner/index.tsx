import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BarChart3,
  Ship,
  Route as RouteIcon,
  Anchor,
  Building2,
  Users,
  LifeBuoy,
  LogOut,
  Plus
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

// Εισαγωγή component για διαχείριση πλοίων
import ShipManagement from "./ships";

// Προσωρινά components για τις διάφορες καρτέλες. 
// Θα αντικατασταθούν με τα πραγματικά στο μέλλον.
const ShipownerDashboard = () => (
  <Card>
    <CardHeader>
      <CardTitle>Επισκόπηση</CardTitle>
    </CardHeader>
    <CardContent>
      <p>Πίνακας ελέγχου πλοιοκτήτη με στατιστικά και γραφήματα.</p>
    </CardContent>
  </Card>
);



const RouteManagement = () => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle>Διαχείριση Δρομολογίων</CardTitle>
      <Button size="sm">
        <Plus className="h-4 w-4 mr-2" />
        Προσθήκη Δρομολογίου
      </Button>
    </CardHeader>
    <CardContent>
      <p>Διαχείριση των δρομολογίων των πλοίων σας.</p>
    </CardContent>
  </Card>
);

const AgencyManagement = () => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between">
      <CardTitle>Διαχείριση Πρακτορείων</CardTitle>
      <Button size="sm">
        <Plus className="h-4 w-4 mr-2" />
        Προσθήκη Πρακτορείου
      </Button>
    </CardHeader>
    <CardContent>
      <p>Διαχείριση των συνεργαζόμενων πρακτορείων.</p>
    </CardContent>
  </Card>
);

export default function ShipownerPortal() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/shipowner/:tab");
  const activeTab = match ? params.tab : "dashboard";

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    } else if (!isLoading && isAuthenticated && user?.role !== "admin") {
      // Προσωρινά επιτρέπουμε μόνο admin, στο μέλλον θα προσθέσουμε ρόλο "owner"
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, user, setLocation]);

  const handleTabChange = (value: string) => {
    setLocation(`/shipowner/${value}`);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Φόρτωση...</div>;
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      
      <div className="flex flex-1">
        {/* Πλευρική γραμμή (Sidebar) */}
        <aside className="hidden md:flex w-64 flex-col bg-secondary/10 p-4">
          <div className="mb-8">
            <h2 className="text-xl font-bold flex items-center">
              <Anchor className="mr-2 h-5 w-5" />
              Πλοιοκτήτης
            </h2>
            <p className="text-sm text-muted-foreground">{user?.firstName || user?.email || "Διαχείριση πλοίων"}</p>
          </div>
          
          <nav className="space-y-1.5">
            <Button 
              variant={activeTab === "dashboard" ? "default" : "ghost"} 
              className="w-full justify-start"
              onClick={() => handleTabChange("dashboard")}
            >
              <BarChart3 className="mr-2 h-5 w-5" />
              Επισκόπηση
            </Button>
            
            <Button 
              variant={activeTab === "ships" ? "default" : "ghost"} 
              className="w-full justify-start"
              onClick={() => handleTabChange("ships")}
            >
              <Ship className="mr-2 h-5 w-5" />
              Πλοία
            </Button>
            
            <Button 
              variant={activeTab === "routes" ? "default" : "ghost"} 
              className="w-full justify-start"
              onClick={() => handleTabChange("routes")}
            >
              <RouteIcon className="mr-2 h-5 w-5" />
              Δρομολόγια
            </Button>
            
            <Button 
              variant={activeTab === "agencies" ? "default" : "ghost"} 
              className="w-full justify-start"
              onClick={() => handleTabChange("agencies")}
            >
              <Building2 className="mr-2 h-5 w-5" />
              Πρακτορεία
            </Button>
            
            <Button 
              variant={activeTab === "users" ? "default" : "ghost"} 
              className="w-full justify-start"
              onClick={() => handleTabChange("users")}
            >
              <Users className="mr-2 h-5 w-5" />
              Διαχειριστές
            </Button>
            
            <Button 
              variant={activeTab === "support" ? "default" : "ghost"} 
              className="w-full justify-start"
              onClick={() => handleTabChange("support")}
            >
              <LifeBuoy className="mr-2 h-5 w-5" />
              Υποστήριξη
            </Button>
            
            <hr className="my-4" />
            
            <Button 
              variant="ghost" 
              className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={() => window.location.href = "/api/logout"}
            >
              <LogOut className="mr-2 h-5 w-5" />
              Αποσύνδεση
            </Button>
          </nav>
        </aside>
        
        {/* Κύριο περιεχόμενο */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            {/* Κινητές συσκευές: Εμφάνιση tabs μόνο σε μικρές οθόνες */}
            <TabsList className="md:hidden w-full justify-start overflow-auto">
              <TabsTrigger value="dashboard">
                <BarChart3 className="h-5 w-5 md:mr-2" />
                <span className="hidden md:inline">Επισκόπηση</span>
              </TabsTrigger>
              <TabsTrigger value="ships">
                <Ship className="h-5 w-5 md:mr-2" />
                <span className="hidden md:inline">Πλοία</span>
              </TabsTrigger>
              <TabsTrigger value="routes">
                <RouteIcon className="h-5 w-5 md:mr-2" />
                <span className="hidden md:inline">Δρομολόγια</span>
              </TabsTrigger>
              <TabsTrigger value="agencies">
                <Building2 className="h-5 w-5 md:mr-2" />
                <span className="hidden md:inline">Πρακτορεία</span>
              </TabsTrigger>
              <TabsTrigger value="users">
                <Users className="h-5 w-5 md:mr-2" />
                <span className="hidden md:inline">Διαχειριστές</span>
              </TabsTrigger>
            </TabsList>
            
            {/* Περιεχόμενο καρτελών */}
            <TabsContent value="dashboard" className="mt-6">
              <ShipownerDashboard />
            </TabsContent>
            
            <TabsContent value="ships" className="mt-6">
              <ShipManagement />
            </TabsContent>
            
            <TabsContent value="routes" className="mt-6">
              <RouteManagement />
            </TabsContent>
            
            <TabsContent value="agencies" className="mt-6">
              <AgencyManagement />
            </TabsContent>
            
            <TabsContent value="users" className="mt-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Διαχείριση Χρηστών</CardTitle>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Προσθήκη Χρήστη
                  </Button>
                </CardHeader>
                <CardContent>
                  <p>Σελίδα διαχείρισης χρηστών/διαχειριστών του συστήματος πλοιοκτήτη.</p>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="support" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Κέντρο Υποστήριξης</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Παρακαλούμε επικοινωνήστε με την υποστήριξη στο support@example.com</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
      
      <Footer />
    </div>
  );
}