import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { GoogleAnalytics } from "@/components/seo/google-analytics";
import { PerformanceOptimizer } from "@/components/seo/performance-optimizer";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import OwnerDashboard from "@/pages/dashboard/owner-dashboard";
import ShipownerPortal from "@/pages/shipowner";
import ShipownerManagement from "@/pages/admin/shipowners";
import ShipownerShipsManagement from "@/pages/admin/shipowner-ships";
import ShipBooking from "@/pages/booking/ship-booking";
import Features from "@/pages/features";
import TestLogin from "@/pages/test-login";
import AgencyRegistration from "@/pages/agency-registration";
import AgencyLogin from "@/pages/agency-login";
import BulkPrint from "@/pages/dashboard/bulk-print";
import BookingHistorySimple from "@/pages/dashboard/booking-history-simple";
import CustomPackage from "@/pages/shipowner/custom-package";
import PackageFAQ from "@/pages/shipowner/package-faq";
import PaymentOptionsOld from "@/pages/shipowner/payment-options";
import AccountSetup from "@/pages/shipowner/account-setup";
import AgencyManagement from "@/pages/shipowner/agency-management-fixed";
import PartnershipRequests from "@/pages/shipowner/partnership-requests";
import ShipownerDashboard from "@/pages/shipowner/dashboard";
import SiteStructure from "@/pages/site-structure";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";
import ShipownerManagementDashboard from "@/pages/shipowner-dashboard";
import PartnershipDemo from "@/pages/partnership-demo";
import ShipownerLogin from "@/pages/shipowner/login";
import SimpleShipownerLogin from "@/pages/simple-shipowner-login";
import ShipSettings from "@/pages/shipowner/ship-settings";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import ShipownerRegistration from "@/pages/shipowner-registration";
import AdvancedRoutesManagement from "@/pages/shipowner/advanced-routes";
import RouteAccessManagement from "@/pages/shipowner/route-access-management";
import DemoAdvancedRoutes from "@/pages/demo-routes";
import DemoSummerRoutes from "@/pages/demo-routes-summer";
import PlatformShowcase from "@/pages/platform-showcase";
import ShipownerDashboardNew from "@/pages/shipowner/dashboard";
import PaymentOptionsNew from "@/pages/shipowner/payment-options";
import AccountSettings from "@/pages/shipowner/account-settings";
import Support from "@/pages/shipowner/support";
import Analytics from "@/pages/shipowner/analytics";
import ShipsManagement from "@/pages/shipowner/ships-management";
import Routes from "@/pages/shipowner/routes";
import TicketManagement from "@/pages/shipowner/ticket-management";
import PendingApprovals from "@/pages/admin/PendingApprovals";
import SubscriptionPlans from "@/pages/admin/subscription-plans";
import YperochoBar from "@/pages/yperocho-bar";

function Router() {
  return (
    <Switch>
      <Route path="/bar" component={YperochoBar} />
      <Route path="/yperocho" component={YperochoBar} />
      <Route path="/" component={PlatformShowcase} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/:tab" component={Dashboard} />
      <Route path="/dashboard/bulk-print" component={BulkPrint} />
      <Route path="/dashboard/booking-history" component={BookingHistorySimple} />
      <Route path="/owner" component={OwnerDashboard} />
      <Route path="/owner/:tab" component={OwnerDashboard} />
      <Route path="/shipowner/custom-package" component={CustomPackage} />
      <Route path="/shipowner/package-faq" component={PackageFAQ} />
      <Route path="/shipowner/payment-options" component={PaymentOptionsOld} />
      <Route path="/shipowner/account-setup" component={AccountSetup} />
      <Route path="/shipowner/agency-management" component={AgencyManagement} />
      <Route path="/shipowner/partnership-requests" component={PartnershipRequests} />
      <Route path="/shipowner/dashboard" component={ShipownerDashboardNew} />
      <Route path="/shipowner/account-settings" component={AccountSettings} />
      <Route path="/shipowner/support" component={Support} />
      <Route path="/shipowner/analytics" component={Analytics} />
      <Route path="/shipowner/ships" component={ShipsManagement} />
      <Route path="/shipowner/routes" component={Routes} />
      <Route path="/shipowner/route-access" component={RouteAccessManagement} />
      <Route path="/shipowner/tickets" component={TicketManagement} />
      <Route path="/structure" component={SiteStructure} />
      <Route path="/shipowner" component={ShipownerPortal} />
      <Route path="/shipowner/:tab" component={ShipownerPortal} />
      <Route path="/admin/shipowners" component={ShipownerManagement} />
      <Route path="/admin/shipowners/:id/ships" component={ShipownerShipsManagement} />
      <Route path="/booking/ship/:id" component={ShipBooking} />
      <Route path="/features" component={Features} />
      <Route path="/test-login" component={TestLogin} />
      <Route path="/register" component={AgencyRegistration} />
      <Route path="/agency-login" component={AgencyLogin} />
      <Route path="/register-shipowner" component={ShipownerRegistration} />
      <Route path="/shipowner-registration" component={ShipownerRegistration} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/shipowners" component={ShipownerManagement} />
      <Route path="/admin/pending-approvals" component={PendingApprovals} />
      <Route path="/admin/subscription-plans" component={SubscriptionPlans} />
      <Route path="/shipowner-login" component={ShipownerLogin} />
      <Route path="/shipowner/login" component={ShipownerLogin} />
      <Route path="/shipowner/dashboard" component={ShipownerDashboardNew} />
      <Route path="/login-stefanis" component={SimpleShipownerLogin} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password/:token" component={ResetPassword} />
      <Route path="/shipowner-registration" component={ShipownerRegistration} />
      <Route path="/shipowner-management" component={ShipownerManagementDashboard} />
      <Route path="/shipowner/ship-settings" component={ShipSettings} />
      <Route path="/shipowner/advanced-routes" component={AdvancedRoutesManagement} />
      <Route path="/demo-routes" component={DemoSummerRoutes} />
      <Route path="/platform-demo" component={DemoSummerRoutes} />
      <Route path="/shipowner/management/:id" component={ShipownerManagementDashboard} />
      <Route path="/partnership-demo" component={PartnershipDemo} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <GoogleAnalytics />
        <PerformanceOptimizer />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
