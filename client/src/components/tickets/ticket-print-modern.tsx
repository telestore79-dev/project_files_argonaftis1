import { useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Passenger } from "@shared/schema";
import { PrinterIcon, Download } from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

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
}

export function TicketPrintModern({ booking, passenger }: TicketPrintProps) {
  const ticketRef = useRef<HTMLDivElement>(null);

  // Φόρτωση στοιχείων πρακτορείου από sessionStorage
  const agencySession = sessionStorage.getItem('agency_session');
  const agencyData = agencySession ? JSON.parse(agencySession) : null;

  const qrData = `${booking.bookingNumber}-${passenger.fullName}-${booking.date.toDateString()}`;

  const handlePrint = () => {
    const printContent = ticketRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Εκτύπωση εισιτηρίου - ${booking.bookingNumber}</title>
          <style>
            @page { size: A4; margin: 15mm; }
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; }
            .ticket-container { width: 100%; max-width: 800px; margin: 0 auto; }
            .print-hidden { display: none !important; }
          </style>
        </head>
        <body>
          <div class="ticket-container">
            ${printContent.innerHTML}
          </div>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
      printWindow.print();
      setTimeout(() => printWindow.close(), 1000);
    }, 300);
  };

  const handleExportPDF = async () => {
    if (!ticketRef.current) return;
    
    try {
      const canvas = await html2canvas(ticketRef.current, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff"
      });
      
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pageHeight = 297;
      
      if (imgHeight <= pageHeight) {
        const yPosition = (pageHeight - imgHeight) / 2;
        pdf.addImage(imgData, 'PNG', 0, yPosition > 0 ? yPosition : 0, imgWidth, imgHeight);
      } else {
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, Math.min(imgHeight, pageHeight));
      }
      
      pdf.save(`Eisithrio_${booking.bookingNumber}_${passenger.fullName.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error("Σφάλμα κατά την εξαγωγή PDF:", error);
    }
  };

  return (
    <div className="ticket-print-container space-y-4">
      {/* Action buttons */}
      <div className="flex gap-3 print-hidden">
        <Button 
          onClick={handlePrint}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <PrinterIcon className="h-4 w-4" />
          Άμεση Εκτύπωση
        </Button>
        <Button 
          onClick={handleExportPDF}
          variant="outline"
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          Εξαγωγή PDF
        </Button>
      </div>

      {/* Modern Ticket Design */}
      <div ref={ticketRef} className="relative overflow-hidden bg-white">
        {/* Gradient Border */}
        <div className="p-1 bg-gradient-to-br from-blue-500 via-purple-500 to-blue-700 rounded-3xl">
          <div className="bg-white rounded-3xl relative overflow-hidden">
            
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-50 via-purple-50 to-transparent rounded-full transform translate-x-32 -translate-y-32 opacity-70"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-purple-50 via-blue-50 to-transparent rounded-full transform -translate-x-24 translate-y-24 opacity-70"></div>
            
            <div className="relative z-10 p-10">
              {/* Header */}
              <div className="flex justify-between items-start mb-12">
                <div className="flex items-center space-x-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl">
                    <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M3 17h18v1H3z" />
                      <path d="M4 11h2v6H4z" />
                      <path d="M18 11h2v6h-2z" />
                      <path d="M6 11l2-7h8l2 7v6H6z" />
                      <path d="M12 4v7" />
                      <path d="M6 11h12" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-5xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent leading-tight">
                      {booking.routeName?.includes('DIMITRIOS') ? booking.routeName.split(' - ')[0] : 'DIMITRIOS 1'}
                    </h1>
                    <p className="text-gray-600 font-semibold text-xl mt-2">{agencyData?.agencyName || "Travel Agency"}</p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="mb-4">
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">Εισιτήριο Ταξιδιού</h2>
                    <p className="text-gray-500 text-lg">Professional Maritime Services</p>
                  </div>
                  <div 
                    className="inline-flex items-center px-6 py-3 rounded-3xl font-bold text-lg shadow-2xl"
                    style={{
                      background: booking.paymentStatus === 'paid' 
                        ? 'linear-gradient(135deg, #10b981, #059669)' 
                        : 'linear-gradient(135deg, #f59e0b, #d97706)',
                      color: 'white'
                    }}
                  >
                    {booking.paymentStatus === 'paid' ? (
                      <>
                        <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        ΠΛΗΡΩΜΕΝΟ
                      </>
                    ) : (
                      <>
                        <svg className="w-6 h-6 mr-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                        </svg>
                        ΔΕΣΜΕΥΜΕΝΟ
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Content Grid */}
              <div className="grid grid-cols-3 gap-10">
                <div className="col-span-2 space-y-8">
                  
                  {/* Trip Details */}
                  <div className="bg-gradient-to-r from-blue-50 via-purple-50 to-blue-50 rounded-3xl p-8 border-2 border-blue-100 shadow-xl">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                      </div>
                      Στοιχεία Ταξιδιού
                    </h3>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Αριθμός Κράτησης</p>
                        <p className="font-black text-2xl text-blue-600">{booking.bookingNumber}</p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Προορισμός</p>
                        <p className="font-bold text-xl text-gray-800">{booking.routeName || "ΠΕΥΚΙ - ΑΛΛΟΝΙΣΟΣ"}</p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Ημερομηνία</p>
                        <p className="font-bold text-xl text-gray-800">{new Date(booking.date).toLocaleDateString('el-GR')}</p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Ώρα Αναχώρησης</p>
                        <p className="font-bold text-xl text-gray-800">{booking.departureTime || "08:00"}</p>
                      </div>
                    </div>
                  </div>

                  {/* Route Description */}
                  <div className="bg-gradient-to-r from-purple-100 via-blue-100 to-purple-100 rounded-2xl p-6 text-center border-2 border-purple-200 shadow-lg">
                    <div className="flex items-center justify-center mb-3">
                      <svg className="w-8 h-8 text-purple-600 mr-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                      </svg>
                      <p className="text-xl font-bold text-purple-800">
                        Μονοήμερη εκδρομή {booking.routeName?.split(' - ')[0] || 'ΠΕΥΚΙ'} - {booking.routeName?.split(' - ')[1] || 'ΑΛΛΟΝΙΣΟΣ'} με επιστροφή
                      </p>
                    </div>
                  </div>

                  {/* Passenger Details */}
                  <div className="bg-gradient-to-r from-purple-50 via-blue-50 to-purple-50 rounded-3xl p-8 border-2 border-purple-100 shadow-xl">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mr-4">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      </div>
                      Στοιχεία Επιβάτη
                    </h3>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Ονοματεπώνυμο</p>
                        <p className="font-bold text-xl text-gray-800">{passenger.fullName}</p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Αριθμός Εγγράφου</p>
                        <p className="font-bold text-xl text-gray-800">{passenger.documentId}</p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Έτος Γέννησης</p>
                        <p className="font-bold text-xl text-gray-800">{passenger.birthYear || "-"}</p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Τηλέφωνο</p>
                        <p className="font-bold text-xl text-gray-800">{passenger.phone}</p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Φύλο</p>
                        <p className="font-bold text-xl text-gray-800">
                          {passenger.gender === 'male' ? 'Άντρας' : passenger.gender === 'female' ? 'Γυναίκα' : '-'}
                        </p>
                      </div>
                      <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100">
                        <p className="text-sm text-gray-500 mb-2 font-medium">Ιθαγένεια</p>
                        <p className="font-bold text-xl text-gray-800">
                          {passenger.nationality === 'GR' ? 'Ελληνική' : passenger.nationality || '-'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl p-6 text-center border-2 border-green-200 shadow-lg">
                    <p className="text-lg text-gray-600 mb-2">Συνολικό Κόστος</p>
                    <p className="text-4xl font-black text-green-600">
                      €{booking.totalPrice ? (booking.totalPrice / 100).toFixed(2) : '39,00'}
                    </p>
                  </div>
                </div>

                {/* QR Code Section */}
                <div className="flex flex-col items-center justify-center space-y-6">
                  <div className="bg-white p-8 rounded-3xl shadow-2xl border-4 border-gray-100">
                    <QRCodeSVG 
                      value={qrData} 
                      size={200}
                      bgColor={"#FFFFFF"}
                      fgColor={"#000000"}
                      level={"H"}
                      includeMargin={true}
                    />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-xl text-gray-800 mb-1">{booking.bookingNumber}</p>
                    <p className="text-gray-500 font-medium">Σαρώστε για επαλήθευση</p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-12 pt-8 border-t-2 border-gray-100">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 text-center border border-blue-200">
                  <p className="text-gray-700 font-medium mb-3">
                    Το παρόν εισιτήριο είναι προσωπικό και αμεταβίβαστο. Παρακαλούμε να βρίσκεστε στο λιμάνι 30 λεπτά πριν την αναχώρηση.
                  </p>
                  <p className="font-bold text-lg text-blue-800">
                    {agencyData?.agencyName || "Travel Agency"} "{agencyData?.shipName || "DIMITRIOS 1"}" 
                    <span className="mx-2">•</span> 
                    Τηλ: 22260-41222 
                    <span className="mx-2">•</span> 
                    info@dimitrios-ferries.gr
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}