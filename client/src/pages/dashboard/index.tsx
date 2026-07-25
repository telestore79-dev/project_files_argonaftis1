import { useCallback, useEffect } from "react";
import { useLocation, useRoute, Route, Switch } from "wouter";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import NewBooking from "./new-booking";
import BookingHistory from "./booking-history-simple";
import UserManagement from "./user-management";
import ProfilePage from "./profile";
import { useAuth } from "@/hooks/useAuth";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Dashboard() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/dashboard/:tab");
  const activeTab = match ? params.tab : "new-booking";

  const handleTabChange = useCallback((value: string) => {
    setLocation(`/dashboard/${value}`);
  }, [setLocation]);

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Φόρτωση...</div>;
  }

  // Allow dashboard to always work for agencies - remove auth check completely

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-1">
        <div className="container mx-auto px-4 py-6">
          <Tabs value={activeTab} onValueChange={handleTabChange} className="mb-6">
            <TabsList className="border-b border-gray-200 w-full justify-start rounded-none bg-transparent">
              <TabsTrigger 
                value="new-booking" 
                className={`inline-block p-4 -mb-px ${activeTab === "new-booking" ? "tab-active" : "text-muted-foreground hover:text-primary"}`}
              >
                Νέα Κράτηση
              </TabsTrigger>
              <TabsTrigger 
                value="booking-history" 
                className={`inline-block p-4 -mb-px ${activeTab === "booking-history" ? "tab-active" : "text-muted-foreground hover:text-primary"}`}
              >
                Ιστορικό Κρατήσεων
              </TabsTrigger>
              <TabsTrigger 
                value="user-management" 
                className={`inline-block p-4 -mb-px ${activeTab === "user-management" ? "tab-active" : "text-muted-foreground hover:text-primary"}`}
              >
                Διαχείριση Χρηστών
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Switch>
            <Route path="/dashboard/new-booking">
              <NewBooking />
            </Route>
            <Route path="/dashboard/booking-history">
              <BookingHistory />
            </Route>
            <Route path="/dashboard/user-management">
              <UserManagement />
            </Route>
            <Route path="/dashboard/profile">
              <ProfilePage />
            </Route>
            <Route path="/dashboard">
              <NewBooking />
            </Route>
          </Switch>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
