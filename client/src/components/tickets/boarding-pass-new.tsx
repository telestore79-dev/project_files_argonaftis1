import { useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Passenger } from "@shared/schema";
import { 
  Download, Printer, Ship, Calendar, Clock, Anchor, 
  User, FileText, Phone, Heart, CheckCircle2, XCircle 
} from "lucide-react";
import { DESTINATIONS } from "@/lib/constants";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useToast } from "@/hooks/use-toast";

interface BoardingPassProps {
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

export function BoardingPassNew({ booking, passenger }: BoardingPassProps) {
  const passRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isPrinting, setIsPrinting] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);

  // Φόρτωση στοιχείων πρακτορείου από sessionStorage
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  
  // Εύρεση του ονόματος προορισμού από το ID
  const destinationInfo = DESTINATIONS.find(d => d.id === booking.destination);
  const destinationName = destinationInfo?.name || booking.destination;
  
  // Δημιουργία δεδομένων για το QR Code
  const qrData = JSON.stringify({
    bookingNumber: booking.bookingNumber,
    passenger: passenger.fullName,
    documentId: passenger.documentId,
    destination: booking.destination,
    date: booking.date instanceof Date ? booking.date.toISOString() : booking.date
  });
  
  // Υπολογισμός ώρας προσέλευσης (30 λεπτά πριν την αναχώρηση)
  const getArrivalTime = () => {
    if (!booking.departureTime) return "-- : --";
    
    try {
      const [hours, minutes] = booking.departureTime.split(':');
      const time = new Date();
      time.setHours(Number(hours));
      time.setMinutes(Number(minutes) - 30);
      return time.toLocaleTimeString('el-GR', { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      return "-- : --";
    }
  };

  // Δημιουργία PDF της κάρτας επιβίβασης
  const handleExportPDF = async () => {
    if (!passRef.current) return;
    
    try {
      setIsPdfGenerating(true);
      toast({
        title: "Δημιουργία PDF",
        description: "Παρακαλώ περιμένετε...",
        variant: "default"
      });
      
      // Δημιουργία του canvas από το HTML
      const canvas = await html2canvas(passRef.current, {
        scale: 3, // Υψηλότερη ποιότητα
        useCORS: true,
        backgroundColor: "#ffffff",
        allowTaint: true,
        onclone: (document, element) => {
          // Βεβαιωνόμαστε ότι τα SVG αποδίδονται σωστά
          const svgElements = element.querySelectorAll('svg');
          svgElements.forEach(svg => {
            svg.style.display = 'inline-block';
          });
        }
      });
      
      // Δημιουργία PDF
      const imgWidth = 210; // A4 πλάτος σε mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      // Προσθήκη της εικόνας στο PDF
      const imgData = canvas.toDataURL('image/png');
      
      // Κεντράρισμα στη σελίδα
      const pageHeight = 297; // A4 ύψος
      const yPosition = (pageHeight - imgHeight) / 2;
      pdf.addImage(imgData, 'PNG', 0, yPosition > 0 ? yPosition : 0, imgWidth, imgHeight);
      
      // Αποθήκευση του PDF
      pdf.save(`Boarding_Pass_${booking.bookingNumber}_${passenger.fullName.replace(/\s+/g, '_')}.pdf`);
      
      toast({
        title: "Επιτυχία",
        description: "Η κάρτα επιβίβασης αποθηκεύτηκε ως PDF με επιτυχία!",
        variant: "default"
      });
    } catch (error) {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η δημιουργία του PDF. Παρακαλώ δοκιμάστε ξανά.",
        variant: "destructive"
      });
      console.error("Error creating PDF:", error);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  // Εκτύπωση της κάρτας επιβίβασης
  const handlePrint = () => {
    if (!passRef.current) return;
    
    try {
      setIsPrinting(true);
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        toast({
          title: "Σφάλμα",
          description: "Δεν ήταν δυνατό το άνοιγμα του παραθύρου εκτύπωσης.",
          variant: "destructive"
        });
        return;
      }

      // Αντιγράφουμε το περιεχόμενο σε μια προσωρινή δομή 
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = passRef.current.innerHTML;
      
      // Δημιουργία του στυλ εκτύπωσης
      printWindow.document.write(`
        <html>
          <head>
            <title>Κάρτα Επιβίβασης ${booking.bookingNumber}</title>
            <style>
              @page {
                size: A4;
                margin: 10mm;
              }
              
              html, body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                background-color: white;
                color: black;
                width: 190mm;
                height: 277mm;
              }
              
              .boarding-pass-container {
                width: 100%;
                max-width: 800px;
                margin: 20px auto;
                padding: 20px;
                box-sizing: border-box;
                background-color: white;
                page-break-inside: avoid !important;
                display: block;
              }
              
              .bg-blue-800 {
                background-color: #1e40af !important;
                color: white !important;
                padding: 15px;
                text-align: center;
                margin-bottom: 15px;
              }
              
              .bg-blue-600, .bg-blue-700 {
                background-color: #2563eb !important;
                color: white !important;
              }
              
              .text-white {
                color: white !important;
              }
              
              .flex {
                display: flex;
              }
              
              .rounded-lg {
                border-radius: 8px;
              }
              
              .border-dashed {
                border-style: dashed;
              }
              
              .border-r {
                border-right-width: 1px;
              }
              
              .border-blue-300 {
                border-color: #93c5fd;
              }
              
              .flex-1 {
                flex: 1;
              }
              
              .w-44 {
                width: 176px;
              }
              
              .p-6 {
                padding: 24px;
              }
              
              .px-6 {
                padding-left: 24px;
                padding-right: 24px;
              }
              
              .py-4 {
                padding-top: 16px;
                padding-bottom: 16px;
              }
              
              h1, h2, h3, h4, p {
                margin: 0;
                padding: 0;
              }
              
              svg {
                display: inline-block !important;
              }
              
              @media print {
                .boarding-pass-container {
                  page-break-inside: avoid !important;
                  page-break-after: always !important;
                  box-shadow: none;
                  margin: 0 auto;
                  max-height: 277mm;
                  overflow: hidden;
                  border: none;
                }
                
                body {
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                
                svg {
                  max-width: 16px !important;
                  max-height: 16px !important;
                  width: 16px !important;
                  height: 16px !important;
                }
                
                h1 {
                  font-size: 20px !important;
                }
                
                h2 {
                  font-size: 16px !important;
                }
                
                h3 {
                  font-size: 14px !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="print-page">
              <div class="boarding-pass-container">
                ${tempDiv.innerHTML}
              </div>
            </div>
          </body>
        </html>
      `);
      
      printWindow.document.close();
      printWindow.focus();
      
      // Χρήση setTimeout για να διασφαλίσουμε ότι το περιεχόμενο έχει φορτωθεί πλήρως
      setTimeout(() => {
        try {
          printWindow.print();
          setTimeout(() => printWindow.close(), 1000);
        } catch (error) {
          console.error("Σφάλμα κατά την εκτύπωση:", error);
          printWindow.close();
        } finally {
          setIsPrinting(false);
        }
      }, 300);
    } catch (error) {
      setIsPrinting(false);
      toast({
        title: "Σφάλμα",
        description: "Προέκυψε σφάλμα κατά την προετοιμασία της εκτύπωσης.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="print:p-0">
      <div className="mb-4 flex flex-wrap gap-2 justify-end">
        <Button 
          onClick={handleExportPDF} 
          variant="outline" 
          className="flex items-center gap-2"
          disabled={isPdfGenerating || isPrinting}
        >
          <Download className="h-4 w-4" />
          {isPdfGenerating ? "Δημιουργία PDF..." : "Αποθήκευση ως PDF"}
        </Button>
        <Button 
          onClick={handlePrint} 
          variant="default" 
          className="flex items-center gap-2"
          disabled={isPdfGenerating || isPrinting}
        >
          <Printer className="h-4 w-4" />
          {isPrinting ? "Εκτύπωση..." : "Εκτύπωση"}
        </Button>
      </div>
      
      <div ref={passRef} className="boarding-pass-container">
        <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden print:shadow-none print:border-none">
          {/* Κεφαλίδα */}
          <div className="bg-blue-800 text-white p-4 flex items-center justify-between">
            <div className="flex items-center">
              <Anchor className="h-6 w-6 mr-2" />
              <div>
                <h2 className="text-xl font-bold">ΚΑΡΤΑ ΕΠΙΒΙΒΑΣΗΣ</h2>
                <p className="text-sm text-blue-100">{agencyData?.shipName || "DIMITRIOS 1"} - {agencyData?.agencyName || "Travel Agency"}</p>
              </div>
            </div>
            <div>
              {booking.paymentStatus === "paid" ? (
                <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-1 rounded-full border border-green-400 flex items-center">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  ΠΛΗΡΩΜΕΝΟ
                </span>
              ) : (
                <span className="bg-amber-100 text-amber-800 text-xs font-medium px-2.5 py-1 rounded-full border border-amber-400 flex items-center">
                  <XCircle className="h-3 w-3 mr-1" />
                  ΔΕΣΜΕΥΜΕΝΟ
                </span>
              )}
            </div>
          </div>
          
          {/* Γραφικό Banner */}
          <div className="bg-blue-600 bg-gradient-to-r from-blue-700 to-blue-500 p-2 border-y border-blue-700 text-white flex justify-between items-center">
            <div className="flex items-center text-sm">
              <Ship className="h-5 w-5 mr-1" />
              <span>Μονοήμερη εκδρομή Πευκί - {destinationName} με επιστροφή</span>
            </div>
            <div className="text-sm font-medium flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {booking.date instanceof Date 
                ? booking.date.toLocaleDateString('el-GR') 
                : new Date(booking.date).toLocaleDateString('el-GR')}
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row">
            {/* Αριστερό τμήμα - Στοιχεία */}
            <div className="flex-1 p-5">
              <div className="mb-5 pb-4 border-b border-blue-100">
                <h3 className="text-md font-semibold mb-3 text-blue-800 flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Πληροφορίες Ταξιδιού
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="text-sm text-blue-500 mb-1">Προορισμός</div>
                    <div className="font-medium flex items-center">
                      <Ship className="h-4 w-4 mr-1 text-blue-600" />
                      {destinationName}
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="text-sm text-blue-500 mb-1">Αριθμός Κράτησης</div>
                    <div className="font-medium flex items-center">
                      <FileText className="h-4 w-4 mr-1 text-blue-600" />
                      {booking.bookingNumber}
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="text-sm text-blue-500 mb-1">Ώρα Αναχώρησης</div>
                    <div className="font-medium flex items-center">
                      <Clock className="h-4 w-4 mr-1 text-blue-600" />
                      {booking.departureTime || "-- : --"}
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="text-sm text-blue-500 mb-1">Ώρα Προσέλευσης</div>
                    <div className="font-medium flex items-center">
                      <Clock className="h-4 w-4 mr-1 text-blue-600" />
                      {getArrivalTime()} <span className="text-xs ml-1 text-blue-400">(30' νωρίτερα)</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-md font-semibold mb-3 text-blue-800 flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Στοιχεία Επιβάτη
                </h3>
                
                <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
                  <div className="mb-4 pb-3 border-b border-gray-100">
                    <div className="text-sm text-gray-500 mb-1">Ονοματεπώνυμο</div>
                    <div className="font-semibold text-lg flex items-center">
                      <User className="h-4 w-4 mr-2 text-blue-600" />
                      {passenger.fullName}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Αρ. Ταυτότητας</div>
                      <div className="font-medium">{passenger.documentId}</div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Έτος Γέννησης</div>
                      <div className="font-medium">{passenger.birthYear || "-"}</div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Τηλέφωνο</div>
                      <div className="font-medium flex items-center">
                        <Phone className="h-4 w-4 mr-1 text-blue-600" />
                        {passenger.phone}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Τύπος Εισιτηρίου</div>
                      <div className="font-medium">
                        {passenger.ticketType === "regular" ? "Κανονικό" : 
                         passenger.ticketType === "reduced" ? "Μειωμένο" : "Δωρεάν"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Δεξιό τμήμα - QR Code */}
            <div className="w-full md:w-56 text-center p-5 bg-gradient-to-b from-blue-50 to-white flex flex-col items-center justify-center border-l border-blue-100">
              <div className="bg-white p-3 rounded-lg shadow-md border border-blue-100 mb-3">
                <QRCodeSVG 
                  value={qrData} 
                  size={160}
                  bgColor={"#FFFFFF"}
                  fgColor={"#000000"}
                  level={"H"}
                  includeMargin={true}
                />
              </div>
              <div className="text-sm font-bold mb-2 bg-blue-700 text-white rounded-full px-4 py-1">
                {booking.bookingNumber}
              </div>
              <div className="text-xs text-blue-800 font-medium flex items-center">
                <User className="h-4 w-4 mr-1" />
                {passenger.fullName}
              </div>
              <div className="mt-4 text-xs text-blue-600 border border-blue-200 rounded-full px-3 py-1 bg-blue-50 flex items-center">
                <Heart className="h-3 w-3 mr-1" />
                <span>Καλό Ταξίδι!</span>
              </div>
            </div>
          </div>
          
          {/* Υποσέλιδο */}
          <div className="bg-blue-800 text-white p-3 text-xs text-center">
            <p className="mb-1">Παρακαλούμε να βρίσκεστε στο λιμάνι τουλάχιστον 30 λεπτά πριν την αναχώρηση. Έχετε μαζί σας την κάρτα επιβίβασης και την ταυτότητά σας.</p>
            <p className="text-blue-200 font-medium">{agencyData?.agencyName || "Travel Agency"} "{agencyData?.shipName || "DIMITRIOS 1"}" - Τηλ: {agencyData?.phone || "22260-41222"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}