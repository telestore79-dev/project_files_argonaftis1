import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { jsPDF } from "jspdf";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Printer, Download, ArrowLeft, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { DESTINATIONS } from "@/lib/constants";

interface Passenger {
  id: number;
  fullName: string;
  documentId: string;
  phone: string;
  email?: string;
  ticketType: "regular" | "reduced" | "free";
  birthYear?: string;
}

interface Booking {
  id: string;
  bookingNumber: string;
  destination: string;
  date: string;
  passengerCount: number;
  totalPrice: number;
  status: "confirmed" | "pending" | "cancelled";
  paymentStatus?: "paid" | "reserved";
  departureTime?: string;
  passengers?: Passenger[];
  createdAt?: string;
}

export default function BulkPrint() {
  const [selectedBookings, setSelectedBookings] = useState<Booking[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [destinationFilter, setDestinationFilter] = useState("all");
  const { toast } = useToast();
  const [_, navigate] = useLocation();

  // Δημιουργία δεδομένων για τον πίνακα - αρχική φόρτωση
  const { data, isLoading } = useQuery({
    queryKey: ['/api/bookings-dev'],
    queryFn: () => fetch('/api/bookings-dev').then(res => res.json()),
  });

  // Φιλτράρισμα των κρατήσεων
  const filteredBookings = data
    ? (data as Booking[]).filter(booking => {
        // Φιλτράρισμα με βάση τον αριθμό κράτησης
        const matchesSearch = searchTerm === "" || 
          booking.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase());
        
        // Φιλτράρισμα με βάση τον προορισμό
        const matchesDestination = destinationFilter === "all" || 
          booking.destination === destinationFilter;
        
        // Φιλτράρισμα με βάση την ημερομηνία
        const matchesDate = !dateFilter || 
          booking.date.split('T')[0] === dateFilter;
        
        return matchesSearch && matchesDestination && matchesDate;
      })
    : [];

  // Επιλογή/αποεπιλογή όλων των κρατήσεων
  const toggleSelectAll = () => {
    if (selectedBookings.length === filteredBookings.length) {
      setSelectedBookings([]);
    } else {
      setSelectedBookings([...filteredBookings]);
    }
  };

  // Επιλογή/αποεπιλογή μιας συγκεκριμένης κράτησης
  const toggleSelectBooking = (booking: Booking) => {
    if (selectedBookings.some(b => b.id === booking.id)) {
      setSelectedBookings(prev => prev.filter(b => b.id !== booking.id));
    } else {
      setSelectedBookings(prev => [...prev, booking]);
    }
  };

  // Μαζική εκτύπωση εισιτηρίων
  const handleBulkPrint = async () => {
    if (selectedBookings.length === 0) {
      toast({
        title: "Προσοχή",
        description: "Δεν έχετε επιλέξει καμία κράτηση για εκτύπωση.",
        variant: "destructive"
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      toast({
        title: "Προετοιμασία εκτύπωσης",
        description: `Προετοιμάζονται ${selectedBookings.length} εισιτήρια για εκτύπωση...`,
        variant: "default"
      });
      
      // Δημιουργία προσωρινού παραθύρου για εκτύπωση
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error("Δεν ήταν δυνατό το άνοιγμα του παραθύρου εκτύπωσης.");
      }
      
      // Δημιουργία HTML περιεχομένου για τα εισιτήρια
      let printContent = `
        <html>
          <head>
            <title>Μαζική εκτύπωση εισιτηρίων</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
              }
              .tickets-container {
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
              }
              .ticket {
                border: 1px solid #ddd;
                border-radius: 8px;
                margin-bottom: 20px;
                padding: 15px;
                page-break-after: always;
              }
              .ticket-header {
                display: flex;
                justify-content: space-between;
                border-bottom: 1px solid #eee;
                padding-bottom: 10px;
                margin-bottom: 10px;
              }
              .booking-number {
                font-weight: bold;
                color: #2563eb;
              }
              .ticket-content {
                display: flex;
              }
              .ticket-info {
                flex: 1;
              }
              .info-row {
                display: flex;
                margin-bottom: 5px;
              }
              .info-label {
                width: 150px;
                font-weight: 500;
                color: #666;
              }
              .info-value {
                flex: 1;
              }
              .ticket-footer {
                margin-top: 15px;
                padding-top: 10px;
                border-top: 1px solid #eee;
                font-size: 12px;
                color: #666;
                text-align: center;
              }
              .paid {
                background-color: #dcfce7;
                color: #166534;
                padding: 3px 8px;
                border-radius: 999px;
                font-size: 12px;
                font-weight: 500;
              }
              .reserved {
                background-color: #ffedd5;
                color: #9a3412;
                padding: 3px 8px;
                border-radius: 999px;
                font-size: 12px;
                font-weight: 500;
              }
              @media print {
                body {
                  -webkit-print-color-adjust: exact;
                  print-color-adjust: exact;
                }
              }
            </style>
          </head>
          <body>
            <div class="tickets-container">
      `;
      
      // Προσθήκη κάθε επιλεγμένου εισιτηρίου
      selectedBookings.forEach(booking => {
        const destinationName = DESTINATIONS.find(d => d.id === booking.destination)?.name || booking.destination;
        
        printContent += `
          <div class="ticket">
            <div class="ticket-header">
              <div>
                <h2>e-Argonaftis - Εισιτήριο</h2>
                <div class="booking-number">Αρ. Κράτησης: ${booking.bookingNumber}</div>
              </div>
              <div>
                <span class="${booking.paymentStatus === 'paid' ? 'paid' : 'reserved'}">
                  ${booking.paymentStatus === 'paid' ? 'ΠΛΗΡΩΜΕΝΟ' : 'ΔΕΣΜΕΥΜΕΝΟ'}
                </span>
              </div>
            </div>
            <div class="ticket-content">
              <div class="ticket-info">
                <div class="info-row">
                  <div class="info-label">Προορισμός:</div>
                  <div class="info-value">${destinationName}</div>
                </div>
                <div class="info-row">
                  <div class="info-label">Ημερομηνία:</div>
                  <div class="info-value">${new Date(booking.date).toLocaleDateString('el-GR')}</div>
                </div>
                <div class="info-row">
                  <div class="info-label">Ώρα Αναχώρησης:</div>
                  <div class="info-value">${booking.departureTime || "-- : --"}</div>
                </div>
                <div class="info-row">
                  <div class="info-label">Αριθμός Επιβατών:</div>
                  <div class="info-value">${booking.passengerCount || booking.passengers?.length || 0}</div>
                </div>
                <div class="info-row">
                  <div class="info-label">Συνολικό Κόστος:</div>
                  <div class="info-value">${booking.totalPrice}€</div>
                </div>
                
                ${booking.passengers ? `
                <h3>Επιβάτες</h3>
                ${booking.passengers.map((passenger, idx) => `
                  <div style="margin-bottom: 10px; padding: 10px; background-color: #f9fafb; border-radius: 4px;">
                    <div class="info-row">
                      <div class="info-label">Επιβάτης ${idx + 1}:</div>
                      <div class="info-value">${passenger.fullName}</div>
                    </div>
                    <div class="info-row">
                      <div class="info-label">Ταυτότητα:</div>
                      <div class="info-value">${passenger.documentId}</div>
                    </div>
                    <div class="info-row">
                      <div class="info-label">Τηλέφωνο:</div>
                      <div class="info-value">${passenger.phone}</div>
                    </div>
                    <div class="info-row">
                      <div class="info-label">Τύπος Εισιτηρίου:</div>
                      <div class="info-value">
                        ${passenger.ticketType === "regular" ? "Κανονικό" : 
                          passenger.ticketType === "reduced" ? "Μειωμένο" : "Δωρεάν"}
                      </div>
                    </div>
                  </div>
                `).join('')}
                ` : ''}
              </div>
            </div>
            <div class="ticket-footer">
              <p>e-Argonaftis - Θαλάσσιες Μεταφορές | Τηλ: 22260-41222 | Παρακαλούμε να βρίσκεστε στο λιμάνι τουλάχιστον 30 λεπτά πριν την αναχώρηση.</p>
            </div>
          </div>
        `;
      });
      
      printContent += `
            </div>
          </body>
        </html>
      `;
      
      printWindow.document.write(printContent);
      printWindow.document.close();
      
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        
        setTimeout(() => {
          printWindow.close();
          setIsProcessing(false);
          
          toast({
            title: "Επιτυχία",
            description: `Η μαζική εκτύπωση ${selectedBookings.length} εισιτηρίων ολοκληρώθηκε.`,
            variant: "default"
          });
        }, 1000);
      }, 1000);
      
    } catch (error) {
      console.error('Error preparing bulk print:', error);
      setIsProcessing(false);
      
      toast({
        title: "Σφάλμα",
        description: "Προέκυψε σφάλμα κατά την προετοιμασία της μαζικής εκτύπωσης.",
        variant: "destructive"
      });
    }
  };

  // Μαζική εξαγωγή σε PDF
  const handleBulkExportPDF = async () => {
    if (selectedBookings.length === 0) {
      toast({
        title: "Προσοχή",
        description: "Δεν έχετε επιλέξει καμία κράτηση για εξαγωγή σε PDF.",
        variant: "destructive"
      });
      return;
    }
    
    setIsProcessing(true);
    
    try {
      toast({
        title: "Προετοιμασία PDF",
        description: `Προετοιμάζονται ${selectedBookings.length} εισιτήρια για εξαγωγή σε PDF...`,
        variant: "default"
      });
      
      const pdf = new jsPDF();
      let currentPage = 1;
      
      for (let i = 0; i < selectedBookings.length; i++) {
        const booking = selectedBookings[i];
        const destinationName = DESTINATIONS.find(d => d.id === booking.destination)?.name || booking.destination;
        
        if (i > 0) {
          pdf.addPage();
          currentPage++;
        }
        
        // Προσθήκη τίτλου
        pdf.setFontSize(20);
        pdf.setTextColor(0, 0, 0);
        pdf.text("e-Argonaftis - Εισιτήριο", 105, 20, { align: "center" });
        
        // Προσθήκη αριθμού κράτησης
        pdf.setFontSize(12);
        pdf.setTextColor(37, 99, 235); // Μπλε χρώμα
        pdf.text(`Αρ. Κράτησης: ${booking.bookingNumber}`, 105, 30, { align: "center" });
        
        // Προσθήκη κατάστασης πληρωμής
        pdf.setFontSize(10);
        if (booking.paymentStatus === 'paid') {
          pdf.setTextColor(22, 101, 52); // Πράσινο χρώμα
          pdf.text("ΠΛΗΡΩΜΕΝΟ", 160, 30);
        } else {
          pdf.setTextColor(154, 52, 18); // Πορτοκαλί χρώμα
          pdf.text("ΔΕΣΜΕΥΜΕΝΟ", 160, 30);
        }
        
        // Προσθήκη πληροφοριών κράτησης
        pdf.setFontSize(12);
        pdf.setTextColor(0, 0, 0);
        pdf.text(`Προορισμός: ${destinationName}`, 20, 50);
        pdf.text(`Ημερομηνία: ${new Date(booking.date).toLocaleDateString('el-GR')}`, 20, 60);
        pdf.text(`Ώρα Αναχώρησης: ${booking.departureTime || "-- : --"}`, 20, 70);
        pdf.text(`Αριθμός Επιβατών: ${booking.passengerCount || booking.passengers?.length || 0}`, 20, 80);
        pdf.text(`Συνολικό Κόστος: ${booking.totalPrice}€`, 20, 90);
        
        // Προσθήκη πληροφοριών επιβατών
        if (booking.passengers && booking.passengers.length > 0) {
          pdf.setFontSize(14);
          pdf.text("Επιβάτες", 20, 110);
          
          pdf.setFontSize(11);
          let yPos = 125;
          
          booking.passengers.forEach((passenger, idx) => {
            pdf.text(`Επιβάτης ${idx + 1}: ${passenger.fullName}`, 20, yPos);
            pdf.text(`Ταυτότητα: ${passenger.documentId}`, 20, yPos + 10);
            pdf.text(`Τηλέφωνο: ${passenger.phone}`, 20, yPos + 20);
            
            let ticketType = "Κανονικό";
            if (passenger.ticketType === "reduced") ticketType = "Μειωμένο";
            if (passenger.ticketType === "free") ticketType = "Δωρεάν";
            
            pdf.text(`Τύπος Εισιτηρίου: ${ticketType}`, 20, yPos + 30);
            
            yPos += 45;
            
            // Αν υπάρχουν πολλοί επιβάτες και δεν χωράνε στη σελίδα, προσθέτουμε νέα σελίδα
            if (yPos > 260 && idx < booking.passengers.length - 1) {
              pdf.addPage();
              currentPage++;
              yPos = 20;
            }
          });
        }
        
        // Προσθήκη υποσέλιδου
        pdf.setFontSize(8);
        pdf.setTextColor(100, 100, 100);
        pdf.text("e-Argonaftis - Θαλάσσιες Μεταφορές | Τηλ: 22260-41222", 105, 280, { align: "center" });
        pdf.text("Παρακαλούμε να βρίσκεστε στο λιμάνι τουλάχιστον 30 λεπτά πριν την αναχώρηση.", 105, 285, { align: "center" });
        
        // Προσθήκη αρίθμησης σελίδας
        pdf.setFontSize(8);
        pdf.text(`Σελίδα ${currentPage} από ${selectedBookings.length}`, 105, 290, { align: "center" });
      }
      
      // Αποθήκευση του PDF
      pdf.save(`e-Argonaftis-Εισιτήρια-${new Date().toISOString().slice(0, 10)}.pdf`);
      
      setIsProcessing(false);
      toast({
        title: "Επιτυχία",
        description: `Η εξαγωγή ${selectedBookings.length} εισιτηρίων σε PDF ολοκληρώθηκε.`,
        variant: "default"
      });
      
    } catch (error) {
      console.error('Error preparing bulk PDF export:', error);
      setIsProcessing(false);
      
      toast({
        title: "Σφάλμα",
        description: "Προέκυψε σφάλμα κατά την εξαγωγή των εισιτηρίων σε PDF.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex justify-between items-center mb-4">
        <Button
          variant="ghost"
          className="flex items-center text-blue-700"
          onClick={() => navigate("/dashboard/booking-history")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Επιστροφή στο Ιστορικό
        </Button>
        <h1 className="text-2xl font-bold text-blue-800">Μαζική Εκτύπωση Εισιτηρίων</h1>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Αναζήτηση με αριθμό κράτησης..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div>
              <Select
                value={destinationFilter}
                onValueChange={setDestinationFilter}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Όλοι οι προορισμοί">
                    <div className="flex items-center">
                      <Filter className="h-4 w-4 mr-2" />
                      {destinationFilter === "all"
                        ? "Όλοι οι προορισμοί"
                        : DESTINATIONS.find(d => d.id === destinationFilter)?.name}
                    </div>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Όλοι οι προορισμοί</SelectItem>
                  {DESTINATIONS.map((dest) => (
                    <SelectItem key={dest.id} value={dest.id}>
                      {dest.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-between items-center mb-4">
            <div className="text-sm text-muted-foreground">
              {selectedBookings.length > 0 ? (
                <div className="text-blue-700 font-medium">
                  {selectedBookings.length} εισιτήρια επιλεγμένα
                </div>
              ) : (
                <div>Επιλέξτε εισιτήρια για μαζική εκτύπωση</div>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleBulkExportPDF}
                disabled={selectedBookings.length === 0 || isProcessing}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                {isProcessing ? "Επεξεργασία..." : "Εξαγωγή σε PDF"}
              </Button>

              <Button
                variant="default"
                onClick={handleBulkPrint}
                disabled={selectedBookings.length === 0 || isProcessing}
                className="flex items-center gap-2"
              >
                <Printer className="h-4 w-4" />
                {isProcessing ? "Επεξεργασία..." : "Μαζική εκτύπωση"}
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-10">Φόρτωση κρατήσεων...</div>
          ) : filteredBookings.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              Δεν βρέθηκαν κρατήσεις που να ταιριάζουν με τα κριτήρια αναζήτησης.
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={selectedBookings.length === filteredBookings.length && filteredBookings.length > 0}
                        onCheckedChange={toggleSelectAll}
                        aria-label="Επιλογή όλων"
                      />
                    </TableHead>
                    <TableHead className="w-[120px]">Αρ. Κράτησης</TableHead>
                    <TableHead>Προορισμός</TableHead>
                    <TableHead>Ημερομηνία</TableHead>
                    <TableHead>Επιβάτες</TableHead>
                    <TableHead>Κατάσταση</TableHead>
                    <TableHead className="text-right">Συνολικό Κόστος</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => (
                    <TableRow
                      key={booking.id}
                      className={selectedBookings.some(b => b.id === booking.id) ? "bg-blue-50" : ""}
                    >
                      <TableCell>
                        <Checkbox
                          checked={selectedBookings.some(b => b.id === booking.id)}
                          onCheckedChange={() => toggleSelectBooking(booking)}
                          aria-label={`Επιλογή κράτησης ${booking.bookingNumber}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{booking.bookingNumber}</TableCell>
                      <TableCell>
                        {DESTINATIONS.find(d => d.id === booking.destination)?.name || booking.destination}
                      </TableCell>
                      <TableCell>
                        {new Date(booking.date).toLocaleDateString('el-GR')}
                      </TableCell>
                      <TableCell>{booking.passengerCount || booking.passengers?.length || 0}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-semibold ${
                              booking.paymentStatus === "paid"
                                ? "bg-green-100 text-green-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {booking.paymentStatus === "paid" ? "ΠΛΗΡΩΜΕΝΟ" : "ΔΕΣΜΕΥΜΕΝΟ"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">{booking.totalPrice}€</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}