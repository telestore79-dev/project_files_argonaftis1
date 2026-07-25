import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { 
  Ship, 
  Settings, 
  Users, 
  Route,
  BarChart3,
  Package,
  Building2,
  LogOut,
  Menu,
  X,
  Crown,
  Anchor,
  Map,
  Calendar,
  CreditCard,
  Bell,
  User,
  Ticket,
  Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const navigationItems = [
  {
    section: "Κύριο Menu",
    items: [
      { 
        label: "Dashboard", 
        href: "/shipowner/dashboard", 
        icon: BarChart3,
        description: "Επισκόπηση και στατιστικά"
      },
      { 
        label: "Διαχείριση Πλοίων", 
        href: "/shipowner/ships", 
        icon: Ship,
        description: "Ρυθμίσεις και στοιχεία πλοίων"
      },
      { 
        label: "Δρομολόγια", 
        href: "/shipowner/routes", 
        icon: Route,
        description: "Διαχείριση δρομολογίων"
      },
      { 
        label: "Εισιτήρια & Τιμές", 
        href: "/shipowner/tickets", 
        icon: Ticket,
        description: "Διαχείριση τύπων εισιτηρίων"
      }
    ]
  },
  {
    section: "Συνεργασίες",
    items: [
      { 
        label: "Διαχείριση Πρακτορείων", 
        href: "/shipowner/agency-management", 
        icon: Building2,
        description: "Συνεργαζόμενα πρακτορεία"
      },
      { 
        label: "Πρόσβαση Πρακτορείων", 
        href: "/shipowner/route-access", 
        icon: Shield,
        description: "Διαχείριση δικαιωμάτων πρόσβασης σε δρομολόγια"
      }
    ]
  },
  {
    section: "Πακέτα & Πληρωμές",
    items: [
      { 
        label: "FAQ Πακέτων", 
        href: "/shipowner/package-faq", 
        icon: Bell,
        description: "Συχνές ερωτήσεις"
      }
    ]
  },
  {
    section: "Λογαριασμός",
    items: [
      { 
        label: "Ρυθμίσεις Λογαριασμού", 
        href: "/shipowner/account-settings", 
        icon: User,
        description: "Στοιχεία λογαριασμού"
      },
      { 
        label: "Υποστήριξη & Βοήθεια", 
        href: "/shipowner/support", 
        icon: Settings,
        description: "Τεχνική υποστήριξη"
      },
      { 
        label: "Αναλυτικά & Αναφορές", 
        href: "/shipowner/analytics", 
        icon: BarChart3,
        description: "Στατιστικά και αναφορές"
      }
    ]
  }
];

interface ShipownerNavigationProps {
  currentPath?: string;
  shipownerName?: string;
  subscriptionPackage?: string;
}

export function ShipownerNavigation({ 
  currentPath, 
  shipownerName,
  subscriptionPackage = "basic"
}: ShipownerNavigationProps) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const activePath = currentPath || location;

  // Λήψη στοιχείων πλοιοκτήτη από session
  const shipownerSession = sessionStorage.getItem('shipowner_session');
  const sessionData = shipownerSession ? JSON.parse(shipownerSession) : null;
  const shipownerId = sessionData?.shipownerId;

  // Φόρτωση στοιχείων πλοιοκτήτη από τη βάση
  const { data: shipownerData } = useQuery({
    queryKey: [`/api/shipowners/${shipownerId}`],
    queryFn: async () => {
      const response = await fetch(`/api/shipowners/${shipownerId}`);
      if (response.ok) {
        return response.json();
      }
      return null;
    },
    enabled: !!shipownerId
  });

  // Χρήση του ονόματος από τη βάση ή fallback στο prop ή default
  const displayName = shipownerData?.companyName || shipownerName || "Πλοιοκτήτης";

  const getPackageColor = (pkg: string) => {
    switch (pkg.toLowerCase()) {
      case 'basic': return 'bg-blue-100 text-blue-800';
      case 'recommended': return 'bg-green-100 text-green-800';
      case 'premium': return 'bg-purple-100 text-purple-800';
      case 'enterprise': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      {/* Horizontal Navigation Bar */}
      <nav className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-blue-200/50 dark:border-slate-700/50 shadow-lg sticky top-0 z-50">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          {/* First Row - Header */}
          <div className="flex items-center justify-between h-12 border-b border-blue-100/50">
            {/* Logo and Title */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg shadow-lg">
                <Anchor className="h-4 w-4 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                  {displayName}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Πάνελ Πλοιοκτήτη
                </p>
              </div>
            </div>

            {/* Package Badge and Logout */}
            <div className="hidden sm:flex items-center gap-3">
              <Badge variant="outline" className={`${getPackageColor(subscriptionPackage)} border-0 font-medium`}>
                {subscriptionPackage.charAt(0).toUpperCase() + subscriptionPackage.slice(1)}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  sessionStorage.removeItem("shipowner_session");
                  window.location.href = "/";
                }}
                className="text-slate-600 hover:text-red-600 border-red-200 hover:border-red-300"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Έξοδος
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <div className="lg:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="bg-white/90 backdrop-blur-sm border-blue-200"
              >
                {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Second Row - Navigation - First Line */}
          <div className="flex items-center justify-center h-10 border-b border-blue-50 overflow-x-auto">
            <div className="flex items-center space-x-1">
              {/* Κύριο Menu */}
              {navigationItems[0]?.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePath === item.href;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`
                      flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                      transition-all duration-200 hover:bg-blue-50 dark:hover:bg-slate-800
                      ${isActive 
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 shadow-sm' 
                        : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
                      }
                    `}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Third Row - Navigation - Second Line */}
          <div className="flex items-center justify-center h-10 overflow-x-auto">
            <div className="flex items-center space-x-1">
              {/* Συνεργασίες & Ρυθμίσεις */}
              {navigationItems.slice(1).map((section) => 
                section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePath === item.href;
                  
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`
                        flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium
                        transition-all duration-200 hover:bg-blue-50 dark:hover:bg-slate-800
                        ${isActive 
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 shadow-sm' 
                          : 'text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400'
                        }
                      `}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="whitespace-nowrap">{item.label}</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/20 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Mobile Sidebar */}
      <aside className={`
        lg:hidden fixed top-0 left-0 h-full w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl 
        border-r border-blue-200/50 dark:border-slate-700/50 shadow-xl z-50 
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-blue-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl shadow-lg">
                <Anchor className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {shipownerName}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Πάνελ Πλοιοκτήτη
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Badge className={`${getPackageColor(subscriptionPackage)} px-3 py-1`}>
                <Crown className="h-3 w-3 mr-1" />
                {subscriptionPackage.toUpperCase()}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  sessionStorage.removeItem("shipowner_session");
                  window.location.href = "/";
                }}
                className="text-slate-600 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="flex-1 overflow-y-auto py-6">
            <nav className="space-y-6 px-4">
              {navigationItems.map((section) => (
                <div key={section.section}>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                    {section.section}
                  </h3>
                  <div className="space-y-2">
                    {section.items.map((item) => {
                      const isActive = activePath === item.href;
                      const Icon = item.icon;
                      
                      return (
                        <Link key={item.href} href={item.href}>
                          <Button
                            variant={isActive ? "default" : "ghost"}
                            className={`
                              w-full justify-start p-4 h-auto text-left group
                              ${isActive 
                                ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg' 
                                : 'hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }
                            `}
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <div className="flex items-start gap-3 w-full">
                              <Icon className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                                isActive ? 'text-white' : 'text-blue-600 dark:text-blue-400'
                              }`} />
                              <div className="flex-1">
                                <div className={`font-medium ${
                                  isActive ? 'text-white' : 'text-slate-800 dark:text-slate-100'
                                }`}>
                                  {item.label}
                                </div>
                                <div className={`text-xs mt-1 ${
                                  isActive ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                                }`}>
                                  {item.description}
                                </div>
                              </div>
                            </div>
                          </Button>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-blue-100 dark:border-slate-700">
            <div className="text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                e-Argonaftis
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Πλατφόρμα Ναυτιλιακών Κρατήσεων
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}

export default ShipownerNavigation;