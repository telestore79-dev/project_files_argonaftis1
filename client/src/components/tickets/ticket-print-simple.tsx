import { QRCodeSVG } from 'qrcode.react';
import { Button } from "@/components/ui/button";
import { PrinterIcon, DownloadIcon } from "lucide-react";
import { useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";

interface Passenger {
  ticketNumber?: string;
  fullName: string;
  documentId: string;
  phone: string;
  email: string;
  birthYear?: string;
  gender?: string;
  nationality?: string;
  ticketJourneyType?: string;
  ticketType?: string;
  birthDate?: string;
}

interface TicketPrintProps {
  booking: {
    bookingNumber: string;
    destination: string;
    date: Date;
    paymentStatus: "paid" | "reserved";
    departureTime?: string;
    totalPrice?: number;
    routeName?: string;
  };
  passenger: Passenger & {
    birthYear?: string;
    gender?: string;
    nationality?: string;
    ticketJourneyType?: string;
  };
  shipInfo?: {
    name?: string;
    phone?: string;
    email?: string;
    companyName?: string;
  };
}

export function TicketPrintSimple({ booking, passenger, shipInfo }: TicketPrintProps) {
  const ticketRef = useRef<HTMLDivElement>(null);

  // Φόρτωση στοιχείων πρακτορείου από sessionStorage
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  const shipId = agencyData?.shipId;

  // Φόρτωση δεδομένων από τη βάση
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
  
  // Αν δεν υπάρχει ticketType στον passenger, χρησιμοποιούμε το πρώτο ticket type για αυτό το δρομολόγιο
  const passengerTicketType = (passenger as any).ticketType;
  let ticketTypeData = allTicketTypes?.find((ticket: any) => ticket.id.toString() === passengerTicketType);
  
  // Αν δεν βρεθεί, χρησιμοποιούμε το ticket type που ανήκει στο δρομολόγιο
  if (!ticketTypeData && routeData) {
    ticketTypeData = allTicketTypes?.find((ticket: any) => ticket.routeId.toString() === routeData.id.toString());
  }

  console.log('TicketPrintSimple Debug:', {
    passengerTicketType,
    passengerObject: passenger,
    allTicketTypes,
    ticketTypeData,
    routeData,
    bookingDestination: booking.destination,
    finalTicketPrice: ticketTypeData?.price
  });

  // Χρησιμοποιώ τα στοιχεία από το session αν δεν υπάρχει shipInfo
  const companyName = shipInfo?.companyName || agencyData?.agencyName || "Travel Agency";
  const destinationName = routeData?.name || booking.destination;
  const routeDescription = routeData?.description || `Μονοήμερη εκδρομή`;
  const ticketPrice = ticketTypeData ? (ticketTypeData.price / 100).toFixed(2) : '39.00';
  
  console.log('TicketPrintSimple Final Price:', ticketPrice);

  const qrData = `BOOKING:${booking.bookingNumber}|PASSENGER:${passenger.fullName}|DATE:${new Date(booking.date).toLocaleDateString('el-GR')}|TIME:${booking.departureTime}|STATUS:${booking.paymentStatus}`;

  const handlePrint = async () => {
    if (!ticketRef.current) return;
    
    const canvas = await html2canvas(ticketRef.current);
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('p', 'mm', 'a5');
    const imgWidth = 148; // A5 width in mm
    const pageHeight = 210; // A5 height in mm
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
    
    // Άμεση εκτύπωση του PDF
    pdf.autoPrint();
    window.open(pdf.output('bloburl'), '_blank');
  };

  const handleExportPDF = async () => {
    if (!ticketRef.current) return;
    
    const canvas = await html2canvas(ticketRef.current);
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('p', 'mm', 'a5');
    const imgWidth = 148; // A5 width in mm
    const pageHeight = 210; // A5 height in mm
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
    
    pdf.save(`ticket-${booking.bookingNumber}-${passenger.fullName}.pdf`);
  };

  return (
    <div className="space-y-4">
      {/* Action buttons */}
      <div className="flex gap-3 print:hidden mb-6 bg-gray-50 p-4 rounded-lg border-2 border-blue-200">
        <Button 
          onClick={handlePrint}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <PrinterIcon className="h-4 w-4" />
          Εκτύπωση
        </Button>
        <Button 
          onClick={handleExportPDF}
          variant="outline"
          className="flex items-center gap-2"
        >
          <DownloadIcon className="h-4 w-4" />
          Εξαγωγή PDF
        </Button>
      </div>

      {/* A5 Full Width Ticket Design with Detachable Stub */}
      <div ref={ticketRef} className="bg-white border border-blue-500 rounded-lg overflow-hidden shadow-sm w-full flex transform scale-y-75 origin-top">
        
        {/* Κύριο Εισιτήριο - Αριστερά */}
        <div className="flex-1">
          {/* Main Header */}
        <div className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 p-2 text-white">
          <div className="grid grid-cols-2 gap-2 items-start">
            <div className="text-left">
              <h2 className="text-2xl font-extrabold tracking-wide">Εισιτήριο Ταξιδιού &</h2>
              <h3 className="text-2xl font-extrabold tracking-wide">Κάρτα Επιβίβασης</h3>
              <div className="mt-1">
                <p className="text-lg font-bold tracking-wide opacity-90">Travel Ticket & Boarding Pass</p>
              </div>
            </div>
            <div className="text-right flex flex-col h-full">
              <h1 className="text-2xl font-black tracking-wider text-white drop-shadow-lg mb-auto">
                {shipInfo?.name || "DIMITRIOS 1"}
              </h1>
              <div className="mt-auto">
                <div className="text-base text-gray-200 font-bold mb-1">
                  Εκδόθηκε από: {companyName}
                </div>
                <div className={`px-2 py-2 rounded-lg font-bold text-sm shadow-lg ${
                  booking.paymentStatus === 'paid' 
                    ? 'bg-green-500 text-white' 
                    : 'bg-orange-500 text-white'
                }`}>
                  <div className="text-center leading-tight">
                    <div>{booking.paymentStatus === 'paid' ? 'ΠΛΗΡΩΜΕΝΟ' : 'ΔΕΣΜΕΥΜΕΝΟ'}</div>
                    <div className="text-xs opacity-90 w-full">{booking.paymentStatus === 'paid' ? 'PAID' : 'RESERVED'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-2">
          {/* Πάνω σειρά - Επιβάτης με πλήρη πλάτος */}
          <div className="mb-2">
            <div className="bg-purple-50 rounded-lg p-2 border border-purple-200">
              <h3 className="text-base font-extrabold text-purple-800 mb-2 tracking-wide">ΕΠΙΒΑΤΗΣ / PASSENGER</h3>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <span className="text-gray-600 text-xs font-medium">Όνομα / Name:</span><br/>
                  <span className="font-bold text-sm text-gray-900">{passenger.fullName}</span>
                </div>
                <div>
                  <span className="text-gray-600 text-xs font-medium">Αρ. Ταυτότητας / ID:</span><br/>
                  <span className="font-bold text-sm text-blue-700">{passenger.documentId}</span>
                </div>
                <div>
                  <span className="text-gray-600 text-xs font-medium">Ημερομηνία Γέννησης / Birth Date:</span><br/>
                  <span className="font-bold text-xs text-gray-900">{passenger.birthDate ? new Date(passenger.birthDate).toLocaleDateString('el-GR') : "25/05/1970"}</span>
                </div>
                <div>
                  <span className="text-gray-600 text-xs font-medium">Ιθαγένεια / Nationality:</span><br/>
                  <span className="font-bold text-xs text-gray-900">
                    {passenger.nationality === 'GR' ? 'Ελληνική / Greek' : 
                     passenger.nationality === 'MK' ? 'Σκοπιανή / Macedonian' : 
                     passenger.nationality || 'Ελληνική / Greek'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Κάτω σειρά - Ταξίδι, Δρομολόγιο, QR */}
          <div className="grid grid-cols-5 gap-4">
            {/* Trip Details */}
            <div className="col-span-2">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 h-full">
                <h3 className="text-xl font-extrabold text-blue-800 mb-4 tracking-wide">ΤΑΞΙΔΙ / TRIP</h3>
                <div className="space-y-3">
                  <div>
                    <span className="text-gray-600 text-sm font-medium">Κράτηση / Booking:</span><br/>
                    <span className="font-bold text-base text-gray-900">{booking.bookingNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-600 text-sm font-medium">Εισιτήριο / Ticket:</span><br/>
                    <span className="font-bold text-blue-600 text-sm leading-relaxed break-all">
                      {passenger.ticketNumber || booking.bookingNumber}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 text-sm font-medium">Ημερομηνία / Date:</span><br/>
                    <span className="font-bold text-base text-gray-900">
                      {(() => {
                        // Αν είναι string ημερομηνία (YYYY-MM-DD), δημιουργούμε τοπική ημερομηνία
                        if (typeof booking.date === 'string' && booking.date.match(/^\d{4}-\d{2}-\d{2}$/)) {
                          const [year, month, day] = booking.date.split('-').map(Number);
                          const localDate = new Date(year, month - 1, day);
                          return localDate.toLocaleDateString('el-GR');
                        }
                        return new Date(booking.date).toLocaleDateString('el-GR');
                      })()}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-600 text-sm font-medium">Ώρα / Time:</span><br/>
                    <span className="font-bold text-base text-gray-900">{booking.departureTime}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Route Info */}
            <div className="col-span-2">
              <div className="bg-green-50 rounded-lg p-4 border border-green-200 h-full flex items-center justify-center">
                <div className="w-full">
                  <h3 className="text-xl font-extrabold text-green-800 mb-4 text-center tracking-wide">ΔΡΟΜΟΛΟΓΙΟ / ROUTE</h3>
                  <div className="text-center space-y-3">
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Δρομολόγιο / Route:</p>
                      <p className="font-bold text-lg text-green-800 tracking-wider">{destinationName}</p>
                    </div>
                    <div>
                      <p className="text-green-600 text-2xl">⬇</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Περιγραφή / Description:</p>
                      <p className="font-bold text-sm text-green-800 tracking-wider text-center leading-tight">{routeDescription}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* QR Code & Price */}
            <div className="col-span-1">
              <div className="h-full flex flex-col items-center justify-center space-y-4">
                <div className="bg-white p-3 rounded-lg border border-gray-300 shadow-lg">
                  <QRCodeSVG 
                    value={qrData} 
                    size={120}
                    bgColor="#FFFFFF"
                    fgColor="#000000"
                    level="H"
                    includeMargin={false}
                  />
                </div>
                <div className="text-center">
                  <p className="font-extrabold text-2xl text-green-700 tracking-wider">€{ticketPrice}</p>
                  <p className="text-sm text-gray-600 font-medium">ανά εισιτήριο</p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-2 pt-2 border-t border-gray-200">
            <div className="flex justify-between items-start text-xs">
              {/* Disclaimer και στοιχεία εταιρείας - αριστερά */}
              <div className="text-left flex-1">
                <p className="text-gray-700 mb-2 font-bold">
                  Το παρόν εισιτήριο είναι προσωπικό και αμεταβίβαστο. Παρακαλούμε να βρίσκεστε στο λιμάνι 30 λεπτά πριν την αναχώρηση.<br/>
                  Το παρόν δεν αποτελεί φορολογικό στοιχείο και πρέπει να συνοδεύεται με σχετικό φορολογικό παραστατικό.
                </p>
                <div className="mt-3">
                  <p className="font-bold text-blue-800">DIMITRIOS 1</p>
                  <p className="text-blue-600">{companyName} • Τηλ: {shipInfo?.phone || "22260-41222"} • {shipInfo?.email || "info@travel-agency.gr"}</p>
                </div>
              </div>
              
              {/* Περιοχή σφραγίδας/υπογραφής - δεξιά */}
              <div className="ml-4 border border-gray-300 p-3 min-w-[180px] min-h-[60px]">
                <p className="text-xs text-gray-500 mb-1 text-center">ΣΦΡΑΓΙΔΑ & ΥΠΟΓΡΑΦΗ ΠΡΑΚΤΟΡΙΟΥ</p>
                <div className="border-b border-gray-300 mb-1"></div>
                <div className="text-xs text-gray-400">Σφραγίδα:</div>
                <div className="mt-3 text-xs text-gray-400">Υπογραφή:</div>
              </div>
            </div>
          </div>
        </div>
        </div>
        
        {/* Αποκόψιμο Κομμάτι Ελεγκτή - Δεξιά */}
        <div className="w-48 border-l-2 border-dashed border-gray-400 bg-gray-50 flex flex-col">
          {/* Header κομματιού ελεγκτή */}
          <div className="bg-blue-600 text-white p-2 text-center">
            <p className="text-xs font-bold">ΚΟΜΜΑΤΙ ΕΛΕΓΚΤΗ</p>
            <p className="text-xs">CONTROLLER STUB</p>
          </div>
          
          {/* Περιεχόμενο κομματιού ελεγκτή */}
          <div className="p-3 flex-1 flex flex-col justify-between text-xs">
            <div className="space-y-3">
              <div>
                <p className="font-bold text-gray-700 mb-1">ΕΠΙΒΑΤΗΣ / PASSENGER</p>
                <p className="font-bold text-gray-800 text-sm">{passenger.fullName}</p>
              </div>
              
              <div>
                <p className="font-bold text-gray-700 mb-1">ΤΑΞΙΔΙ / TRIP</p>
                <p className="text-gray-800 text-sm">{booking.destination === "skiathos" ? "ΣΚΙΑΘΟΣ" : 
                  booking.destination === "skopelos" ? "ΣΚΟΠΕΛΟΣ" : 
                  booking.destination === "alonnisos" ? "ΑΛΟΝΝΗΣΟΣ" : "ΚΡΟΥΑΖΙΕΡΑ"}</p>
              </div>
              
              <div>
                <p className="font-bold text-gray-700 mb-1">ΑΡ. ΕΙΣΙΤΗΡΙΟΥ</p>
                <p className="font-bold text-blue-800 text-sm">{passenger.ticketNumber || "ARG-658754-521"}</p>
              </div>
              
              <div>
                <p className="font-bold text-gray-700 mb-1">ΗΜΕΡΟΜΗΝΙΑ</p>
                <p className="text-gray-800 text-sm">{format(booking.date, "dd/MM/yyyy")}</p>
              </div>
              
              <div>
                <p className="font-bold text-gray-700 mb-1">ΩΡΑ</p>
                <p className="text-gray-800 text-sm">{booking.departureTime || "09:00"}</p>
              </div>
              
              <div>
                <p className="font-bold text-gray-700 mb-1">ΤΙΜΗ</p>
                <p className="font-bold text-green-700 text-lg">€{ticketPrice}</p>
              </div>
            </div>
            
            {/* QR για τον ελεγκτή */}
            <div className="text-center mt-2">
              <div className="bg-white p-2 rounded border inline-block">
                <QRCodeSVG
                  value={`${passenger.ticketNumber || "ARG-658754-521"}`}
                  size={84}
                  bgColor="#FFFFFF"
                  fgColor="#000000"
                  level="H"
                  includeMargin={false}
                />
              </div>
              <p className="text-xs font-bold text-gray-700 mt-1">SCAN FOR VERIFICATION</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}