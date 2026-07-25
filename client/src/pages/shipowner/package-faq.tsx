import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import ShipownerNavigation from "@/components/shipowner-navigation";
import { 
  Bell, 
  ArrowLeft,
  Search,
  ChevronDown,
  ChevronUp,
  Package,
  Ship,
  Building2,
  Euro,
  Users,
  CreditCard,
  Phone,
  Mail
} from "lucide-react";

interface FAQItem {
  id: number;
  category: string;
  question: string;
  answer: string;
  popular: boolean;
}

const faqData: FAQItem[] = [
  {
    id: 1,
    category: "Πακέτα",
    question: "Ποια είναι η διαφορά μεταξύ των πακέτων Basic, Recommended και Premium;",
    answer: "Το Basic πακέτο (€500/μήνα) περιλαμβάνει 1 πλοίο, 3 πρακτορεία και βασικές λειτουργίες. Το Recommended (€900/μήνα) προσφέρει 1 πλοίο, 10 πρακτορεία και προηγμένες αναφορές. Το Premium (€1490/μήνα) παρέχει 3 πλοία, απεριόριστα πρακτορεία και πλήρη υποστήριξη.",
    popular: true
  },
  {
    id: 2,
    category: "Πακέτα",
    question: "Μπορώ να αλλάξω πακέτο οποιαδήποτε στιγμή;",
    answer: "Ναι, μπορείτε να αναβαθμίσετε ή να υποβαθμίσετε το πακέτο σας οποιαδήποτε στιγμή. Οι αλλαγές θα εφαρμοστούν στον επόμενο κύκλο χρέωσης.",
    popular: true
  },
  {
    id: 3,
    category: "Πληρωμές",
    question: "Ποιες μεθόδους πληρωμής δέχεστε;",
    answer: "Δεχόμαστε τραπεζικό έμβασμα (χωρίς χρέωση), Viva Payments με κάρτες (2.5% + €0.30), και σύντομα PayPal και κρυπτονομίσματα.",
    popular: true
  },
  {
    id: 4,
    category: "Πληρωμές",
    question: "Πότε χρεώνομαι για τη συνδρομή;",
    answer: "Η χρέωση γίνεται μηνιαίως την ίδια ημερομηνία που ενεργοποιήθηκε το πακέτο σας. Θα λαμβάνετε email ειδοποίηση 3 ημέρες πριν την ανανέωση.",
    popular: false
  },
  {
    id: 5,
    category: "Πλοία",
    question: "Πόσα πλοία μπορώ να προσθέσω σε κάθε πακέτο;",
    answer: "Basic: 1 πλοίο, Recommended: 1 πλοίο, Premium: 3 πλοία, Enterprise: Απεριόριστα. Μπορείτε να δημιουργήσετε προσαρμοσμένο πακέτο για περισσότερα πλοία.",
    popular: false
  },
  {
    id: 6,
    category: "Πρακτορεία",
    question: "Πώς μπορώ να προσθέσω νέα πρακτορεία;",
    answer: "Μπορείτε να προσθέσετε πρακτορεία μέσω του μενού 'Διαχείριση Πρακτορείων' ή να εγκρίνετε αιτήσεις από το 'Αιτήσεις Συνεργασίας'.",
    popular: false
  },
  {
    id: 7,
    category: "Υποστήριξη",
    question: "Τι περιλαμβάνει η τεχνική υποστήριξη;",
    answer: "Basic: Email υποστήριξη, Recommended: Email + τηλεφωνική υποστήριξη εργάσιμες ημέρες, Premium/Enterprise: 24/7 υποστήριξη με προτεραιότητα.",
    popular: true
  },
  {
    id: 8,
    category: "Δρομολόγια",
    question: "Μπορώ να δημιουργήσω προσαρμοσμένα δρομολόγια;",
    answer: "Ναι, μέσω της σελίδας 'Προηγμένα Δρομολόγια' μπορείτε να δημιουργήσετε δρομολόγια με προσαρμοσμένους προορισμούς, ώρες και τύπους εισιτηρίων.",
    popular: false
  },
  {
    id: 9,
    category: "Ασφάλεια",
    question: "Πόσο ασφαλή είναι τα δεδομένα μου;",
    answer: "Χρησιμοποιούμε κρυπτογράφηση SSL 256-bit, πιστοποίηση PCI DSS Level 1, και αυτόματα backups. Όλα τα δεδομένα αποθηκεύονται σε ασφαλείς servers στην ΕΕ.",
    popular: false
  },
  {
    id: 10,
    category: "Enterprise",
    question: "Τι περιλαμβάνει το Enterprise πακέτο;",
    answer: "Απεριόριστα πλοία, πρακτορεία και χρήστες, προσαρμοσμένες αναφορές, API πρόσβαση, αποκλειστικό account manager, και on-premise deployment επιλογές.",
    popular: false
  }
];

export default function PackageFAQ() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Όλες");
  const [expandedItems, setExpandedItems] = useState<number[]>([]);
  const { toast } = useToast();

  const categories = ["Όλες", ...Array.from(new Set(faqData.map(item => item.category)))];
  
  const filteredFAQs = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "Όλες" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const popularFAQs = faqData.filter(item => item.popular);

  const toggleExpanded = (itemId: number) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleContactSupport = () => {
    toast({
      title: "Επικοινωνία Υποστήριξης",
      description: "Θα ανακατευθυνθείτε στη σελίδα επικοινωνίας",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Shipowner Navigation */}
      <ShipownerNavigation 
        currentPath="/shipowner/package-faq"
        shipownerName="Πλοιοκτήτης"
        subscriptionPackage="recommended"
      />

      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Bell className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">FAQ Πακέτων</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Search and Filters */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Αναζητήστε στις συχνές ερωτήσεις..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedCategory === category ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Popular FAQs */}
          {searchTerm === "" && selectedCategory === "Όλες" && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  🔥 Δημοφιλείς Ερωτήσεις
                </CardTitle>
                <CardDescription>
                  Οι πιο συχνές ερωτήσεις από τους πλοιοκτήτες
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {popularFAQs.map((item) => (
                    <div
                      key={`popular-${item.id}`}
                      className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleExpanded(item.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="text-xs">
                              {item.category}
                            </Badge>
                          </div>
                          <h3 className="font-medium text-gray-900">{item.question}</h3>
                        </div>
                        {expandedItems.includes(item.id) ? (
                          <ChevronUp className="h-5 w-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      {expandedItems.includes(item.id) && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-gray-700">{item.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* All FAQs */}
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedCategory === "Όλες" ? "Όλες οι Ερωτήσεις" : `Ερωτήσεις για ${selectedCategory}`}
              </CardTitle>
              <CardDescription>
                {filteredFAQs.length} ερωτήσεις βρέθηκαν
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredFAQs.map((item) => (
                  <div
                    key={item.id}
                    className="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => toggleExpanded(item.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-xs">
                            {item.category}
                          </Badge>
                          {item.popular && (
                            <Badge className="text-xs bg-orange-100 text-orange-800">
                              Δημοφιλής
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-medium text-gray-900">{item.question}</h3>
                      </div>
                      {expandedItems.includes(item.id) ? (
                        <ChevronUp className="h-5 w-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-400" />
                      )}
                    </div>
                    {expandedItems.includes(item.id) && (
                      <div className="mt-4 pt-4 border-t">
                        <p className="text-gray-700">{item.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {filteredFAQs.length === 0 && (
                <div className="text-center py-12">
                  <Bell className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Δεν βρέθηκαν ερωτήσεις</h3>
                  <p className="text-gray-600 mb-4">
                    Δοκιμάστε να αλλάξετε τους όρους αναζήτησης ή την κατηγορία.
                  </p>
                  <Button onClick={handleContactSupport}>
                    Επικοινωνήστε με την Υποστήριξη
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Contact Support */}
          <Card className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="p-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-2">Δεν βρήκατε αυτό που ψάχνετε;</h3>
                <p className="text-gray-600 mb-6">
                  Η ομάδα υποστήριξής μας είναι εδώ για να σας βοηθήσει!
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-blue-500" />
                    <span>support@agencybooking.gr</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-blue-500" />
                    <span>+30 6976646616</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-blue-500" />
                    <span>24/7 Live Chat</span>
                  </div>
                </div>

                <Button onClick={handleContactSupport} className="bg-blue-600 hover:bg-blue-700">
                  Επικοινωνία με την Υποστήριξη
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}