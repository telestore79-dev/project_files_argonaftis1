import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface PassengerNameCellProps {
  bookingId: number | string;
}

export function PassengerNameCell({ bookingId }: PassengerNameCellProps) {
  const [name, setName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPassengerName() {
      try {
        const response = await fetch(`/api/bookings-dev/${bookingId}`);
        if (response.ok) {
          const data = await response.json();
          
          if (data.passengers && data.passengers.length > 0) {
            setName(data.passengers[0].fullName);
          } else {
            setName("Χωρίς επιβάτη");
          }
        } else {
          setName("Σφάλμα φόρτωσης");
        }
      } catch (error) {
        console.error("Error fetching passenger name:", error);
        setName("Σφάλμα φόρτωσης");
      } finally {
        setLoading(false);
      }
    }

    fetchPassengerName();
  }, [bookingId]);

  if (loading) {
    return <Skeleton className="h-4 w-[120px]" />;
  }

  return (
    <span className="font-medium text-primary">
      {name}
    </span>
  );
}