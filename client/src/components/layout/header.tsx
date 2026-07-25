import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Sailboat, ChevronDown } from "lucide-react";

export function Header() {
  // Check for agency session
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  
  return (
    <header className="bg-primary text-primary-foreground shadow-md">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Sailboat className="h-6 w-6" />
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold">
            {agencyData?.shipName || "e-Argonaftis"}
          </h1>
        </div>
        
        {agencyData ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 text-primary-foreground">
                <span className="hidden md:inline-block">{agencyData.agencyName || "Πρακτορείο"}</span>
                <Avatar className="w-8 h-8 bg-white text-primary">
                  <AvatarFallback>
                    {agencyData.agencyName?.charAt(0) || "Π"}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profile">Το προφίλ μου</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/dashboard/user-management">Διαχείριση χρηστών</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <button 
                  onClick={() => {
                    sessionStorage.removeItem('agency_session');
                    window.location.href = '/agency-login';
                  }}
                  className="text-destructive w-full text-left"
                >
                  Αποσύνδεση
                </button>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button asChild variant="ghost" className="text-primary-foreground">
            <a href="/admin/login">Σύνδεση Διαχειριστή</a>
          </Button>
        )}
      </div>
    </header>
  );
}
