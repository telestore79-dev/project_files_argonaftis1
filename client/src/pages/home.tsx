import { useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Sailboat, Anchor, MapPin, Calendar, Users, CheckCircle } from "lucide-react";

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, isLoading, setLocation]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      <main className="flex-1">
        <div className="bg-gradient-to-r from-primary to-secondary text-white py-12 sm:py-16 md:py-20">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">Αργοναύτης</h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl max-w-3xl mx-auto mb-6 sm:mb-8 md:mb-10 leading-relaxed px-2">
              Σύστημα κρατήσεων εισιτηρίων για μικρά τουριστικά πλοία
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto px-2">
              <Button asChild size="lg" className="text-sm sm:text-base w-full bg-blue-600 hover:bg-blue-700 py-3 sm:py-4">
                <a href="/api/login">Σύνδεση Πρακτορείου</a>
              </Button>
              <Button asChild variant="secondary" size="lg" className="text-sm sm:text-base w-full bg-amber-600 hover:bg-amber-700 py-3 sm:py-4">
                <a href="/shipowner-registration">Εγγραφή Πλοιοκτήτη</a>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-sm sm:text-base w-full border-white text-white hover:bg-white hover:text-primary py-3 sm:py-4">
                <a href="/login-stefanis">Σύνδεση Πλοιοκτήτη</a>
              </Button>
              <Button asChild variant="ghost" size="lg" className="text-sm sm:text-base w-full text-white hover:bg-white/10 py-3 sm:py-4">
                <a href="/structure">Πληροφορίες Συστήματος</a>
              </Button>
            </div>
          </div>
        </div>
        
        <section id="features" className="py-8 sm:py-12 md:py-16 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center mb-6 sm:mb-8 md:mb-12">Χαρακτηριστικά Συστήματος</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-primary mb-4">
                    <Sailboat className="h-10 w-10" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Έκδοση Εισιτηρίων</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Γρήγορη και εύκολη έκδοση εισιτηρίων για το πλοίο "Αργοναύτης" με δυνατότητα επιλογής προορισμού και τύπου εισιτηρίου.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-primary mb-4">
                    <Anchor className="h-10 w-10" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Πολλαπλοί Προορισμοί</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Επιλογή μεταξύ διαφορετικών προορισμών: Σκιάθος, Σκόπελος, Αλόννησος και ειδικές κρουαζιέρες.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-primary mb-4">
                    <MapPin className="h-10 w-10" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Διαχείριση Κρατήσεων</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Πλήρης διαχείριση κρατήσεων, με δυνατότητα προβολής, τροποποίησης και ακύρωσης.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-primary mb-4">
                    <Calendar className="h-10 w-10" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Ημερολόγιο Διαθεσιμότητας</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Έλεγχος διαθεσιμότητας για τις επόμενες 15 ημέρες με δυνατότητα προγραμματισμού κρατήσεων.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-primary mb-4">
                    <Users className="h-10 w-10" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Διαχείριση Χρηστών</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Δυνατότητα διαχείρισης πολλαπλών χρηστών (έως 5) ανά τουριστικό γραφείο.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="pt-6">
                  <div className="text-primary mb-4">
                    <CheckCircle className="h-10 w-10" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold mb-2">Αυτόματος Υπολογισμός</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Αυτόματος υπολογισμός κόστους βάσει προορισμού και τύπου εισιτηρίου (κανονικό, μειωμένο, δωρεάν).
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
        
        <section className="py-8 sm:py-12 md:py-16 bg-muted">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-4 sm:mb-6 md:mb-8">Ξεκινήστε Σήμερα</h2>
            <p className="text-sm sm:text-base md:text-lg max-w-2xl mx-auto mb-6 sm:mb-8 md:mb-10 leading-relaxed px-2">
              Απλοποιήστε τη διαδικασία έκδοσης εισιτηρίων για μικρά τουριστικά πλοία και προσφέρετε καλύτερη εξυπηρέτηση στους πελάτες σας.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto px-2">
              <Button asChild size="lg" className="text-sm sm:text-base w-full bg-blue-600 hover:bg-blue-700 py-3 sm:py-4">
                <a href="/api/login">Σύνδεση Πρακτορείου</a>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-sm sm:text-base w-full py-3 sm:py-4">
                <a href="/login-stefanis">Σύνδεση Πλοιοκτήτη</a>
              </Button>
              <Button asChild size="lg" variant="secondary" className="text-sm sm:text-base w-full py-3 sm:py-4">
                <a href="/shipowner-registration">Εγγραφή Πλοιοκτήτη</a>
              </Button>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
}
