import { useState } from 'react';
import { useLocation } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Building2, Ship, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { SEOHead } from '@/components/seo/seo-head';

export default function AgencyLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/agency-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (data.success) {
        toast({
          title: "Επιτυχής σύνδεση!",
          description: `Καλώς ήρθατε στο σύστημα ${data.agencyName}`,
        });
        
        // Store authentication data in sessionStorage
        sessionStorage.setItem('agency_session', JSON.stringify({
          agencyId: data.agencyId,
          shipId: data.shipId,
          username: data.username,
          agencyName: data.agencyName,
          shipName: data.shipName
        }));
        
        // Navigate to booking form for agencies
        setLocation('/dashboard/new-booking');
      } else {
        toast({
          title: "Σφάλμα σύνδεσης",
          description: data.message || "Λάθος στοιχεία σύνδεσης",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Σφάλμα σύνδεσης",
        description: "Παρουσιάστηκε πρόβλημα κατά τη σύνδεση",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead 
        title="Σύνδεση Πρακτορείου - E-Argonaftis | Σύστημα Κρατήσεων Πλοίων"
        description="Συνδεθείτε στο σύστημα κρατήσεων E-Argonaftis. Διαχείριση εισιτηρίων πλοίων για τουριστικά γραφεία και πρακτορεία ταξιδιών σε όλη την Ελλάδα."
        keywords="σύνδεση πρακτορείου, login τουριστικό γραφείο, σύστημα κρατήσεων πλοίων, διαχείριση εισιτηρίων, πρακτορεία ταξιδιών"
        canonicalUrl="https://e-argonaftis.com/agency-login"
      />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Σύνδεση Πρακτορείου</h1>
          <p className="text-gray-600">e-Argonaftis - Σύστημα Διαχείρισης Εισιτηρίων</p>
        </div>

        {/* Login Form */}
        <Card className="shadow-lg">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">Είσοδος στο Σύστημα</CardTitle>
            <CardDescription>
              Εισάγετε τα στοιχεία σύνδεσης που σας έδωσε ο πλοιοκτήτης
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Όνομα Χρήστη</Label>
                <Input
                  id="username"
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="π.χ. agency_user_001"
                  required
                  className="text-base"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Κωδικός Πρόσβασης</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Εισάγετε τον κωδικό σας"
                  required
                  className="text-base"
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Συνδέεται...
                  </>
                ) : (
                  'Σύνδεση'
                )}
              </Button>
            </form>

            {/* Help Section */}
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">Χρειάζεστε βοήθεια;</p>
                  <p>Επικοινωνήστε με τον πλοιοκτήτη σας για να λάβετε τα στοιχεία σύνδεσης.</p>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              <div className="flex flex-col items-center">
                <Ship className="w-6 h-6 text-blue-600 mb-2" />
                <span className="text-xs text-gray-600">Διαχείριση Πλοίων</span>
              </div>
              <div className="flex flex-col items-center">
                <Building2 className="w-6 h-6 text-green-600 mb-2" />
                <span className="text-xs text-gray-600">Κρατήσεις</span>
              </div>
              <div className="flex flex-col items-center">
                <Users className="w-6 h-6 text-purple-600 mb-2" />
                <span className="text-xs text-gray-600">Επιβάτες</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation('/')}
            className="text-gray-600 hover:text-gray-900"
          >
            ← Επιστροφή στην αρχική σελίδα
          </Button>
        </div>
      </div>
      </div>
    </>
  );
}