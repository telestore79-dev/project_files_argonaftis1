import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useLocation } from "wouter";
import { 
  Crown,
  Ship,
  Building,
  Users,
  ArrowRight,
  Settings,
  Package,
  UserCheck,
  FileText,
  Anchor
} from "lucide-react";

export default function SiteStructure() {
  const [_, navigate] = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 container max-w-6xl py-10">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 flex items-center justify-center">
            <Anchor className="mr-3 h-8 w-8 text-blue-600" />
            Σύστημα Κρατήσεων Αργοναύτης
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Ολοκληρωμένη πλατφόρμα διαχείρισης εισιτηρίων για τουριστικά πλοία με ιεραρχική δομή χρηστών
          </p>
        </div>

        {/* Ιεραρχία Συστήματος */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">Ιεραρχία Χρηστών</h2>
          
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Υπερ-διαχειριστής */}
            <Card className="border-2 border-purple-200 bg-purple-50">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <Crown className="w-8 h-8 text-purple-600" />
                </div>
                <CardTitle className="text-purple-800">Υπερ-διαχειριστής</CardTitle>
                <CardDescription>Ιδιοκτήτης Ιστοσελίδας</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Badge variant="secondary" className="mb-3">ΕΠΙΠΕΔΟ 1</Badge>
                <p className="text-sm text-muted-foreground mb-4">
                  Διαχείριση όλου του συστήματος και εποπτεία πλοιοκτητών
                </p>
                <Button 
                  onClick={() => navigate("/owner")}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  Dashboard Υπερ-διαχειριστή
                </Button>
              </CardContent>
            </Card>

            <div className="flex items-center justify-center">
              <ArrowRight className="w-6 h-6 text-muted-foreground" />
            </div>

            {/* Πλοιοκτήτης */}
            <Card className="border-2 border-blue-200 bg-blue-50">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <Ship className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle className="text-blue-800">Πλοιοκτήτης</CardTitle>
                <CardDescription>Ιδιοκτήτης Πλοίου</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Badge variant="secondary" className="mb-3">ΕΠΙΠΕΔΟ 2</Badge>
                <p className="text-sm text-muted-foreground mb-4">
                  Αγοράζει πακέτο, διαχειρίζεται πλοία και πρακτορεία
                </p>
                <div className="space-y-2">
                  <Button 
                    onClick={() => navigate("/shipowner-registration")}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Εγγραφή Πλοιοκτήτη
                  </Button>
                  <Button 
                    onClick={() => navigate("/shipowner/dashboard")}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    Dashboard Πλοιοκτήτη
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-center">
              <ArrowRight className="w-6 h-6 text-muted-foreground" />
            </div>

            {/* Πρακτορείο */}
            <Card className="border-2 border-green-200 bg-green-50">
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <Building className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-green-800">Πρακτορείο</CardTitle>
                <CardDescription>Ταξιδιωτικό Γραφείο</CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Badge variant="secondary" className="mb-3">ΕΠΙΠΕΔΟ 3</Badge>
                <p className="text-sm text-muted-foreground mb-4">
                  Εκδίδει εισιτήρια και διαχειρίζεται πωλητές
                </p>
                <div className="space-y-2">
                  <Button 
                    onClick={() => navigate("/agency-registration")}
                    variant="outline"
                    size="sm"
                    className="w-full"
                  >
                    Εγγραφή Πρακτορείου
                  </Button>
                  <Button 
                    onClick={() => navigate("/dashboard")}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Dashboard Πρακτορείου
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="col-span-1 lg:col-span-4 flex items-center justify-center mt-4">
              <div className="flex items-center">
                <div className="w-8 h-0.5 bg-muted-foreground"></div>
                <ArrowRight className="w-6 h-6 text-muted-foreground mx-2" />
                <div className="w-8 h-0.5 bg-muted-foreground"></div>
              </div>
            </div>

            {/* Πωλητής */}
            <div className="col-span-1 lg:col-span-4 flex justify-center">
              <Card className="border-2 border-orange-200 bg-orange-50 max-w-sm">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                    <Users className="w-8 h-8 text-orange-600" />
                  </div>
                  <CardTitle className="text-orange-800">Πωλητής</CardTitle>
                  <CardDescription>Υπάλληλος Πρακτορείου</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <Badge variant="secondary" className="mb-3">ΕΠΙΠΕΔΟ 4</Badge>
                  <p className="text-sm text-muted-foreground mb-4">
                    Εκδίδει εισιτήρια για το πρακτορείο
                  </p>
                  <Button 
                    onClick={() => navigate("/dashboard/new-booking")}
                    className="w-full bg-orange-600 hover:bg-orange-700"
                  >
                    Έκδοση Εισιτηρίων
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Διαδικασία Λειτουργίας */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">Διαδικασία Λειτουργίας</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-bold">1</span>
                  </div>
                  <CardTitle className="text-lg">Εγγραφή Πλοιοκτήτη</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  Ο πλοιοκτήτης επιλέγει πακέτο φιλοξενίας και καταχωρεί τα στοιχεία του πλοίου
                </p>
                <ul className="text-xs space-y-1">
                  <li>• Επιλογή πακέτου (Basic/Recommended/Premium)</li>
                  <li>• Καταχώριση στοιχείων πλοίου</li>
                  <li>• Ορισμός δρομολογίων και τιμών</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-bold">2</span>
                  </div>
                  <CardTitle className="text-lg">Πληρωμή & Ενεργοποίηση</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  Πληρωμή πακέτου και ενεργοποίηση διαχειριστικού περιβάλλοντος
                </p>
                <ul className="text-xs space-y-1">
                  <li>• Επιλογή τρόπου πληρωμής</li>
                  <li>• Ενεργοποίηση λογαριασμού</li>
                  <li>• Πρόσβαση στο dashboard</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold">3</span>
                  </div>
                  <CardTitle className="text-lg">Προσθήκη Πρακτορείων</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  Ο πλοιοκτήτης προσθέτει και ενεργοποιεί συνεργαζόμενα πρακτορεία
                </p>
                <ul className="text-xs space-y-1">
                  <li>• Εγγραφή νέων πρακτορείων</li>
                  <li>• Ορισμός ορίων χρηστών</li>
                  <li>• Ενεργοποίηση/απενεργοποίηση</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <span className="text-orange-600 font-bold">4</span>
                  </div>
                  <CardTitle className="text-lg">Έκδοση Εισιτηρίων</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  Τα πρακτορεία προσθέτουν πωλητές και ξεκινούν την έκδοση εισιτηρίων
                </p>
                <ul className="text-xs space-y-1">
                  <li>• Δημιουργία λογαριασμών πωλητών</li>
                  <li>• Έκδοση και εκτύπωση εισιτηρίων</li>
                  <li>• Διαχείριση κρατήσεων</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Γρήγορες Ενέργειες */}
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-8">Γρήγορες Ενέργειες</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Button 
              onClick={() => navigate("/shipowner-registration")}
              className="h-20 flex flex-col items-center justify-center bg-blue-600 hover:bg-blue-700"
            >
              <Ship className="w-6 h-6 mb-2" />
              Γίνε Πλοιοκτήτης
            </Button>
            
            <Button 
              onClick={() => navigate("/agency-registration")}
              className="h-20 flex flex-col items-center justify-center bg-green-600 hover:bg-green-700"
            >
              <Building className="w-6 h-6 mb-2" />
              Εγγραφή Πρακτορείου
            </Button>
            
            <Button 
              onClick={() => navigate("/dashboard/new-booking")}
              className="h-20 flex flex-col items-center justify-center bg-orange-600 hover:bg-orange-700"
            >
              <FileText className="w-6 h-6 mb-2" />
              Έκδοση Εισιτηρίου
            </Button>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}