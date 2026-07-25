import { DESTINATIONS } from "../constants";

type TicketType = "regular" | "reduced" | "free";

interface Passenger {
  fullName: string;
  documentId: string;
  phone: string;
  email: string;
  ticketType: TicketType;
}

export function calculateTicketPrice(destinationId: string, ticketType: TicketType): number {
  const destination = DESTINATIONS.find(d => d.id === destinationId);
  if (!destination) return 0;
  
  switch (ticketType) {
    case "regular":
      return destination.regularPrice;
    case "reduced":
      return destination.reducedPrice;
    case "free":
      return destination.freePrice;
    default:
      return 0;
  }
}

export function calculateTotalPrice(destinationId: string, passengers: Passenger[]): number {
  if (!destinationId) return 0;
  
  return passengers.reduce((total, passenger) => {
    return total + calculateTicketPrice(destinationId, passenger.ticketType);
  }, 0);
}

export function summarizePassengersByTicketType(passengers: Passenger[]): {
  regular: number;
  reduced: number;
  free: number;
} {
  return passengers.reduce(
    (summary, passenger) => {
      switch (passenger.ticketType) {
        case "regular":
          summary.regular += 1;
          break;
        case "reduced":
          summary.reduced += 1;
          break;
        case "free":
          summary.free += 1;
          break;
      }
      return summary;
    },
    { regular: 0, reduced: 0, free: 0 }
  );
}
