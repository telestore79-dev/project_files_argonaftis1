import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Card, 
  CardContent 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "@/components/ui/pagination";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { DESTINATIONS } from "@/lib/constants";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TicketDetailsModal } from "@/components/tickets/ticket-details-modal";
import { getStatusBadgeColor, getPaymentStatusBadgeColor } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { useIsMobile } from "@/hooks/use-mobile";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { CalendarIcon, FileCheck, Printer, Trash2 } from "lucide-react";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { el } from "date-fns/locale";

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
  createdAt?: string; // Ημερομηνία δημιουργίας κράτησης
}

export default function BookingHistory() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState<"bookingNumber" | "phone" | "name">("bookingNumber");
  const [destinationFilter, setDestinationFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState<Date | null>(new Date());
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [selectedBookingForTickets, setSelectedBookingForTickets] = useState<{id: string, bookingNumber: string, destination: string, date: string} | null>(null);
  const [agencyId, setAgencyId] = useState<number | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();

  // Παίρνουμε το agency ID από το sessionStorage κατά την εκκίνηση
  useEffect(() => {
    const agencySession = sessionStorage.getItem('agency_session');
    if (agencySession) {
      const session = JSON.parse(agencySession);
      setAgencyId(session.agencyId);
      console.log('🔍 Setting agency ID from session:', session.agencyId);
    }
  }, []);

  // Φορτώνουμε όλες τις κρατήσεις από το API
  const { data, isLoading } = useQuery({
    queryKey: ['/api/agency-bookings', agencyId],
    queryFn: async () => {
      if (!agencyId) return [];
      
      console.log('🔍 Fetching bookings for agency:', agencyId);
      const response = await fetch(`/api/agency-bookings/${agencyId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch bookings');
      }
      const bookings = await response.json();
      console.log('📚 Received bookings:', bookings.length);
      return bookings;
    },
    enabled: !!agencyId, // Ενεργοποιείται μόνο αν υπάρχει agency ID
  });

  const { mutate: cancelBooking } = useMutation({
    mutationFn: async (bookingId: string) => {
      try {
        const response = await apiRequest(
          `/api/bookings/${bookingId}/cancel`,
          'POST',
          { bookingId }
        );
        return response;
      } catch (error) {
        console.error("Error cancelling booking:", error);
        throw error;
      }
    },
    onSuccess: () => {
      toast({
        title: "Η κράτηση ακυρώθηκε",
        description: "Η κράτηση ακυρώθηκε με επιτυχία.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings-dev'] });
    },
    onError: () => {
      toast({
        title: "Σφάλμα",
        description: "Δεν ήταν δυνατή η ακύρωση της κράτησης.",
        variant: "destructive",
      });
    }
  });

  const handleCancelBooking = (id: string) => {
    cancelBooking(id);
  };

  const filteredBookings = data
    ? (data as Booking[]).filter(booking => {
        // Αναζήτηση με βάση το επιλεγμένο τύπο αναζήτησης
        let matchesSearch = searchTerm === "";
        
        if (searchTerm !== "") {
          if (searchType === "bookingNumber") {
            matchesSearch = booking.bookingNumber.toLowerCase().includes(searchTerm.toLowerCase());
          } else if (searchType === "phone" && booking.passengers) {
            matchesSearch = booking.passengers.some((passenger: Passenger) => 
              passenger.phone.includes(searchTerm)
            );
          } else if (searchType === "name" && booking.passengers) {
            matchesSearch = booking.passengers.some((passenger: Passenger) => 
              passenger.fullName.toLowerCase().includes(searchTerm.toLowerCase())
            );
          }
        }

        // Φιλτράρισμα με βάση τον προορισμό
        const matchesDestination = destinationFilter === "all" || booking.destination === destinationFilter;
        
        // Φιλτράρισμα με βάση την ημερομηνία
        let matchesDate = true;
        if (dateFilter) {
          const bookingDate = new Date(booking.date);
          const filterDate = new Date(dateFilter);
          
          matchesDate = 
            bookingDate.getDate() === filterDate.getDate() &&
            bookingDate.getMonth() === filterDate.getMonth() &&
            bookingDate.getFullYear() === filterDate.getFullYear();
        }
        
        return matchesSearch && matchesDestination && matchesDate;
      })
    : [];

  const pageSize = 10;
  const totalPages = Math.ceil(filteredBookings?.length / pageSize) || 1;
  
  const paginatedBookings = filteredBookings?.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  ) || [];

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleSelectBooking = (booking: Booking) => {
    setSelectedBooking(booking);
  };

  const openTicketModal = (booking: Booking) => {
    setTicketModalOpen(true);
    setSelectedBookingForTickets({
      id: booking.id.toString(),
      bookingNumber: booking.bookingNumber,
      destination: booking.destination,
      date: booking.date,
    });
  };

  const printTickets = (booking: Booking) => {
    // Ανοίγουμε όλα τα εισιτήρια για εκτύπωση
    if (booking.passengers && booking.passengers.length > 0) {
      // Πρώτα αποθηκεύουμε τα δεδομένα στο localStorage
      localStorage.setItem('printTickets', JSON.stringify({
        booking: {
          bookingNumber: booking.bookingNumber,
          destination: booking.destination,
          date: booking.date,
          paymentStatus: booking.paymentStatus || "reserved",
          departureTime: booking.departureTime || "08:00"
        },
        passengers: booking.passengers
      }));
      
      // Στη συνέχεια ανοίγουμε την σελίδα εκτύπωσης σε νέο παράθυρο
      window.open('/print-tickets', '_blank');
    } else {
      toast({
        title: "Δεν βρέθηκαν επιβάτες",
        description: "Δεν υπάρχουν επιβάτες για την επιλεγμένη κράτηση.",
        variant: "destructive",
      });
    }
  };

  const viewTickets = (booking: Booking) => {
    openTicketModal(booking);
  };

  const getBookingStatusText = (status: string) => {
    switch(status) {
      case "confirmed": return "Επιβεβαιωμένη";
      case "pending": return "Σε εκκρεμότητα";
      case "cancelled": return "Ακυρωμένη";
      default: return status;
    }
  };

  const getPaymentStatusText = (status?: string) => {
    switch(status) {
      case "paid": return "Πληρωμένο";
      case "reserved": return "Κρατημένο";
      default: return "Άγνωστο";
    }
  };

  const renderBookingCards = () => {
    if (paginatedBookings.length === 0) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-500">Δεν βρέθηκαν κρατήσεις με τα επιλεγμένα κριτήρια.</p>
        </div>
      );
    }

    return paginatedBookings.map((booking: Booking) => (
      <Card key={booking.id} className="mb-4">
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-bold">{booking.bookingNumber}</h3>
              <p className="text-sm text-gray-500">
                {DESTINATIONS.find(d => d.id === booking.destination)?.name || booking.destination}
              </p>
            </div>
            <div className="flex flex-col items-end">
              <Badge variant="outline">
                {(() => {
                  // Αν είναι string ημερομηνία (YYYY-MM-DD), δημιουργούμε τοπική ημερομηνία
                  if (typeof booking.date === 'string' && booking.date.match(/^\d{4}-\d{2}-\d{2}$/)) {
                    const [year, month, day] = booking.date.split('-').map(Number);
                    const localDate = new Date(year, month - 1, day);
                    return localDate.toLocaleDateString('el-GR');
                  }
                  return new Date(booking.date).toLocaleDateString('el-GR');
                })()}
              </Badge>
              <span className="text-xs text-gray-500 mt-1">
                {booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('el-GR') : 'N/A'}
              </span>
            </div>
          </div>
          
          <div className="flex justify-between mb-2">
            <span className="text-sm">Επιβάτες: {booking.passengerCount}</span>
            <span className="font-medium">{booking.totalPrice}€</span>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div>
              <Badge variant={getStatusBadgeColor(booking.status)}>
                {getBookingStatusText(booking.status)}
              </Badge>
            </div>
            <div className="text-right">
              <Badge variant={getPaymentStatusBadgeColor(booking.paymentStatus)}>
                {getPaymentStatusText(booking.paymentStatus)}
              </Badge>
            </div>
          </div>
          
          <div className="flex space-x-2 justify-between">
            <Button 
              variant="outline" 
              size="sm"
              className="text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600"
              onClick={() => setSelectedBooking(booking)}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Ακύρωση
            </Button>
            
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => viewTickets(booking)}
              >
                <FileCheck className="h-4 w-4 mr-1" />
                Προβολή
              </Button>
              
              <Button 
                variant="default" 
                size="sm"
                onClick={() => printTickets(booking)}
              >
                <Printer className="h-4 w-4 mr-1" />
                Εκτύπωση
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    ));
  };

  const renderPagination = () => (
    <Pagination className="mt-6">
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious 
            onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
            className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
          />
        </PaginationItem>
        
        {Array.from({ length: totalPages }).map((_, index) => (
          <PaginationItem key={index}>
            <PaginationLink
              onClick={() => handlePageChange(index + 1)}
              isActive={currentPage === index + 1}
            >
              {index + 1}
            </PaginationLink>
          </PaginationItem>
        ))}
        
        <PaginationItem>
          <PaginationNext 
            onClick={() => currentPage < totalPages && handlePageChange(currentPage + 1)}
            className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );

  if (isLoading) {
    return (
      <div className="container mx-auto py-10">
        <div className="text-center">
          <p>Φόρτωση στοιχείων...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">Ιστορικό Κρατήσεων</h1>
          <p className="text-slate-600 text-lg">Διαχειριστείτε και παρακολουθήστε όλες τις κρατήσεις σας</p>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div className="text-slate-600 mb-4 md:mb-0">
            Σύνολο: <span className="font-semibold text-slate-800">{filteredBookings.length}</span> κρατήσεις
          </div>
        
          <div className="w-full md:w-auto flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4">
            <div className="flex w-full md:w-auto space-x-3">
              <Select value={searchType} onValueChange={(value: any) => setSearchType(value)}>
                <SelectTrigger className="w-[150px] border-blue-200 bg-white/80 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200">
                  <SelectValue placeholder="Αναζήτηση κατά" />
                </SelectTrigger>
                <SelectContent className="border-blue-200">
                  <SelectItem value="bookingNumber">Αρ. Κράτησης</SelectItem>
                  <SelectItem value="phone">Τηλέφωνο</SelectItem>
                  <SelectItem value="name">Όνομα</SelectItem>
                </SelectContent>
              </Select>
              
              <Input
                placeholder="Αναζήτηση..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full md:w-60 border-blue-200 bg-white/80 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
          
          <div className="flex w-full md:w-auto space-x-2">
            <Select value={destinationFilter} onValueChange={setDestinationFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Προορισμός" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Όλοι</SelectItem>
                {DESTINATIONS.map((destination) => (
                  <SelectItem key={destination.id} value={destination.id}>
                    {destination.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-[180px] justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFilter ? (
                    format(dateFilter, "PPP", { locale: el })
                  ) : (
                    <span>Επιλέξτε ημερομηνία</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={dateFilter || undefined}
                  onSelect={(date) => setDateFilter(date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {/* Mobile view */}
      {isMobile ? (
        <>
          {renderBookingCards()}
          {renderPagination()}
        </>
      ) : (
        <div className="rounded-md border">
          <div className="relative w-full overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-medium">Αρ. Κράτησης</TableHead>
                  <TableHead className="font-medium">Όνομα Επιβάτη</TableHead>
                  <TableHead className="font-medium">Προορισμός</TableHead>
                  <TableHead className="font-medium">Ημερομηνία</TableHead>
                  <TableHead className="font-medium">Ημ. Κράτησης</TableHead>
                  <TableHead className="font-medium">Επιβάτες</TableHead>
                  <TableHead className="font-medium">Συνολικό Κόστος</TableHead>
                  <TableHead className="font-medium">Κατάσταση</TableHead>
                  <TableHead className="font-medium">Πληρωμή</TableHead>
                  <TableHead className="text-right font-medium">Ενέργειες</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedBookings.map((booking) => (
                  <TableRow key={booking.id} className="hover:bg-muted/50">
                    <TableCell>{booking.bookingNumber}</TableCell>
                    <TableCell className="font-medium text-primary">
                      {'(Ο Επιβάτης θα εμφανιστεί μετά την προβολή εισιτηρίων)'}
                    </TableCell>
                    <TableCell>
                      {DESTINATIONS.find(d => d.id === booking.destination)?.name || booking.destination}
                    </TableCell>
                    <TableCell>{new Date(booking.date).toLocaleDateString('el-GR')}</TableCell>
                    <TableCell>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString('el-GR') : 'N/A'}</TableCell>
                    <TableCell>{booking.passengerCount}</TableCell>
                    <TableCell>{booking.totalPrice}€</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeColor(booking.status)}>
                        {getBookingStatusText(booking.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPaymentStatusBadgeColor(booking.paymentStatus)}>
                        {getPaymentStatusText(booking.paymentStatus)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Trash2 className="h-4 w-4 text-red-500" />
                              <span className="sr-only">Ακύρωση</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Ακύρωση κράτησης</AlertDialogTitle>
                              <AlertDialogDescription>
                                Είστε βέβαιοι ότι θέλετε να ακυρώσετε την κράτηση; Αυτή η ενέργεια δεν μπορεί να αναιρεθεί.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Άκυρο</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleCancelBooking(booking.id)} className="bg-red-500 hover:bg-red-600">
                                Ακύρωση κράτησης
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => viewTickets(booking)}
                        >
                          <FileCheck className="h-4 w-4" />
                          <span className="sr-only">Προβολή</span>
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => printTickets(booking)}
                        >
                          <Printer className="h-4 w-4" />
                          <span className="sr-only">Εκτύπωση</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
      
      {renderPagination()}
      
      {/* Παράθυρο διαλόγου ακύρωσης κράτησης */}
      <AlertDialog open={!!selectedBooking} onOpenChange={(open) => !open && setSelectedBooking(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ακύρωση κράτησης</AlertDialogTitle>
            <AlertDialogDescription>
              Είστε βέβαιοι ότι θέλετε να ακυρώσετε την κράτηση; Αυτή η ενέργεια δεν μπορεί να αναιρεθεί.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setSelectedBooking(null)}>Άκυρο</AlertDialogCancel>
            <AlertDialogAction 
              onClick={() => {
                if (selectedBooking) {
                  handleCancelBooking(selectedBooking.id);
                  setSelectedBooking(null);
                }
              }} 
              className="bg-red-500 hover:bg-red-600"
            >
              Ακύρωση κράτησης
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Προβολή εισιτηρίων */}
      {selectedBookingForTickets && (
        <TicketDetailsModal
          bookingId={selectedBookingForTickets.id}
          bookingNumber={selectedBookingForTickets.bookingNumber}
          destination={selectedBookingForTickets.destination}
          date={selectedBookingForTickets.date}
          open={ticketModalOpen}
          onClose={() => {
            setTicketModalOpen(false);
            setSelectedBookingForTickets(null);
          }}
        />
      )}
    </div>
  );
}