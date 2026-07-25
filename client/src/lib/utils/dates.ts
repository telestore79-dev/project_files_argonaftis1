import { MAX_BOOKING_DAYS_AHEAD } from "../constants";

export function getAvailableDates(): Date[] {
  const dates: Date[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  for (let i = 0; i < MAX_BOOKING_DAYS_AHEAD; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push(date);
  }
  
  return dates;
}

export function isDateAvailable(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + MAX_BOOKING_DAYS_AHEAD - 1);
  
  return date >= today && date <= maxDate;
}

export function formatDateForDisplay(date: Date | string | null): string {
  if (!date) return "";
  
  // Αν είναι string, το μετατρέπουμε σε Date
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  // Αν είναι string ημερομηνία (YYYY-MM-DD), δημιουργούμε τοπική ημερομηνία
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const [year, month, day] = date.split('-').map(Number);
    const localDate = new Date(year, month - 1, day);
    return localDate.toLocaleDateString('el-GR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }
  
  return dateObj.toLocaleDateString('el-GR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function formatDateForTicket(date: Date | string | null): string {
  if (!date) return "";
  
  // Αν είναι string ημερομηνία (YYYY-MM-DD), δημιουργούμε τοπική ημερομηνία
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const [year, month, day] = date.split('-').map(Number);
    const localDate = new Date(year, month - 1, day);
    return localDate.toLocaleDateString('el-GR');
  }
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('el-GR');
}
