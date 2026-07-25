import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { el } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { 
  Ship, 
  Printer, 
  Download, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  CreditCard,
  Anchor 
} from "lucide-react";
import type { Passenger } from "@shared/schema";

interface CombinedTicketBoardingPassProps {
  booking: {
    bookingNumber: string;
    destination: string;
    date: Date;
    paymentStatus: "paid" | "reserved";
    departureTime?: string;
  };
  passenger: Passenger & {
    birthYear?: string;
  };
}

export function CombinedTicketBoardingPass({ booking, passenger }: CombinedTicketBoardingPassProps) {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const { toast } = useToast();

  // Φόρτωση δεδομένων από τη βάση
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  const shipId = agencyData?.shipId;

  const { data: allRoutes } = useQuery({
    queryKey: [`/api/routes/by-ship/${shipId}`],
    enabled: !!shipId,
    queryFn: async () => {
      const response = await fetch(`/api/routes/by-ship/${shipId}`);
      if (!response.ok) throw new Error('Failed to fetch routes');
      return response.json();
    }
  });

  const { data: allTicketTypes } = useQuery({
    queryKey: [`/api/ticket-types/by-ship/${shipId}`],
    enabled: !!shipId,
    queryFn: async () => {
      const response = await fetch(`/api/ticket-types/by-ship/${shipId}`);
      if (!response.ok) throw new Error('Failed to fetch ticket types');
      return response.json();
    }
  });

  // Βρίσκουμε τα σωστά δεδομένα από τις λίστες
  const routeData = allRoutes?.find((route: any) => route.id.toString() === booking.destination);
  const ticketTypeData = allTicketTypes?.find((ticket: any) => ticket.id.toString() === passenger.ticketType);

  const destinationName = routeData?.name || booking.destination;
  const routeDescription = routeData?.description || `Μονοήμερη εκδρομή Πευκί - ${booking.destination} με επιστροφή`;
  const ticketPrice = ticketTypeData ? (ticketTypeData.price / 100).toFixed(2) : '39.00';
  
  const arrivalTime = booking.departureTime 
    ? `${parseInt(booking.departureTime.split(':')[0]) - 1}:${booking.departureTime.split(':')[1]}`
    : "08:30";

  const qrData = JSON.stringify({
    bookingNumber: booking.bookingNumber,
    passenger: passenger.fullName,
    destination: booking.destination,
    date: format(booking.date, 'yyyy-MM-dd'),
    paymentStatus: booking.paymentStatus
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;
      
      const element = document.getElementById('combined-ticket-boarding-pass');
      if (!element) return;

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`Εισιτήριο-${booking.bookingNumber}-${passenger.fullName}.pdf`);
      
      toast({
        title: "Επιτυχία",
        description: "Το PDF δημιουργήθηκε και κατέβηκε επιτυχώς.",
      });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast({
        variant: "destructive",
        title: "Σφάλμα",
        description: "Προέκυψε σφάλμα κατά τη δημιουργία του PDF.",
      });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 print:hidden">
        <Button onClick={handlePrint} className="flex items-center gap-2">
          <Printer className="w-4 h-4" />
          Εκτύπωση
        </Button>
        <Button 
          onClick={handleDownloadPDF} 
          variant="outline" 
          disabled={isGeneratingPDF}
          className="flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          {isGeneratingPDF ? "Δημιουργία PDF..." : "Κατέβασμα PDF"}
        </Button>
      </div>

      {/* Combined Ticket and Boarding Pass */}
      <div 
        id="combined-ticket-boarding-pass"
        className="bg-white p-0 print:p-0 print:shadow-none"
        style={{ 
          minHeight: '297mm',
          width: '210mm',
          margin: '0 auto',
          fontSize: '12px',
          lineHeight: '1.3'
        }}
      >
        {/* Ticket - Top Half */}
        <div 
          className="relative border-2 border-dashed border-gray-300 p-6"
          style={{ 
            height: '148.5mm',
            background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
            borderBottom: '2px dashed #cbd5e1'
          }}
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Ship className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-blue-800">e-Argonaftis</h1>
                <p className="text-sm text-blue-600">Εισιτήριο Επιβάτη</p>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-white px-3 py-1 rounded-full border">
                <span className="text-xs font-medium text-gray-600">Αρ. Κράτησης</span>
                <p className="font-bold text-sm">{booking.bookingNumber}</p>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-2 gap-6 mb-6">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Route Info */}
              <div className="bg-white p-4 rounded-lg border">
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-blue-600" />
                  Δρομολόγιο
                </h3>
                <p className="text-sm text-gray-600 mb-1">
                  Από: {routeData?.routeStops ? JSON.parse(routeData.routeStops)[0] : 'Πευκί, Εύβοια'}
                </p>
                <p className="text-sm text-gray-600 mb-2">
                  Προς: {routeData?.routeStops ? JSON.parse(routeData.routeStops)[1] : destinationName}
                </p>
                <p className="text-xs text-gray-500 italic">{routeDescription}</p>
              </div>

              {/* Date & Time */}
              <div className="bg-white p-4 rounded-lg border">
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                  Ημερομηνία & Ώρα
                </h3>
                <p className="text-sm text-gray-600 mb-1">
                  {format(booking.date, 'EEEE, d MMMM yyyy', { locale: el })}
                </p>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Αναχώρηση: {booking.departureTime || "09:00"}</span>
                  <span className="text-gray-600">Άφιξη: {arrivalTime}</span>
                </div>
              </div>

              {/* Passenger Info */}
              <div className="bg-white p-4 rounded-lg border">
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <User className="w-4 h-4 mr-2 text-blue-600" />
                  Στοιχεία Επιβάτη
                </h3>
                <p className="text-sm font-medium text-gray-800">{passenger.fullName}</p>
                <p className="text-xs text-gray-600">Ταυτότητα: {passenger.documentId}</p>
                <p className="text-xs text-gray-600">Τηλέφωνο: {passenger.phone}</p>
              </div>
            </div>

            {/* Right Column */}
            <div className="flex flex-col justify-between">
              {/* QR Code */}
              <div className="bg-white p-4 rounded-lg border text-center">
                <h3 className="font-semibold text-gray-800 mb-3">QR Code Επαλήθευσης</h3>
                <div className="flex justify-center mb-3">
                  <QRCodeSVG 
                    value={qrData} 
                    size={80}
                    level="M"
                    includeMargin={true}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Σαρώστε για επαλήθευση
                </p>
              </div>

              {/* Payment Status */}
              <div className="bg-white p-4 rounded-lg border">
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center">
                  <CreditCard className="w-4 h-4 mr-2 text-blue-600" />
                  Κατάσταση Πληρωμής
                </h3>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                  booking.paymentStatus === 'paid' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {booking.paymentStatus === 'paid' ? '✓ Εξοφλημένο' : '⏳ Κράτηση'}
                </div>
              </div>

              {/* Important Notes */}
              <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                <h4 className="font-medium text-amber-800 text-xs mb-2">Σημαντικές Οδηγίες:</h4>
                <ul className="text-xs text-amber-700 space-y-1">
                  <li>• Παρουσιαστείτε 30' πριν την αναχώρηση</li>
                  <li>• Απαραίτητη η ταυτότητα για επιβίβαση</li>
                  <li>• Το εισιτήριο ισχύει μόνο για την ημερομηνία έκδοσης</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t pt-3">
            <div className="flex justify-between items-center text-xs text-gray-500">
              <p>© 2024 E-Argonaftis - Σύστημα κρατήσεων εισιτηρίων</p>
              <p>Εκδόθηκε: {format(new Date(), 'dd/MM/yyyy HH:mm')}</p>
            </div>
          </div>
        </div>

        {/* Boarding Pass - Bottom Half */}
        <div 
          className="relative border-2 border-dashed border-gray-300 p-6"
          style={{ 
            height: '148.5mm',
            background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
            color: 'white'
          }}
        >
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-lg">
                <Anchor className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">ΚΆΡΤΑ ΕΠΙΒΊΒΑΣΗΣ</h1>
                <p className="text-sm text-blue-100">Boarding Pass</p>
              </div>
            </div>
            <div className="text-right">
              <div className="bg-white/20 backdrop-blur px-3 py-1 rounded-full border border-white/30">
                <span className="text-xs font-medium text-blue-100">Booking No.</span>
                <p className="font-bold text-sm text-white">{booking.bookingNumber}</p>
              </div>
            </div>
          </div>

          {/* Boarding Pass Content */}
          <div className="grid grid-cols-3 gap-6 mb-6">
            {/* Passenger & Seat */}
            <div className="bg-white/10 backdrop-blur p-4 rounded-lg border border-white/20">
              <h3 className="font-semibold text-white mb-2">ΕΠΙΒΑΤΗΣ / PASSENGER</h3>
              <p className="text-lg font-bold text-white mb-1">{passenger.fullName}</p>
              <p className="text-sm text-blue-100">ID: {passenger.documentId}</p>
              <div className="mt-3 pt-3 border-t border-white/20">
                <p className="text-xs text-blue-100">ΘΕΣΗ / SEAT</p>
                <p className="text-lg font-bold text-white">--</p>
              </div>
            </div>

            {/* Route & Time */}
            <div className="bg-white/10 backdrop-blur p-4 rounded-lg border border-white/20">
              <h3 className="font-semibold text-white mb-2">ΔΡΟΜΟΛΟΓΙΟ / ROUTE</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-blue-100">ΑΠΟ / FROM</p>
                  <p className="font-semibold text-white">
                    {routeData?.routeStops ? JSON.parse(routeData.routeStops)[0] : 'Πευκί, Εύβοια'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-100">ΠΡΟΣ / TO</p>
                  <p className="font-semibold text-white">
                    {routeData?.routeStops ? JSON.parse(routeData.routeStops)[1] : destinationName}
                  </p>
                </div>
                <div className="pt-2 border-t border-white/20">
                  <p className="text-xs text-blue-100">ΑΝΑΧΩΡΗΣΗ / DEPARTURE</p>
                  <p className="font-semibold text-white">{booking.departureTime || "09:00"}</p>
                </div>
              </div>
            </div>

            {/* Date & Gate */}
            <div className="bg-white/10 backdrop-blur p-4 rounded-lg border border-white/20">
              <h3 className="font-semibold text-white mb-2">ΗΜΕΡΟΜΗΝΙΑ / DATE</h3>
              <p className="font-bold text-white text-lg mb-1">
                {format(booking.date, 'dd MMM', { locale: el }).toUpperCase()}
              </p>
              <p className="text-sm text-blue-100">
                {format(booking.date, 'yyyy')}
              </p>
              <div className="mt-3 pt-3 border-t border-white/20">
                <p className="text-xs text-blue-100">ΠΥΛΗ / GATE</p>
                <p className="text-lg font-bold text-white">A1</p>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-2 gap-6">
            {/* Instructions */}
            <div className="bg-white/10 backdrop-blur p-4 rounded-lg border border-white/20">
              <h4 className="font-semibold text-white mb-2">ΟΔΗΓΙΕΣ ΕΠΙΒΙΒΑΣΗΣ</h4>
              <ul className="text-sm text-blue-100 space-y-1">
                <li>• Παρουσίαση 30 λεπτά πριν την αναχώρηση</li>
                <li>• Απαραίτητη η ταυτότητα</li>
                <li>• Αποσκευές περιορισμένου βάρους</li>
                <li>• Απαγορεύεται το κάπνισμα</li>
              </ul>
            </div>

            {/* QR Code for Boarding */}
            <div className="bg-white/10 backdrop-blur p-4 rounded-lg border border-white/20 text-center">
              <h4 className="font-semibold text-white mb-3">BOARDING QR</h4>
              <div className="flex justify-center mb-2">
                <div className="bg-white p-2 rounded">
                  <QRCodeSVG 
                    value={qrData} 
                    size={60}
                    level="M"
                    includeMargin={true}
                  />
                </div>
              </div>
              <p className="text-xs text-blue-100">
                Σάρωση για επιβίβαση
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-white/20 pt-3 mt-4">
            <div className="flex justify-between items-center text-xs text-blue-100">
              <p>e-Argonaftis © 2024 - Καλό ταξίδι!</p>
              <p>#{booking.bookingNumber}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}