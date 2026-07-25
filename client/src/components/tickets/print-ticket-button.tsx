import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";
import { PrinterIcon } from "lucide-react";
import { DESTINATIONS } from "@/lib/constants";

interface PrintTicketButtonProps {
  booking: {
    id: string;
    bookingNumber: string;
    destination: string;
    date: string;
    paymentStatus?: "paid" | "reserved";
  };
  passengerName: string;
  documentId: string;
  phone: string;
  email?: string;
  ticketType: "regular" | "reduced" | "free";
}

export function PrintTicketButton({
  booking,
  passengerName,
  documentId,
  phone,
  email,
  ticketType
}: PrintTicketButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Φόρτωση στοιχείων πρακτορείου από sessionStorage
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  
  const destinationName = DESTINATIONS.find(d => d.id === booking.destination)?.name || booking.destination;
  
  // Δημιουργία κειμένου για το QR code
  const qrData = `ARGONAUT:${booking.bookingNumber}:${passengerName}:${booking.destination}:${booking.date}`;
  
  const handlePrint = () => {
    window.print();
  };
  
  return (
    <>
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => setIsDialogOpen(true)}
        className="flex items-center"
      >
        <PrinterIcon className="h-4 w-4 mr-2" />
        Εκτύπωση
      </Button>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Εκτύπωση Εισιτηρίου</DialogTitle>
          </DialogHeader>
          
          <div className="print-container p-6 border rounded-lg">
            <div className="text-center border-b pb-4 mb-6">
              <h1 className="text-2xl font-bold text-primary">e-Argonaftis</h1>
              <h2 className="text-xl">{agencyData?.agencyName || "Travel Agency"}</h2>
            </div>
            
            <div className="flex flex-col md:flex-row justify-between">
              <div className="md:w-2/3 space-y-4">
                <div>
                  <p><strong>Αριθμός Κράτησης:</strong> {booking.bookingNumber}</p>
                  <p><strong>Δρομολόγιο:</strong> Πευκί - {destinationName}</p>
                  <p><strong>Ημερομηνία:</strong> {new Date(booking.date).toLocaleDateString('el-GR')}</p>
                </div>
                
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-2">Στοιχεία Επιβάτη</h3>
                  <p><strong>Ονοματεπώνυμο:</strong> {passengerName}</p>
                  <p><strong>Αριθμός Εγγράφου:</strong> {documentId}</p>
                  <p><strong>Τηλέφωνο:</strong> {phone}</p>
                  {email && <p><strong>Email:</strong> {email}</p>}
                  <p><strong>Τύπος Εισιτηρίου:</strong> {
                    ticketType === "regular" ? "Κανονικό" : 
                    ticketType === "reduced" ? "Μειωμένο" : "Δωρεάν"
                  }</p>
                </div>
                
                <div className="mt-4">
                  <span className={`inline-block px-4 py-1 rounded-full font-semibold ${
                    booking.paymentStatus === "paid" 
                      ? "bg-green-100 text-green-800" 
                      : "bg-gray-100 text-gray-800"
                  }`}>
                    {booking.paymentStatus === "paid" ? "ΠΛΗΡΩΜΕΝΟ" : "ΔΕΣΜΕΥΜΕΝΟ"}
                  </span>
                </div>
              </div>
              
              <div className="md:w-1/3 flex flex-col items-center justify-center mt-6 md:mt-0">
                <QRCodeSVG value={qrData} size={150} />
                <p className="mt-2 text-sm">{booking.bookingNumber}</p>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t text-sm text-center text-gray-500">
              <p>Το παρόν εισιτήριο είναι προσωπικό και αμεταβίβαστο.</p>
              <p>Παρακαλούμε να βρίσκεστε στο λιμάνι 30 λεπτά πριν την αναχώρηση.</p>
              <p>{agencyData?.agencyName || "Travel Agency"} "{agencyData?.shipName || "DIMITRIOS 1"}" - Τηλ: {agencyData?.phone || "22260-41222"} - {agencyData?.email || "info@agency.gr"}</p>
            </div>
          </div>
          
          <div className="flex justify-end mt-4">
            <Button onClick={handlePrint}>
              <PrinterIcon className="h-4 w-4 mr-2" />
              Εκτύπωση
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}