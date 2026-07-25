import { useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Passenger } from "@shared/schema";
import { Printer, Download } from "lucide-react";
import { DESTINATIONS } from "@/lib/constants";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";

interface BoardingPassProps {
  booking: {
    bookingNumber: string;
    destination: string;
    date: Date;
    paymentStatus: "paid" | "reserved";
    departureTime?: string;
    routeName?: string;
    routeDescription?: string;
  };
  passenger: Passenger & {
    birthYear?: string;
    ticketPrice?: number;
    ticketTypeName?: string;
  };
}

export function BoardingPass({ booking, passenger }: BoardingPassProps) {
  const passRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isPrinting, setIsPrinting] = useState(false);

  // Φόρτωση στοιχείων πρακτορείου από sessionStorage
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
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

  const handlePrint = () => {
    const printContent = passRef.current;
    if (!printContent) return;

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
    tempDiv.innerHTML = printContent.innerHTML;
    
    // Απλοποιούμε την επικεφαλίδα της κάρτας επιβίβασης
    const boardingHeader = tempDiv.querySelector('.bg-blue-800');
    if (boardingHeader) {
      boardingHeader.innerHTML = `
        <h1 style="margin: 0; font-size: 22px; color: white; text-align: center;">ΚΑΡΤΑ ΕΠΙΒΙΒΑΣΗΣ</h1>
        <h2 style="margin: 5px 0 0 0; font-size: 18px; color: white; text-align: center;">e-Argonaftis</h2>
      `;
    }
    
    // Βελτιώνουμε το μέγεθος του QR code
    const qrCodeContainer = tempDiv.querySelector('.w-44');
    if (qrCodeContainer) {
      // Χρησιμοποιούμε μια εξωτερική υπηρεσία για μεγαλύτερο QR code
      qrCodeContainer.innerHTML = `
        <div style="text-align: center; padding: 10px; background-color: white; border-radius: 8px;">
          <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}" 
               alt="QR Code" style="width: 150px; height: 150px; max-width: none;" />
          <div style="margin-top: 8px; font-weight: bold; font-size: 14px;">${booking.bookingNumber}</div>
        </div>
      `;
    }
    
    // Απλοποιούμε SVG και CSS classes για καλύτερη εκτύπωση
    const svgElements = tempDiv.querySelectorAll('svg');
    svgElements.forEach(svg => {
      if (svg instanceof SVGElement) {
        svg.style.display = 'inline-block';
        // Περιορίζουμε το μέγεθος των SVG
        svg.setAttribute('width', svg.getAttribute('width') || '16');
        svg.setAttribute('height', svg.getAttribute('height') || '16');
        svg.style.maxWidth = '16px';
        svg.style.maxHeight = '16px';
      }
    });
    
    // Βεβαιωνόμαστε ότι το έτος γέννησης φαίνεται πάντα
    const passengerInfoDiv = tempDiv.querySelector('.p-4.bg-white.rounded-lg.shadow');
    if (passengerInfoDiv && passenger.birthYear) {
      const infoRows = passengerInfoDiv.querySelectorAll('.mb-1.flex.items-center');
      let hasBirthYear = false;
      
      // Ελέγχουμε αν υπάρχει ήδη το έτος γέννησης
      infoRows.forEach(row => {
        if (row.textContent?.includes("Έτος Γέννησης")) {
          hasBirthYear = true;
        }
      });
      
      // Αν δεν υπάρχει, το προσθέτουμε μετά το ονοματεπώνυμο
      if (!hasBirthYear) {
        const nameRow = Array.from(infoRows).find(row => 
          row.textContent?.includes("Ονοματεπώνυμο"));
          
        if (nameRow) {
          // Δημιουργούμε τη νέα γραμμή
          const birthYearRow = document.createElement('div');
          birthYearRow.className = 'mb-1 flex items-center';
          birthYearRow.innerHTML = `
            <div class="w-40 text-gray-200 font-medium">Έτος Γέννησης:</div>
            <div class="flex-1 text-white">${passenger.birthYear}</div>
          `;
          
          // Την προσθέτουμε μετά το ονοματεπώνυμο
          nameRow.parentNode?.insertBefore(birthYearRow, nameRow.nextSibling);
        }
      }
    }

    // Δημιουργία του στυλ εκτύπωσης με πιο απλοποιημένη δομή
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
      }
    }, 300);
  };
  
  // Δημιουργία PDF αρχείου για την κάρτα επιβίβασης
  const handleExportPDF = async () => {
    if (!passRef.current) return;
    
    try {
      // Εμφάνιση μηνύματος φόρτωσης
      const loadingToast = () => {
        console.log("Δημιουργία PDF, παρακαλώ περιμένετε...");
      };
      
      loadingToast();
      
      // Βεβαιωνόμαστε ότι όλα τα στοιχεία είναι ορατά
      const statusElements = passRef.current.querySelectorAll('.status-text');
      statusElements.forEach(el => {
        if (el instanceof HTMLElement) {
          el.style.display = 'flex';
          el.style.opacity = '1';
        }
      });
      
      // Χρήση του html2canvas για να δημιουργήσουμε εικόνα της κάρτας επιβίβασης
      const canvas = await html2canvas(passRef.current, {
        scale: 2, // Καλύτερη ποιότητα
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        allowTaint: true,
        removeContainer: false,
        foreignObjectRendering: false
      });
      
      // Δημιουργία PDF με βάση το μέγεθος του canvas
      const imgWidth = 210; // A4 πλάτος σε mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF({
        orientation: imgHeight > imgWidth ? 'portrait' : 'landscape',
        unit: 'mm',
      });
      
      // Προσθήκη της εικόνας στο PDF
      const imgData = canvas.toDataURL('image/png');
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      
      // Αποθήκευση του PDF με όνομα με βάση τον αριθμό κράτησης
      pdf.save(`BoardingPass_${booking.bookingNumber}_${passenger.fullName.replace(/\s+/g, '_')}.pdf`);
      
      // Εμφάνιση μηνύματος επιτυχίας
      console.log("Το PDF δημιουργήθηκε με επιτυχία!");
    } catch (error) {
      console.error("Σφάλμα κατά τη δημιουργία του PDF:", error);
    }
  };
  
  // Προσθήκη άμεσης εκτύπωσης και για τις κάρτες επιβίβασης
  const handleDirectPrint = () => {
    if (!passRef.current) return;
    
    try {
      // Αντιγράφουμε το περιεχόμενο σε μια προσωρινή δομή για να το τροποποιήσουμε
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = passRef.current.innerHTML;
      
      // Απλοποιούμε την επικεφαλίδα
      const boardingHeader = tempDiv.querySelector('.bg-blue-800');
      if (boardingHeader) {
        boardingHeader.innerHTML = `
          <h1 style="margin: 0; font-size: 22px; color: white; text-align: center;">ΚΑΡΤΑ ΕΠΙΒΙΒΑΣΗΣ</h1>
          <h2 style="margin: 5px 0 0 0; font-size: 18px; color: white; text-align: center;">e-Argonaftis</h2>
        `;
      }
      
      // Βελτιώνουμε το μέγεθος του QR code
      const qrCodeContainer = tempDiv.querySelector('.w-44');
      if (qrCodeContainer) {
        qrCodeContainer.innerHTML = `
          <div style="text-align: center; padding: 10px; background-color: white; border-radius: 8px;">
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}" 
                alt="QR Code" style="width: 150px; height: 150px; max-width: none;" />
            <div style="margin-top: 8px; font-weight: bold; font-size: 14px;">${booking.bookingNumber}</div>
          </div>
        `;
      }
      
      const printIframe = document.createElement('iframe');
      printIframe.style.position = 'absolute';
      printIframe.style.top = '-9999px';
      printIframe.style.left = '-9999px';
      document.body.appendChild(printIframe);
      
      const iframeDoc = printIframe.contentDocument;
      if (!iframeDoc) return;
      
      iframeDoc.write(`
        <html>
          <head>
            <title>Άμεση Εκτύπωση - ${booking.bookingNumber}</title>
            <style>
              @page {
                size: A4;
                margin: 10mm;
              }
              
              body {
                font-family: Arial, sans-serif;
                margin: 0;
                padding: 0;
                background-color: white;
                color: black;
              }
              
              .print-page {
                width: 100%;
                margin: 0 auto;
                padding: 0;
                box-sizing: border-box;
                display: flex;
                justify-content: center;
                align-items: start;
                min-height: 100vh;
              }
              
              .boarding-container {
                width: 100%;
                max-width: 700px;
                margin: 20px;
                padding: 0;
                box-sizing: border-box;
                background-color: white;
                border-radius: 8px;
                overflow: hidden;
              }
              
              .bg-blue-800 {
                background-color: #1e40af;
                color: white;
                padding: 15px;
                text-align: center;
                margin-bottom: 15px;
              }
              
              .bg-blue-600, .bg-blue-700 {
                background-color: #2563eb;
                color: white;
              }
              
              h1, h2, h3, h4, p {
                margin: 0;
                padding: 0;
              }
              
              .flex {
                display: flex;
              }
              
              .flex-1 {
                flex: 1;
              }
              
              .border-r {
                border-right: 1px dashed #93c5fd;
              }
              
              @media print {
                body {
                  margin: 0;
                  padding: 0;
                }
                
                .print-page {
                  page-break-inside: avoid;
                  page-break-after: always;
                  height: 100vh;
                }
                
                .boarding-container {
                  box-shadow: none;
                  margin: 0;
                }
              }
            </style>
          </head>
          <body>
            <div class="print-page">
              <div class="boarding-container">
                ${tempDiv.innerHTML}
              </div>
            </div>
          </body>
        </html>
      `);
      
      iframeDoc.close();
      
      setTimeout(() => {
        printIframe.contentWindow?.focus();
        printIframe.contentWindow?.print();
        
        // Καθαρισμός μετά την εκτύπωση
        setTimeout(() => {
          document.body.removeChild(printIframe);
        }, 1000);
      }, 500);
    } catch (error) {
      console.error("Σφάλμα κατά την άμεση εκτύπωση:", error);
    }
  };

  // Χρησιμοποιούμε τα δεδομένα που περνάμε από το parent component ή fallback στα API δεδομένα
  const destinationName = booking.routeName || routeData?.name || 'Φόρτωση...';
  const destinationDescription = booking.routeDescription || routeData?.description || '';
  const ticketPrice = passenger.ticketPrice ? (passenger.ticketPrice / 100).toFixed(2) : (ticketTypeData ? (ticketTypeData.price / 100).toFixed(2) : '0.00');
  const ticketTypeName = passenger.ticketTypeName || ticketTypeData?.name || 'Φόρτωση...';
  
  // Δημιουργία κειμένου για το QR code
  const qrData = `ARGONAUT-BP:${booking.bookingNumber}:${passenger.fullName}:${booking.destination}:${new Date(booking.date).toISOString().split('T')[0]}`;

  return (
    <div>
      <div className="flex space-x-2 mb-4">
        <Button onClick={handlePrint} variant="outline">
          <Printer className="mr-2 h-4 w-4" />
          Προεπισκόπηση Εκτύπωσης
        </Button>
        <Button onClick={handleExportPDF} variant="secondary">
          <Download className="mr-2 h-4 w-4" />
          Αποθήκευση PDF
        </Button>
      </div>
      
      <div>
        <div ref={passRef} className="border border-gray-200 rounded-lg shadow-lg overflow-hidden bg-gradient-to-b from-blue-600 to-blue-700">
          <div className="bg-blue-800 text-white text-center py-4 px-6">
            <h1 className="text-2xl font-bold tracking-wide">ΚΑΡΤΑ ΕΠΙΒΙΒΑΣΗΣ</h1>
            <h2 className="text-lg text-blue-100">BOARDING PASS</h2>
          </div>
          
          <div className="flex bg-white">
            <div className="flex-1 p-5 border-r border-dashed border-blue-300">
              <div className="mb-5">
                <div className="bg-blue-50 rounded-md p-2 mb-1">
                  <span className="text-xs text-blue-600 uppercase font-medium block">Αριθμός Κράτησης</span>
                  <span className="font-bold text-lg">{booking.bookingNumber}</span>
                </div>
                
                <div className="bg-blue-50 rounded-md p-2">
                  <div className="text-xs text-blue-600 uppercase font-medium mb-1">Ημερομηνία</div>
                  <div className="font-bold">{new Date(booking.date).toLocaleDateString('el-GR')}</div>
                </div>
              </div>
              
              <div className="flex flex-col items-center my-6 relative">
                <div className="w-full flex justify-between items-center">
                  <div className="bg-blue-700 text-white rounded px-4 py-1 font-bold z-10">
                    {routeData?.routeStops ? JSON.parse(routeData.routeStops)[0] : 'ΠΕΥΚΙ'}
                  </div>
                  <div className="z-10 text-blue-800 text-2xl">⛴️</div>
                  <div className="bg-blue-700 text-white rounded px-4 py-1 font-bold z-10">
                    {routeData?.routeStops ? JSON.parse(routeData.routeStops)[1] : destinationName.toUpperCase()}
                  </div>
                </div>
                <div className="absolute top-1/2 left-0 right-0 border-t-2 border-dashed border-blue-300 -z-0"></div>
              </div>
              
              <div className="bg-blue-50 rounded-lg p-3 text-center font-medium text-blue-800 my-4">
                {destinationDescription || destinationName}
              </div>
              
              {booking.departureTime && (
                <div className="flex gap-4 mb-5 bg-amber-50 p-3 rounded-lg border border-amber-200">
                  <div className="flex-1">
                    <div className="text-amber-800 text-xs font-medium uppercase">Ώρα Αναχώρησης</div>
                    <div className="font-bold text-xl">{booking.departureTime}</div>
                  </div>
                  <div className="flex-1 text-right">
                    <div className="text-amber-800 text-xs font-medium uppercase">Προσέλευση</div>
                    <div className="font-bold text-xl text-amber-600">30' Νωρίτερα</div>
                  </div>
                </div>
              )}
              
              <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-100">
                <h3 className="font-semibold text-gray-800 mb-3 text-lg border-b border-gray-200 pb-2 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  Στοιχεία Επιβάτη
                </h3>
                <div className="grid grid-cols-2 gap-y-2">
                  <div className="text-gray-600">Ονοματεπώνυμο:</div>
                  <div className="font-medium">{passenger.fullName}</div>
                  
                  <div className="text-gray-600">Αρ. Ταυτότητας:</div>
                  <div className="font-medium">{passenger.documentId}</div>
                  
                  <div className="text-gray-600">Έτος Γέννησης:</div>
                  <div className="font-medium">{passenger.birthYear || "-"}</div>
                  
                  <div className="text-gray-600">Κινητό Τηλέφωνο:</div>
                  <div className="font-medium">{passenger.phone}</div>
                  
                  <div className="text-gray-600">Τύπος Εισιτηρίου:</div>
                  <div className="font-medium">
                    {ticketTypeName}
                  </div>
                  
                  <div className="text-gray-600">Τιμή:</div>
                  <div className="font-medium text-green-600">
                    €{ticketPrice}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="w-44 text-center p-5 bg-gradient-to-b from-blue-50 to-white flex flex-col items-center justify-center">
              <div className="bg-white p-3 rounded-lg shadow-md border border-blue-100 mb-3">
                <QRCodeSVG 
                  value={qrData} 
                  size={140}
                  bgColor={"#FFFFFF"}
                  fgColor={"#000000"}
                  level={"H"}
                  includeMargin={true}
                />
              </div>
              <div className="text-sm font-bold mb-2 bg-blue-700 text-white rounded-full px-4 py-1">
                {booking.bookingNumber}
              </div>
              <div className="text-xs text-blue-800 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                {passenger.fullName}
              </div>
            </div>
          </div>
          
          <div className="bg-blue-800 text-white p-3 text-xs text-center">
            <p className="mb-1">Παρακαλούμε να βρίσκεστε στο λιμάνι τουλάχιστον 30 λεπτά πριν την αναχώρηση. Έχετε μαζί σας την κάρτα επιβίβασης και την ταυτότητά σας.</p>
            <p className="text-blue-200 font-medium">{agencyData?.agencyName || "Travel Agency"} "{agencyData?.shipName || "DIMITRIOS 1"}" - Τηλ: {agencyData?.phone || "22260-41222"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}