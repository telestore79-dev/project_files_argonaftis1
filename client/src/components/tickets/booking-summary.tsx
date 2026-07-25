import { Card, CardContent } from "@/components/ui/card";
import { formatDateForDisplay } from "@/lib/utils/dates";

interface Passenger {
  fullName: string;
  documentId: string;
  phone: string;
  email: string;
  ticketType: string;
}

interface TicketType {
  id: number;
  name: string;
  price: number;
  description?: string;
}

interface BookingSummaryProps {
  destination: string;
  date: Date | null;
  passengers: Passenger[];
  totalPrice: number;
  ticketTypes?: TicketType[];
  routeName?: string;
}

export function BookingSummary({ destination, date, passengers, totalPrice, ticketTypes = [], routeName }: BookingSummaryProps) {
  // Ομαδοποίηση επιβατών κατά τύπο εισιτηρίου
  const ticketSummary: { [key: string]: { count: number; ticketType: TicketType } } = {};
  
  passengers.forEach(passenger => {
    const ticket = ticketTypes.find(t => t.id.toString() === passenger.ticketType);
    if (ticket) {
      if (!ticketSummary[ticket.id]) {
        ticketSummary[ticket.id] = { count: 0, ticketType: ticket };
      }
      ticketSummary[ticket.id].count++;
    }
  });

  return (
    <Card>
      <CardContent className="pt-6">
        <h3 className="text-lg font-medium mb-3">Σύνοψη Κράτησης</h3>
        
        <div className="flex flex-col sm:flex-row justify-between py-2 border-b border-muted">
          <span>Προορισμός:</span>
          <span className="font-medium">{routeName || "-"}</span>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between py-2 border-b border-muted">
          <span>Ημερομηνία:</span>
          <span className="font-medium">{date ? formatDateForDisplay(date) : "-"}</span>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between py-2 border-b border-muted">
          <span>Αριθμός επιβατών:</span>
          <span className="font-medium">{passengers.length}</span>
        </div>
        
        {Object.values(ticketSummary).map(({ count, ticketType }) => (
          <div key={ticketType.id} className="flex flex-col sm:flex-row justify-between py-2 border-b border-muted">
            <span>{ticketType.name}:</span>
            <span className="font-medium">
              {count} x {(ticketType.price / 100).toFixed(2)}€ = {((count * ticketType.price) / 100).toFixed(2)}€
            </span>
          </div>
        ))}
        
        <div className="flex flex-col sm:flex-row justify-between py-3 text-lg font-medium">
          <span>Συνολικό κόστος:</span>
          <span className="text-primary">{totalPrice.toFixed(2)}€</span>
        </div>
      </CardContent>
    </Card>
  );
}
