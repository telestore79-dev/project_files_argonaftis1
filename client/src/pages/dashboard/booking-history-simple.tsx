import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  X,
  ArrowUpDown,
  Calendar,
  User,
  MapPin,
  Users,
  Euro,
  CreditCard,
  Hash,
  Printer,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TicketPrintSimple } from "@/components/tickets/ticket-print-simple";

interface Passenger {
  id: number;
  fullName: string;
  documentId: string;
  phone: string;
  email?: string;
  ticketType: "regular" | "reduced" | "free" | number | string;
  birthYear?: string;
  gender?: string;
  nationality?: string;
  ticketJourneyType?: string;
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

type SortKey = 'bookingNumber' | 'passengerName' | 'destination' | 'date' | 'createdAt' | 'passengerCount' | 'totalPrice' | 'status' | 'paymentStatus';
type SortOrder = 'asc' | 'desc';

export default function BookingHistorySimple() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Ελέγχουμε αν είμαστε σε πρακτορείο ή πλοιοκτήτη
  const shipownerSession = sessionStorage.getItem('shipownerSession');
  const agencySession = sessionStorage.getItem('agency_session');
  
  const shipownerData = shipownerSession ? JSON.parse(shipownerSession) : null;
  const agencyData = agencySession ? JSON.parse(agencySession) : null;
  
  const shipownerId = shipownerData?.shipownerId;
  const agencyId = agencyData?.agencyId;

  // Λήψη κρατήσεων - διαφορετικό endpoint ανάλογα με το περιβάλλον
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: agencyId ? [`/api/agency-bookings/${agencyId}`] : [`/api/bookings/by-shipowner/${shipownerId}`],
    enabled: !!(shipownerId || agencyId),
    select: (data) => data || []
  });

  // Λήψη διαδρομών για να φέρουμε τα ονόματα
  const { data: routesData } = useQuery({
    queryKey: agencyId ? [`/api/routes/by-ship/${agencyData?.shipId}`] : [`/api/routes/by-shipowner/${shipownerId}`],
    enabled: !!(shipownerId || (agencyId && agencyData?.shipId))
  });

  // Λήψη πλοίων για να φέρουμε το σωστό όνομα πλοίου
  const { data: shipsData } = useQuery({
    queryKey: agencyId ? [`/api/ships/${agencyData?.shipId}`] : [`/api/ships/by-shipowner/${shipownerId}`],
    enabled: !!(shipownerId || (agencyId && agencyData?.shipId))
  });

  const data = Array.isArray(bookingsData) ? bookingsData : [];
  const routes = Array.isArray(routesData) ? routesData : [];
  const ships = Array.isArray(shipsData) ? shipsData : [];

  // Βρίσκουμε το κύριο πλοίο (το πρώτο ή το ενεργό)
  const currentShip = ships.length > 0 ? ships[0] : null;

  // Βοηθητική συνάρτηση για να βρίσκουμε το όνομα της διαδρομής
  const getRouteName = (routeId: string | number) => {
    console.log('🔍 Looking for route with ID:', routeId, 'in routes:', routes);
    
    const route = routes.find(r => 
      r.id.toString() === routeId.toString() || 
      r.id === routeId || 
      r.id === parseInt(routeId.toString())
    );
    
    console.log('🎯 Found route:', route);
    return route ? route.name : `Διαδρομή ${routeId}`;
  };

  // Φόρτωση τύπων εισιτηρίων για υπολογισμό τιμών
  const { data: ticketTypes = [] } = useQuery({
    queryKey: agencyId ? [`/api/ticket-types/by-ship/${agencyData?.shipId}`] : [`/api/ticket-types/by-shipowner/${shipownerId}`],
    enabled: !!(shipownerId || (agencyId && agencyData?.shipId)),
    select: (data) => data || []
  });

  // Debug logging για να δούμε τα δεδομένα
  console.log('📊 Booking data loaded:', data);
  console.log('🎫 Ticket types loaded:', ticketTypes);
  console.log('🗺️ Routes loaded:', routes);

  // Βοηθητική συνάρτηση για υπολογισμό συνολικού κόστους
  const calculateTotalPrice = (booking: Booking) => {
    // Πρώτα ελέγχουμε αν υπάρχει ήδη το totalPrice
    if (booking.totalPrice && booking.totalPrice > 0) {
      return booking.totalPrice;
    }
    
    // Αν δεν υπάρχει totalPrice, υπολογίζουμε από τους επιβάτες
    if (booking.passengers && booking.passengers.length > 0) {
      let total = 0;
      
      console.log('🧮 Calculating total for booking:', booking.bookingNumber);
      console.log('🎫 Available ticket types:', ticketTypes);
      console.log('👥 Passengers:', booking.passengers);
      
      booking.passengers.forEach((passenger, index) => {
        console.log(`👤 Passenger ${index + 1}:`, passenger);
        
        // Δοκιμάζουμε διαφορετικούς τρόπους σύγκρισης
        const ticketType = ticketTypes.find((tt: any) => 
          tt.id === passenger.ticketType || 
          tt.id === parseInt(passenger.ticketType) ||
          tt.id.toString() === passenger.ticketType.toString()
        );
        
        console.log(`🔍 Found ticket type for passenger ${index + 1}:`, ticketType);
        
        if (ticketType && ticketType.price) {
          const price = ticketType.price / 100; // Μετατροπή από cents σε euros
          total += price;
          console.log(`💰 Added ${price}€ to total`);
        } else {
          console.log(`❌ No ticket type found for passenger ${index + 1} with ticketType:`, passenger.ticketType);
        }
      });
      
      console.log(`💵 Final total: ${total}€`);
      return total;
    }
    
    return 0;
  };

  // Ακύρωση κράτησης
  const { mutate: cancelBooking } = useMutation({
    mutationFn: async (bookingId: string) => {
      console.log(`🗑️ Attempting to cancel booking: ${bookingId}`);
      const response = await apiRequest(`/api/bookings/${bookingId}`, 'DELETE');
      return response;
    },
    onSuccess: (data) => {
      console.log('✅ Cancel booking success:', data);
      toast({
        title: "Επιτυχία",
        description: "Η κράτηση ακυρώθηκε επιτυχώς.",
        variant: "default"
      });
      // Αναγκαστική ανανέωση του cache
      queryClient.invalidateQueries({ queryKey: ['/api/bookings-dev'] });
      queryClient.refetchQueries({ queryKey: ['/api/bookings-dev'] });
    },
    onError: (error) => {
      console.error('❌ Cancel booking error:', error);
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ακύρωση της κράτησης.",
        variant: "destructive"
      });
    }
  });

  // Στοίχιση δεδομένων
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const sortedBookings = [...data].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortKey) {
      case 'bookingNumber':
        aValue = a.bookingNumber;
        bValue = b.bookingNumber;
        break;
      case 'passengerName':
        aValue = a.passengers?.[0]?.fullName || '';
        bValue = b.passengers?.[0]?.fullName || '';
        break;
      case 'destination':
        aValue = a.destination;
        bValue = b.destination;
        break;
      case 'date':
        aValue = new Date(a.date);
        bValue = new Date(b.date);
        break;
      case 'createdAt':
        aValue = new Date(a.createdAt || a.date);
        bValue = new Date(b.createdAt || b.date);
        break;
      case 'passengerCount':
        aValue = a.passengerCount;
        bValue = b.passengerCount;
        break;
      case 'totalPrice':
        aValue = a.totalPrice;
        bValue = b.totalPrice;
        break;
      case 'status':
        aValue = a.status;
        bValue = b.status;
        break;
      case 'paymentStatus':
        aValue = a.paymentStatus || '';
        bValue = b.paymentStatus || '';
        break;
      default:
        return 0;
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Εκτύπωση εισιτηρίων
  const handlePrintTickets = (booking: Booking) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Εκτύπωση Εισιτηρίων - ${booking.bookingNumber}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .ticket { border: 2px solid #2563eb; border-radius: 8px; margin: 20px 0; padding: 20px; }
              .header { font-size: 20px; font-weight: bold; text-align: center; margin-bottom: 15px; color: #2563eb; }
              .info { margin-bottom: 8px; font-size: 14px; }
              .passenger-info { background: #f8fafc; padding: 10px; border-radius: 5px; margin: 10px 0; }
              @media print { .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="no-print">
              <button onclick="window.print()" style="padding: 10px 20px; background: #2563eb; color: white; border: none; border-radius: 5px; margin-bottom: 20px;">Εκτύπωση</button>
            </div>
            <div class="header">${currentShip ? currentShip.name : 'e-Argonaftis'} - Εισιτήριο Ταξιδιού</div>
            <div class="info"><strong>Αρ. Κράτησης:</strong> ${booking.bookingNumber}</div>
            <div class="info"><strong>Προορισμός:</strong> ${getRouteName(booking.destination)}</div>
            <div class="info"><strong>Ημερομηνία:</strong> ${(() => {
              if (typeof booking.date === 'string' && booking.date.match(/^\d{4}-\d{2}-\d{2}$/)) {
                const [year, month, day] = booking.date.split('-').map(Number);
                const localDate = new Date(year, month - 1, day);
                return localDate.toLocaleDateString('el-GR');
              }
              return new Date(booking.date).toLocaleDateString('el-GR');
            })()}</div>
            <div class="info"><strong>Ώρα Αναχώρησης:</strong> ${booking.departureTime || "-- : --"}</div>
            <div class="info"><strong>Κατάσταση Πληρωμής:</strong> ${booking.paymentStatus === 'paid' ? 'ΠΛΗΡΩΜΕΝΟ' : 'ΔΕΣΜΕΥΜΕΝΟ'}</div>
            <div class="info"><strong>Συνολικό Κόστος:</strong> ${booking.totalPrice}€</div>
            
            ${booking.passengers?.map((passenger, index) => `
              <div class="passenger-info">
                <strong>Επιβάτης ${index + 1}:</strong><br>
                <strong>Όνομα:</strong> ${passenger.fullName}<br>
                <strong>Ταυτότητα:</strong> ${passenger.documentId}<br>
                <strong>Τηλέφωνο:</strong> ${passenger.phone}<br>
                <strong>Τύπος Εισιτηρίου:</strong> ${
                  passenger.ticketType === 'regular' ? 'Κανονικό' :
                  passenger.ticketType === 'reduced' ? 'Μειωμένο' : 'Δωρεάν'
                }
              </div>
            `).join('') || '<p>Δεν υπάρχουν στοιχεία επιβατών</p>'}
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="default" className="bg-green-100 text-green-800">Επιβεβαιωμένη</Badge>;
      case 'pending':
        return <Badge variant="secondary">Σε Εκκρεμότητα</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">Ακυρωμένη</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentBadge = (paymentStatus?: string) => {
    switch (paymentStatus) {
      case 'paid':
        return <Badge variant="default" className="bg-green-100 text-green-800">Πληρωμένο</Badge>;
      case 'reserved':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Δεσμευμένο</Badge>;
      default:
        return <Badge variant="outline">-</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Calendar className="h-5 w-5" />
            {currentShip ? currentShip.name : 'e-Argonaftis'} - Ιστορικό Κρατήσεων
          </CardTitle>
          <p className="text-sm text-gray-600">
            Συνολικές κρατήσεις: {data.length}
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('bookingNumber')}
                  >
                    <div className="flex items-center gap-1">
                      <Hash className="h-4 w-4" />
                      Αρ. Κράτησης
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('passengerName')}
                  >
                    <div className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      Όνομα Επιβάτη
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('destination')}
                  >
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      Προορισμός
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('date')}
                  >
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Ημερομηνία
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('createdAt')}
                  >
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      Ημ. Κράτησης
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('passengerCount')}
                  >
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      Επιβάτες
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('totalPrice')}
                  >
                    <div className="flex items-center gap-1">
                      <Euro className="h-4 w-4" />
                      Συνολικό Κόστος
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center gap-1">
                      Κατάσταση
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead 
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() => handleSort('paymentStatus')}
                  >
                    <div className="flex items-center gap-1">
                      <CreditCard className="h-4 w-4" />
                      Πληρωμή
                      <ArrowUpDown className="h-4 w-4" />
                    </div>
                  </TableHead>
                  <TableHead>Ενέργειες</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedBookings.map((booking) => (
                  <TableRow key={booking.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">
                      {booking.bookingNumber}
                    </TableCell>
                    <TableCell>
                      {booking.passengers?.[0]?.fullName || '-'}
                    </TableCell>
                    <TableCell>
                      {getRouteName(booking.destination)}
                    </TableCell>
                    <TableCell>
                      {new Date(booking.date).toLocaleDateString('el-GR')}
                    </TableCell>
                    <TableCell>
                      {booking.createdAt 
                        ? new Date(booking.createdAt).toLocaleDateString('el-GR')
                        : new Date(booking.date).toLocaleDateString('el-GR')
                      }
                    </TableCell>
                    <TableCell>
                      {booking.passengerCount || booking.passengers?.length || 0}
                    </TableCell>
                    <TableCell>
                      {calculateTotalPrice(booking)}€
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(booking.status)}
                    </TableCell>
                    <TableCell>
                      {getPaymentBadge(booking.paymentStatus)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedBooking(booking);
                            setShowDetails(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedBooking(booking)}
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                        {booking.status !== 'cancelled' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => cancelBooking(booking.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {data.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Δεν βρέθηκαν κρατήσεις
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog για λεπτομέρειες κράτησης */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Λεπτομέρειες Κράτησης</DialogTitle>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-4">


              {/* Ενιαία εκτύπωση όλων των εισιτηρίων */}
              {selectedBooking.passengers && selectedBooking.passengers.length > 0 && (
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold">Εκτύπωση Εισιτηρίων</h4>
                    <div className="flex gap-2">
                      <Button
                        onClick={async () => {
                          const printArea = document.getElementById('all-tickets-print-area');
                          if (printArea) {
                            const { default: html2canvas } = await import('html2canvas');
                            const { default: jsPDF } = await import('jspdf');
                            
                            const canvas = await html2canvas(printArea);
                            const imgData = canvas.toDataURL('image/png');
                            
                            const pdf = new jsPDF('p', 'mm', 'a4');
                            const imgWidth = 210;
                            const pageHeight = 295;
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
                          }
                        }}
                        className="flex items-center gap-2"
                      >
                        <Printer className="h-4 w-4" />
                        Εκτύπωση Όλων
                      </Button>
                    </div>
                  </div>
                  
                  <div id="all-tickets-print-area" className="space-y-2">
                    {selectedBooking.passengers.map((passenger, index) => (
                      <div key={index} className="mb-2">
                        <h5 className="text-sm font-semibold mb-2 text-blue-600 print:hidden">
                          Εισιτήριο #{index + 1} - {passenger.fullName}
                        </h5>
                        <TicketPrintSimple 
                          booking={{
                            bookingNumber: selectedBooking.bookingNumber,
                            destination: selectedBooking.destination,
                            date: new Date(selectedBooking.date),
                            paymentStatus: selectedBooking.paymentStatus || "reserved",
                            departureTime: selectedBooking.departureTime || "11:33",
                            totalPrice: Math.round(parseFloat(calculateTotalPrice(selectedBooking)) * 100), // Convert to cents
                            routeName: `ΠΕΥΚΙ - ${getRouteName(selectedBooking.destination)}`
                          }}
                          passenger={{
                            ticketNumber: (passenger as any).ticketNumber,
                            fullName: passenger.fullName,
                            documentId: passenger.documentId,
                            phone: passenger.phone,
                            email: passenger.email || "",
                            birthDate: (passenger as any).birthDate || "1990-01-01",
                            gender: (passenger as any).gender || "male",
                            nationality: (passenger as any).nationality || "GR",
                            ticketJourneyType: (passenger as any).ticketJourneyType || "one_way"
                          }}
                          shipInfo={{
                            name: "DIMITRIOS 1",
                            companyName: agencyData?.agencyName || "ΤΕΣΤ ΠΡΑΚΤΟΡΕΙΟ",
                            phone: "22260-41222",
                            email: "info@dimitrios-ferries.gr"
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}