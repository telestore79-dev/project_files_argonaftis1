import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  HelpCircle, 
  ArrowLeft,
  Phone,
  Mail,
  MessageCircle,
  Clock,
  CheckCircle,
  AlertCircle,
  FileText,
  Video,
  Book,
  Download,
  ExternalLink,
  Send,
  Star,
  Users
} from "lucide-react";

interface SupportTicket {
  id: string;
  subject: string;
  status: "open" | "pending" | "resolved";
  priority: "low" | "medium" | "high";
  date: string;
  lastUpdate: string;
}

interface SupportResource {
  id: string;
  title: string;
  description: string;
  type: "guide" | "video" | "faq" | "download";
  category: string;
  icon: React.ComponentType<any>;
  url: string;
}

const mockTickets: SupportTicket[] = [
  {
    id: "TK-001",
    subject: "Πρόβλημα με συγχρονισμό κρατήσεων",
    status: "open",
    priority: "high",
    date: "20 Μαΐ 2024",
    lastUpdate: "Πριν 2 ώρες"
  },
  {
    id: "TK-002", 
    subject: "Αίτηση για επιπλέον πρακτορεία",
    status: "pending",
    priority: "medium",
    date: "18 Μαΐ 2024",
    lastUpdate: "Πριν 1 ημέρα"
  },
  {
    id: "TK-003",
    subject: "Ερώτηση για αναβάθμιση πακέτου",
    status: "resolved",
    priority: "low",
    date: "15 Μαΐ 2024",
    lastUpdate: "Πριν 3 ημέρες"
  }
];

const supportResources: SupportResource[] = [
  {
    id: "guide-1",
    title: "Οδηγός Γρήγορης Εκκίνησης",
    description: "Μάθετε τα βασικά της πλατφόρμας σε 10 λεπτά",
    type: "guide",
    category: "Βασικά",
    icon: Book,
    url: "#"
  },
  {
    id: "video-1",
    title: "Διαχείριση Δρομολογίων (Video)",
    description: "Δείτε πώς να δημιουργείτε και να επεξεργάζεστε δρομολόγια",
    type: "video",
    category: "Δρομολόγια",
    icon: Video,
    url: "#"
  },
  {
    id: "faq-1",
    title: "Συχνές Ερωτήσεις Πληρωμών",
    description: "Απαντήσεις σε κοινές ερωτήσεις για πληρωμές",
    type: "faq",
    category: "Πληρωμές",
    icon: HelpCircle,
    url: "#"
  },
  {
    id: "download-1",
    title: "Manual Χρήστη PDF",
    description: "Πλήρης οδηγός χρήσης της πλατφόρμας",
    type: "download",
    category: "Τεκμηρίωση",
    icon: Download,
    url: "#"
  }
];

export default function Support() {
  const [selectedCategory, setSelectedCategory] = useState("general");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("medium");
  const { toast } = useToast();

  const handleSubmitTicket = () => {
    if (!subject || !message) {
      toast({
        title: "Σφάλμα",
        description: "Παρακαλώ συμπληρώστε όλα τα πεδία",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Αίτημα Υποστήριξης",
      description: "Το αίτημά σας στάλθηκε επιτυχώς. Θα λάβετε απάντηση σύντομα.",
    });

    setSubject("");
    setMessage("");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-orange-100 text-orange-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'guide': return Book;
      case 'video': return Video;
      case 'faq': return HelpCircle;
      case 'download': return Download;
      default: return FileText;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/support"

        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <HelpCircle className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">Υποστήριξη & Βοήθεια</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          
          {/* Contact Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="bg-blue-100 text-blue-600 p-4 rounded-lg w-fit mx-auto mb-4">
                  <Phone className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-2">Τηλεφωνική Υποστήριξη</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Άμεση βοήθεια από την ομάδα μας
                </p>
                <p className="font-medium text-blue-600">+30 6976646616</p>
                <p className="text-xs text-gray-500 mt-2">
                  Δευτ-Παρ: 09:00-17:00<br />
                  Σάβ: 10:00-14:00
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="bg-green-100 text-green-600 p-4 rounded-lg w-fit mx-auto mb-4">
                  <Mail className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-2">Email Υποστήριξη</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Στείλτε μας email για λεπτομερή βοήθεια
                </p>
                <p className="font-medium text-green-600">support@agencybooking.gr</p>
                <p className="text-xs text-gray-500 mt-2">
                  Απάντηση εντός 2-4 ωρών<br />
                  (εργάσιμες ημέρες)
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="bg-purple-100 text-purple-600 p-4 rounded-lg w-fit mx-auto mb-4">
                  <MessageCircle className="h-8 w-8" />
                </div>
                <h3 className="font-semibold mb-2">Live Chat</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Άμεση συνομιλία με τεχνικό σύμβουλο
                </p>
                <Button className="bg-purple-600 hover:bg-purple-700">
                  Έναρξη Chat
                </Button>
                <p className="text-xs text-gray-500 mt-2">
                  Διαθέσιμο 24/7 για Premium
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* New Support Ticket */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Νέο Αίτημα Υποστήριξης</CardTitle>
                  <CardDescription>
                    Περιγράψτε το πρόβλημα ή την ερώτησή σας και θα σας βοηθήσουμε
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">Κατηγορία</Label>
                      <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="Επιλέξτε κατηγορία" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">Γενικά</SelectItem>
                          <SelectItem value="technical">Τεχνικά Προβλήματα</SelectItem>
                          <SelectItem value="billing">Πληρωμές & Χρεώσεις</SelectItem>
                          <SelectItem value="features">Νέες Λειτουργίες</SelectItem>
                          <SelectItem value="training">Εκπαίδευση</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="priority">Προτεραιότητα</Label>
                      <Select value={priority} onValueChange={setPriority}>
                        <SelectTrigger>
                          <SelectValue placeholder="Επιλέξτε προτεραιότητα" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Χαμηλή</SelectItem>
                          <SelectItem value="medium">Μέση</SelectItem>
                          <SelectItem value="high">Υψηλή</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="subject">Θέμα</Label>
                    <Input
                      id="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Συντομή περιγραφή του προβλήματος"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Περιγραφή</Label>
                    <Textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Περιγράψτε λεπτομερώς το πρόβλημα ή την ερώτησή σας..."
                      className="min-h-32"
                    />
                  </div>

                  <Button onClick={handleSubmitTicket} className="flex items-center gap-2">
                    <Send className="h-4 w-4" />
                    Αποστολή Αιτήματος
                  </Button>
                </CardContent>
              </Card>

              {/* Support Resources */}
              <Card>
                <CardHeader>
                  <CardTitle>Βοηθητικοί Πόροι</CardTitle>
                  <CardDescription>
                    Οδηγοί, βίντεο και τεκμηρίωση για να σας βοηθήσουν
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {supportResources.map((resource) => {
                      const Icon = getResourceIcon(resource.type);
                      return (
                        <div key={resource.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start gap-3">
                            <div className="bg-gray-100 p-2 rounded-lg">
                              <Icon className="h-5 w-5 text-gray-600" />
                            </div>
                            <div className="flex-1">
                              <h4 className="font-medium mb-1">{resource.title}</h4>
                              <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
                              <div className="flex items-center justify-between">
                                <Badge variant="outline" className="text-xs">
                                  {resource.category}
                                </Badge>
                                <Button variant="ghost" size="sm">
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  Άνοιγμα
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Existing Tickets */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Τα Αιτήματά Μου</CardTitle>
                  <CardDescription>
                    Παρακολουθήστε την πρόοδο των αιτημάτων σας
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {mockTickets.map((ticket) => (
                      <div key={ticket.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{ticket.subject}</h4>
                            <p className="text-xs text-gray-500">#{ticket.id}</p>
                          </div>
                          <Badge className={getStatusColor(ticket.status)}>
                            {ticket.status === 'open' ? 'Ανοιχτό' : 
                             ticket.status === 'pending' ? 'Εκκρεμεί' : 'Λύθηκε'}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>{ticket.date}</span>
                          <Badge className={getPriorityColor(ticket.priority)} variant="outline">
                            {ticket.priority === 'high' ? 'Υψηλή' :
                             ticket.priority === 'medium' ? 'Μέση' : 'Χαμηλή'}
                          </Badge>
                        </div>
                        
                        <p className="text-xs text-gray-400 mt-2">
                          Τελευταία ενημέρωση: {ticket.lastUpdate}
                        </p>
                      </div>
                    ))}
                  </div>

                  <Button variant="outline" className="w-full mt-4">
                    Προβολή Όλων
                  </Button>
                </CardContent>
              </Card>

              {/* Support Stats */}
              <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Αξιολόγηση Υποστήριξης
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center space-y-4">
                    <div className="flex justify-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className="h-6 w-6 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <div>
                      <p className="text-sm font-medium">Μέσος όρος: 4.8/5</p>
                      <p className="text-xs text-gray-600">Βάσει 247 αξιολογήσεων</p>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span>Μέσος χρόνος απάντησης:</span>
                        <span className="font-medium">2.1 ώρες</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Ποσοστό επίλυσης:</span>
                        <span className="font-medium">98.5%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Links */}
              <Card>
                <CardHeader>
                  <CardTitle>Γρήγοροι Σύνδεσμοι</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    <Book className="h-4 w-4 mr-2" />
                    Οδηγός Χρήστη
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    <Video className="h-4 w-4 mr-2" />
                    Video Tutorials
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    <HelpCircle className="h-4 w-4 mr-2" />
                    FAQ
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    <Users className="h-4 w-4 mr-2" />
                    Community Forum
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}