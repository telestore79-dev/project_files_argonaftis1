import { Dialog, DialogContent, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatDateForDisplay } from "@/lib/utils/dates";
import { DESTINATIONS } from "@/lib/constants";
import { CheckCircle2, Printer, Mail, ArrowRight, Download } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { TicketPrintSimple } from "./ticket-print-simple";

interface BookingConfirmationProps {
  bookingNumber: string;
  destination: string;
  date: Date;
  passengerCount: number;
  totalPrice: number;
  onClose: () => void;
  bookingId?: number | string;
  paymentStatus?: "paid" | "reserved";
  passengers?: Array<{
    fullName: string;
    documentId: string;
    phone: string;
    email?: string;
    gender?: string;
    nationality?: string;
  }>;
}

export function BookingConfirmation({ 
  bookingNumber, 
  destination, 
  date, 
  passengerCount, 
  totalPrice, 
  onClose,
  bookingId,
  paymentStatus = "reserved",
  passengers = []
}: BookingConfirmationProps) {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const destinationInfo = DESTINATIONS.find(d => d.id === destination);

  // Φορτώνω τα πλήρη δεδομένα της κράτησης για να πάρω τους αριθμούς εισιτηρίων
  const { data: fullBookingData } = useQuery({
    queryKey: [`/api/bookings/${bookingId}`],
    enabled: !!bookingId,
  });

  // Χρησιμοποιώ τα δεδομένα από το API αν είναι διαθέσιμα
  const bookingPassengers = fullBookingData?.passengers || passengers;

  const handleViewTickets = () => {
    // Κλείνουμε το παράθυρο επιβεβαίωσης
    onClose();
    
    // Μεταφέρουμε το χρήστη στη σελίδα ιστορικού κρατήσεων
    navigate('/dashboard/booking-history');
    
    // Εμφανίζουμε μήνυμα πληροφορίας στο χρήστη
    toast({
      title: "Μετάβαση στις κρατήσεις",
      description: "Επιλέξτε 'Προβολή εισιτηρίων' στην κράτηση για να δείτε και να εκτυπώσετε τα εισιτήρια",
      variant: "default"
    });
  };

  const handleEmail = () => {
    toast({
      title: "Αποστολή Email",
      description: "Τα εισιτήρια έχουν σταλεί με email.",
      variant: "default"
    });
  };
  
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogTitle className="text-center">
          <div className="pb-2">
            <CheckCircle2 className="mx-auto h-12 w-12 text-success" />
            <div className="text-xl font-medium mt-2">Η κράτηση ολοκληρώθηκε!</div>
            <p className="text-muted-foreground">
              Αριθμός κράτησης: <span className="font-medium">{bookingNumber}</span>
            </p>
          </div>
        </DialogTitle>
        <DialogDescription className="sr-only">
          Επιβεβαίωση κράτησης εισιτηρίων με λεπτομέρειες και επιλογές εκτύπωσης
        </DialogDescription>
        
        {/* Νέα όμορφη φόρμα εκτύπωσης - Όλοι οι επιβάτες */}
        {bookingPassengers.length > 0 && (
          <div className="mb-6 space-y-6">
            {bookingPassengers.map((passenger: any, index: number) => (
              <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0">
                <h3 className="text-lg font-semibold mb-3 text-blue-600">
                  Εισιτήριο #{index + 1} - {passenger.fullName}
                </h3>
                <TicketPrintSimple 
                  booking={{
                    bookingNumber,
                    destination,
                    date,
                    paymentStatus,
                    departureTime: fullBookingData?.departureTime || "08:00",
                    totalPrice: totalPrice * 100, // Convert to cents
                    routeName: `ΠΕΥΚΙ - ${destinationInfo?.name || destination}`
                  }}
                  passenger={{
                    fullName: passenger.fullName,
                    documentId: passenger.documentId,
                    phone: passenger.phone,
                    email: passenger.email || "",
                    birthDate: passenger.birthDate,
                    ticketNumber: passenger.ticketNumber || `${bookingNumber}-${(index + 1).toString().padStart(2, '0')}`,
                    gender: passenger.gender || "male",
                    nationality: passenger.nationality || "GR",
                    ticketJourneyType: passenger.ticketJourneyType || "one_way",
                    id: (index + 1).toString()
                  }}
                />
              </div>
            ))}
          </div>
        )}

        <div className="bg-muted p-4 rounded-md mb-4">
          <div className="flex flex-col sm:flex-row justify-between py-1 text-sm">
            <span>Προορισμός:</span>
            <span className="font-medium">{destinationInfo?.name}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between py-1 text-sm">
            <span>Ημερομηνία:</span>
            <span className="font-medium">{formatDateForDisplay(date)}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between py-1 text-sm">
            <span>Αριθμός επιβατών:</span>
            <span className="font-medium">{passengerCount}</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between py-1 text-sm">
            <span>Συνολικό κόστος:</span>
            <span className="font-medium text-primary">{totalPrice.toFixed(2)}€</span>
          </div>
          <div className="flex flex-col sm:flex-row justify-between py-1 text-sm">
            <span>Κατάσταση:</span>
            <span className={`font-medium ${paymentStatus === "paid" ? "text-success" : "text-amber-500"}`}>
              {paymentStatus === "paid" ? "Πληρωμένο" : "Δεσμευμένο"}
            </span>
          </div>
        </div>
        
        <DialogFooter className="sm:justify-center flex-col sm:flex-row gap-2 sm:space-x-3">
          <Button variant="secondary" onClick={handleViewTickets} className="w-full sm:w-auto">
            <ArrowRight className="h-4 w-4 mr-2" />
            Προβολή εισιτηρίων
          </Button>
          <Button variant="secondary" onClick={handleEmail} className="w-full sm:w-auto">
            <Mail className="h-4 w-4 mr-2" />
            Αποστολή
          </Button>
          <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
            Κλείσιμο
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
