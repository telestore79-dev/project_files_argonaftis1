import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TicketPrintSimple } from "./ticket-print-simple";
import { BoardingPassNew } from "./boarding-pass-new";
import { Passenger } from "@shared/schema";
import { DESTINATIONS } from "@/lib/constants";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Printer, FileDown } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

interface TicketDetailsModalProps {
  bookingId: string;
  bookingNumber: string;
  destination: string;
  date: string;
  open: boolean;
  onClose: () => void;
  bookingData?: any; // Προαιρετικά δεδομένα κράτησης
}

export function TicketDetailsModal({
  bookingId,
  bookingNumber,
  destination,
  date,
  open,
  onClose,
}: TicketDetailsModalProps) {
  const [selectedTab, setSelectedTab] = useState<string>("tickets");
  const [birthYears, setBirthYears] = useState<Record<number, string>>({});

  // Φόρτωση στοιχείων πρακτορείου από sessionStorage
  const [agencyData, setAgencyData] = useState<any>(null);

  useEffect(() => {
    const sessionData = sessionStorage.getItem('agency_session');
    if (sessionData) {
      setAgencyData(JSON.parse(sessionData));
    }
  }, []);
  
  const printTicket = (data: { booking: any, passenger: any }) => {
    const ticketElement = document.getElementById(`ticket-${data.passenger.id}`);
    if (!ticketElement) return;
    
    const originalContents = document.body.innerHTML;
    const printContents = ticketElement.innerHTML;
    
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };
  
  const savePDF = async (data: { booking: any, passenger: any }) => {
    const ticketElement = document.getElementById(`ticket-${data.passenger.id}`);
    if (!ticketElement) return;
    
    try {
      const canvas = await html2canvas(ticketElement, {
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Υπολογισμός αναλογίας ώστε το εισιτήριο να είναι καλά προσαρμοσμένο στο PDF
      const ratio = canvas.width / canvas.height;
      const width = pdfWidth;
      const height = width / ratio;
      
      pdf.addImage(imgData, 'PNG', 0, 0, width, height);
      pdf.save(`ticket-${data.booking.bookingNumber}-${data.passenger.fullName}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  // Φέτουμε τα δεδομένα της κράτησης με τους επιβάτες
  const { data: bookingDetails, isLoading } = useQuery({
    queryKey: [`/api/bookings-dev/${bookingId}`],
    queryFn: async () => {
      try {
        const response = await fetch(`/api/bookings-dev/${bookingId}`, {
          method: 'GET',
          credentials: 'include'
        });
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return await response.json();
      } catch (error) {
        console.error("Error fetching booking details:", error);
        return null;
      }
    },
    enabled: open // Φέτουμε τα δεδομένα μόνο όταν το modal είναι ανοιχτό
  });

  // Φέρνουμε τα δρομολόγια για να βρούμε το σωστό όνομα
  const { data: routes } = useQuery({
    queryKey: ['/api/routes/by-shipowner/17'],
    enabled: open
  });

  // Βρίσκουμε το σωστό όνομα δρομολογίου από τα πραγματικά δεδομένα
  const routeInfo = routes?.find((route: any) => route.id === parseInt(destination));
  const destinationName = routeInfo?.name || bookingDetails?.routeName || "ΠΕΥΚΙ - ΑΛΛΟΝΙΣΟΣ";

  // Αρχικοποίηση των ετών γέννησης όταν φορτώνονται τα δεδομένα
  useEffect(() => {
    if (bookingDetails?.passengers) {
      const initialBirthYears: Record<number, string> = {};
      
      bookingDetails.passengers.forEach((passenger: any) => {
        if (passenger.birthYear) {
          initialBirthYears[passenger.id] = passenger.birthYear;
        }
      });
      
      if (Object.keys(initialBirthYears).length > 0) {
        setBirthYears(prev => ({...prev, ...initialBirthYears}));
      }
    }
  }, [bookingDetails]);
  
  // Χειρισμός αλλαγής στο έτος γέννησης επιβάτη
  const handleBirthYearChange = (passengerId: number, year: string) => {
    setBirthYears(prev => ({
      ...prev,
      [passengerId]: year
    }));
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Λεπτομέρειες Κράτησης #{bookingNumber}</DialogTitle>
          <DialogDescription>
            Προορισμός: {destinationName} | Ημερομηνία: {new Date(date).toLocaleDateString('el-GR')}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !bookingDetails ? (
          <div className="py-6 text-center text-muted-foreground">
            Δεν ήταν δυνατή η φόρτωση των λεπτομερειών της κράτησης.
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4">
              <div>
                <Badge 
                  variant={
                    bookingDetails.status === "confirmed" ? "success" : 
                    bookingDetails.status === "pending" ? "warning" : "destructive"
                  }
                >
                  {bookingDetails.status === "confirmed" ? "Επιβεβαιωμένη" : 
                   bookingDetails.status === "pending" ? "Σε αναμονή" : "Ακυρωμένη"}
                </Badge>
                <Badge 
                  variant={bookingDetails.paymentStatus === "paid" ? "success" : "outline"}
                  className="ml-2"
                >
                  {bookingDetails.paymentStatus === "paid" ? "Πληρωμένο" : "Δεσμευμένο"}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                Συνολικό κόστος: <span className="font-medium">{bookingDetails.totalPrice}€</span>
              </div>
            </div>
            
            <Tabs value={selectedTab} onValueChange={setSelectedTab}>
              <TabsList className="w-full mb-4">
                <TabsTrigger value="tickets" className="flex-1">Εισιτήρια</TabsTrigger>
                <TabsTrigger value="boarding-passes" className="flex-1">Κάρτες Επιβίβασης</TabsTrigger>
              </TabsList>
              
              <TabsContent value="tickets" className="pt-4">
                <h3 className="text-lg font-medium mb-4">Επιβάτες ({bookingDetails.passengers?.length || 0})</h3>
                
                {bookingDetails.passengers?.length > 0 ? (
                  <div className="space-y-6">
                    {bookingDetails.passengers.map((passenger: Passenger) => (
                      <div key={passenger.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-medium">{passenger.fullName}</h4>
                            <p className="text-sm text-muted-foreground">
                              Ταυτότητα: {passenger.documentId} | Τηλ: {passenger.phone} | 
                              {passenger.email && ` Email: ${passenger.email}`}
                            </p>
                          </div>
                          <Badge variant="outline">
                            {passenger.ticketType === "regular" ? "Κανονικό" : 
                             passenger.ticketType === "reduced" ? "Μειωμένο" : "Δωρεάν"}
                          </Badge>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-4">
                          <div className="w-full sm:w-1/3">
                            <label className="block text-sm font-medium mb-1">
                              Έτος Γέννησης <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              className="w-full px-3 py-2 border rounded-md"
                              placeholder="π.χ. 1980"
                              value={birthYears[passenger.id] || passenger.birthYear || ""}
                              onChange={(e) => {
                                setBirthYears(prev => ({
                                  ...prev,
                                  [passenger.id]: e.target.value
                                }))
                              }}
                            />
                            {!birthYears[passenger.id] && !passenger.birthYear && (
                              <p className="text-xs text-red-500 mt-1">
                                Απαιτείται για την εκτύπωση του εισιτηρίου
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div id={`ticket-${passenger.id}`} className="w-full">
                          <TicketPrintSimple 
                            booking={{
                              bookingNumber,
                              destination: bookingDetails?.destination || "22",
                              date: new Date(date),
                              paymentStatus: bookingDetails?.paymentStatus || "reserved",
                              departureTime: bookingDetails?.departureTime || "08:00",
                              totalPrice: bookingDetails?.totalPrice || bookingDetails?.ticketPrice || 3900,
                              routeName: destinationName
                            }}
                            passenger={{
                              ...passenger,
                              birthYear: birthYears[passenger.id] || passenger.birthYear || "1990",
                              gender: (passenger as any).gender || "male",
                              nationality: (passenger as any).nationality || "GR",
                              ticketJourneyType: (passenger as any).ticketJourneyType || "one_way",
                              ticketType: passenger.ticketType
                            }}
                            shipInfo={{
                              name: agencyData?.shipName || "DIMITRIOS 1",
                              companyName: agencyData?.agencyName || "TRAVEL AGENCY",
                              phone: agencyData?.phone || "",
                              email: agencyData?.email || ""
                            }}
                          />
                        </div>
                        
                        <div className="mt-4 flex gap-2">
                          <span
                            onClick={() => {
                              if (!birthYears[passenger.id] && !passenger.birthYear) return;
                              
                              const element = document.getElementById(`ticket-${passenger.id}`);
                              if (!element) return;
                              
                              const originalContents = document.body.innerHTML;
                              const printContents = element.innerHTML;
                              
                              // Δημιουργία προσωρινού παραθύρου για εκτύπωση
                              const printWindow = window.open('', '_blank');
                              if (!printWindow) return;
                              
                              printWindow.document.write(`
                                <html>
                                  <head>
                                    <title>Εκτύπωση εισιτηρίου</title>
                                    <style>
                                      body { font-family: Arial, sans-serif; }
                                      .ticket-container { max-width: 800px; margin: 0 auto; padding: 20px; }
                                    </style>
                                  </head>
                                  <body>
                                    <div class="ticket-container">${printContents}</div>
                                  </body>
                                </html>
                              `);
                              
                              printWindow.document.close();
                              printWindow.focus();
                              
                              // Εκτύπωση μετά από μικρή καθυστέρηση για να φορτωθούν οι εικόνες
                              setTimeout(() => {
                                printWindow.print();
                                printWindow.close();
                              }, 500);
                            }}
                            className={`inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-3 py-2 ${!birthYears[passenger.id] && !passenger.birthYear ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <Printer className="h-4 w-4 mr-1" /> Εκτύπωση
                          </span>
                          <span
                            onClick={async () => {
                              if (!birthYears[passenger.id] && !passenger.birthYear) return;
                              
                              const element = document.getElementById(`ticket-${passenger.id}`);
                              if (!element) return;
                              
                              try {
                                const canvas = await html2canvas(element, {
                                  scale: 2,
                                  logging: false,
                                  useCORS: true
                                });
                                
                                const imgData = canvas.toDataURL('image/png');
                                const pdf = new jsPDF('p', 'mm', 'a4');
                                const pdfWidth = pdf.internal.pageSize.getWidth();
                                
                                // Υπολογισμός αναλογίας για σωστή προσαρμογή στο PDF
                                const ratio = canvas.width / canvas.height;
                                const width = pdfWidth;
                                const height = width / ratio;
                                
                                pdf.addImage(imgData, 'PNG', 0, 0, width, height);
                                pdf.save(`ticket-${bookingNumber}-${passenger.fullName}.pdf`);
                              } catch (error) {
                                console.error('Error generating PDF:', error);
                              }
                            }}
                            className={`inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 py-2 ${!birthYears[passenger.id] && !passenger.birthYear ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                          >
                            <FileDown className="h-4 w-4 mr-1" /> Αποθήκευση PDF
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    Δεν βρέθηκαν επιβάτες για αυτή την κράτηση.
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="boarding-passes" className="pt-4">
                <h3 className="text-lg font-medium mb-4">Κάρτες Επιβίβασης</h3>
                
                {bookingDetails.passengers?.length > 0 ? (
                  <div className="space-y-6">
                    {bookingDetails.passengers.map((passenger: Passenger) => (
                      <div key={passenger.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-medium">{passenger.fullName}</h4>
                            <p className="text-sm text-muted-foreground">
                              Ταυτότητα: {passenger.documentId} | Τηλ: {passenger.phone}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4 mb-4">
                          <div className="w-full sm:w-1/3">
                            <label className="block text-sm font-medium mb-1">
                              Έτος Γέννησης <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              className="w-full px-3 py-2 border rounded-md"
                              placeholder="π.χ. 1980"
                              value={birthYears[passenger.id] || ""}
                              onChange={(e) => handleBirthYearChange(passenger.id, e.target.value)}
                              required
                            />
                            {!birthYears[passenger.id] && (
                              <p className="text-xs text-red-500 mt-1">
                                Απαιτείται για την εκτύπωση του εισιτηρίου
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <BoardingPassNew 
                          booking={{
                            bookingNumber,
                            destination,
                            date: new Date(date),
                            departureTime: bookingDetails.departureTime || "08:00",
                            paymentStatus: bookingDetails.paymentStatus || "reserved"
                          }}
                          passenger={{
                            ...passenger,
                            birthYear: birthYears[passenger.id] || passenger.birthYear || ""
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    Δεν βρέθηκαν επιβάτες για αυτή την κράτηση.
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}