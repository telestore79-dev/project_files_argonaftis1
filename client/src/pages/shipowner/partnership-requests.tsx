import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar
} from "lucide-react";

interface PartnershipRequest {
  id: number;
  agencyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  submittedDate: string;
  status: "pending" | "approved" | "rejected";
  requestedServices: string[];
  message: string;
}

const mockRequests: PartnershipRequest[] = [
  {
    id: 1,
    agencyName: "Cyclades Travel Agency",
    contactPerson: "Μαρία Παπαδοπούλου",
    email: "maria@cycladesTravel.gr",
    phone: "+30 6976646616",
    city: "Αθήνα",
    submittedDate: "2024-03-15",
    status: "pending",
    requestedServices: ["Κρατήσεις Εισιτηρίων", "Διαχείριση Επιβατών"],
    message: "Είμαστε ταξιδιωτικό γραφείο με 10ετή εμπειρία στα νησιά των Κυκλάδων και ενδιαφερόμαστε για συνεργασία."
  },
  {
    id: 2,
    agencyName: "Blue Sea Tours",
    contactPerson: "Νίκος Κωνσταντίνου",
    email: "nikos@bluesea.gr",
    phone: "+30 210 7654321",
    city: "Πειραιάς",
    submittedDate: "2024-03-18",
    status: "pending",
    requestedServices: ["Κρατήσεις Εισιτηρίων", "Ομαδικές Κρατήσεις"],
    message: "Διοργανώνουμε ομαδικά ταξίδια και θα θέλαμε να συνεργαστούμε για τα δρομολόγιά σας."
  }
];

export default function PartnershipRequests() {
  const [requests, setRequests] = useState(mockRequests);
  const { toast } = useToast();

  const handleApprove = (requestId: number) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, status: 'approved' as const } : req
    ));
    toast({
      title: "Αίτηση Εγκρίθηκε",
      description: "Η αίτηση συνεργασίας εγκρίθηκε επιτυχώς",
    });
  };

  const handleReject = (requestId: number) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId ? { ...req, status: 'rejected' as const } : req
    ));
    toast({
      title: "Αίτηση Απορρίφθηκε",
      description: "Η αίτηση συνεργασίας απορρίφθηκε",
      variant: "destructive"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      case 'pending': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const pendingRequests = requests.filter(req => req.status === 'pending');
  const processedRequests = requests.filter(req => req.status !== 'pending');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/partnership-requests"
        shipownerName="Πλοιοκτήτης"
        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="lg:ml-80 bg-white border-b transition-all duration-300">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              onClick={() => window.history.back()}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Επιστροφή
            </Button>
            <div className="flex items-center gap-3">
              <Users className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">Αιτήσεις Συνεργασίας</h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-80 container mx-auto px-4 py-8 transition-all duration-300">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Εκκρεμείς Αιτήσεις</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{pendingRequests.length}</div>
              <p className="text-xs text-muted-foreground">Προς επεξεργασία</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Εγκεκριμένες</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {requests.filter(r => r.status === 'approved').length}
              </div>
              <p className="text-xs text-muted-foreground">Επιτυχής συνεργασία</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Απορριφθείσες</CardTitle>
              <XCircle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {requests.filter(r => r.status === 'rejected').length}
              </div>
              <p className="text-xs text-muted-foreground">Μη επιτυχείς</p>
            </CardContent>
          </Card>
        </div>

        {/* Pending Requests */}
        {pendingRequests.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-500" />
                Εκκρεμείς Αιτήσεις
              </CardTitle>
              <CardDescription>
                Αιτήσεις που περιμένουν την απάντησή σας
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {pendingRequests.map((request) => (
                  <div key={request.id} className="border rounded-lg p-6 bg-white">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold">{request.agencyName}</h3>
                        <p className="text-gray-600">{request.contactPerson}</p>
                      </div>
                      <Badge className={getStatusColor(request.status)}>
                        {getStatusIcon(request.status)}
                        <span className="ml-1">Εκκρεμής</span>
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-4 w-4" />
                          {request.email}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          {request.phone}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          {request.city}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="h-4 w-4" />
                          Υποβλήθηκε: {new Date(request.submittedDate).toLocaleDateString('el-GR')}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Αιτούμενες Υπηρεσίες:</h4>
                        <div className="flex flex-wrap gap-2">
                          {request.requestedServices.map((service, index) => (
                            <Badge key={index} variant="outline">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <h4 className="font-medium mb-2">Μήνυμα:</h4>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                        {request.message}
                      </p>
                    </div>

                    <div className="flex gap-3">
                      <Button 
                        onClick={() => handleApprove(request.id)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Έγκριση
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={() => handleReject(request.id)}
                        className="text-red-600 border-red-600 hover:bg-red-50"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Απόρριψη
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Processed Requests */}
        {processedRequests.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Επεξεργασμένες Αιτήσεις</CardTitle>
              <CardDescription>
                Ιστορικό εγκεκριμένων και απορριφθεισών αιτήσεων
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {processedRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg bg-white">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 bg-blue-100 rounded-lg">
                        <Building2 className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{request.agencyName}</h3>
                        <p className="text-sm text-gray-600">{request.contactPerson}</p>
                        <p className="text-xs text-gray-500">
                          Υποβλήθηκε: {new Date(request.submittedDate).toLocaleDateString('el-GR')}
                        </p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(request.status)}>
                      {getStatusIcon(request.status)}
                      <span className="ml-1">
                        {request.status === 'approved' ? 'Εγκρίθηκε' : 'Απορρίφθηκε'}
                      </span>
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {requests.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Δεν υπάρχουν αιτήσεις</h3>
              <p className="text-gray-600">
                Δεν έχετε λάβει αιτήσεις συνεργασίας ακόμα.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}