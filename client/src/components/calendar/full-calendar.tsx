import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { format, addDays, startOfDay, isSameDay } from "date-fns";
import { el } from "date-fns/locale";

interface FullCalendarProps {
  selectedDate?: Date;
  onDateSelect: (date: Date) => void;
  routeData?: any[];
  availabilityData?: { [key: string]: number };
}

export function FullCalendar({ 
  selectedDate, 
  onDateSelect, 
  routeData = [], 
  availabilityData = {} 
}: FullCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const today = startOfDay(new Date());

  // Δημιουργία array με 30 ημέρες από σήμερα
  const dates = Array.from({ length: 30 }, (_, i) => addDays(today, i));

  // Έλεγχος αν μια ημερομηνία έχει ενεργό δρομολόγιο
  const hasActiveRoute = (date: Date) => {
    // Χρησιμοποιούμε την αγγλική ημέρα για σύγκριση
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    
    return routeData.some(route => {
      if (!route.operatingDays || !route.isActive) return false;
      let operatingDays = [];
      try {
        operatingDays = typeof route.operatingDays === 'string' 
          ? JSON.parse(route.operatingDays) 
          : route.operatingDays;
      } catch {
        return false;
      }
      return operatingDays.includes(dayName);
    });
  };

  // Λήψη διαθέσιμων εισιτηρίων για μια ημερομηνία
  const getAvailableTickets = (date: Date) => {
    const dateKey = format(date, 'yyyy-MM-dd');
    return availabilityData[dateKey] || 0;
  };

  // Λήψη χρώματος βάσει διαθεσιμότητας
  const getDateColor = (date: Date) => {
    const hasRoute = hasActiveRoute(date);
    const availableTickets = getAvailableTickets(date);
    
    if (!hasRoute) {
      return "bg-red-100 border-red-300 text-red-700";
    }
    
    if (availableTickets > 20) {
      return "bg-green-100 border-green-300 text-green-700 hover:bg-green-200";
    } else if (availableTickets > 0) {
      return "bg-yellow-100 border-yellow-300 text-yellow-700 hover:bg-yellow-200";
    } else {
      return "bg-red-100 border-red-300 text-red-700";
    }
  };

  // Εμφάνιση dates σε γραμμές των 15 ημερών
  const rows = [];
  for (let i = 0; i < dates.length; i += 15) {
    rows.push(dates.slice(i, i + 15));
  }

  // Δημιουργία επικεφαλίδων βάσει των πραγματικών ημερομηνιών
  const generateWeekDayHeaders = () => {
    const dayNames = ['Κυρ', 'Δευ', 'Τρι', 'Τετ', 'Πεμ', 'Παρ', 'Σαβ'];
    const headers = [];
    
    // Παίρνουμε τις πρώτες 15 ημερομηνίες και βρίσκουμε την ημέρα της εβδομάδας
    for (let i = 0; i < 15 && i < dates.length; i++) {
      const dayOfWeek = dates[i].getDay(); // 0=Κυριακή, 1=Δευτέρα, ..., 6=Σάββατο
      headers.push(dayNames[dayOfWeek]);
    }
    
    return headers;
  };
  
  const weekDayHeaders = generateWeekDayHeaders();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-center">
          Διαθεσιμότητα Δρομολογίων - Επόμενες 30 Ημέρες
        </CardTitle>
        <div className="flex items-center justify-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
            <span>Διαθέσιμο</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
            <span>Περιορισμένη Διαθεσιμότητα</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-100 border border-red-300 rounded"></div>
            <span>Μη Διαθέσιμο</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Επικεφαλίδες ημερών */}
        <div className="grid grid-cols-15 gap-2 mb-4">
          {weekDayHeaders.map((day, index) => (
            <div key={index} className="text-center text-xs font-semibold text-gray-600 py-1 border-b border-gray-200">
              {day}
            </div>
          ))}
        </div>
        
        <div className="space-y-2">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="grid grid-cols-15 gap-2">
              {row.map((date, dayIndex) => {
                const isSelected = selectedDate && isSameDay(date, selectedDate);
                const isToday = isSameDay(date, today);
                const hasRoute = hasActiveRoute(date);
                const availableTickets = getAvailableTickets(date);
                const colorClass = getDateColor(date);
                
                return (
                  <Button
                    key={dayIndex}
                    variant="outline"
                    className={`
                      h-24 w-full p-1.5 flex flex-col items-center justify-center text-xs relative overflow-hidden
                      ${colorClass}
                      ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2 border-blue-500' : ''}
                      ${isToday && !isSelected ? 'font-bold border-2 border-gray-400' : ''}
                      ${hasRoute ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'}
                    `}
                    onClick={() => hasRoute && onDateSelect(date)}
                    disabled={!hasRoute}
                  >
                    <div className="flex flex-col items-center justify-center h-full space-y-0.5">
                      <div className="text-xs font-medium">
                        {format(date, 'MMM', { locale: el })}
                      </div>
                      <div className="text-sm font-bold">
                        {format(date, 'd', { locale: el })}
                      </div>
                      <div className="text-xs opacity-60">
                        {format(date, 'EEE', { locale: el })}
                      </div>
                      {hasRoute ? (
                        <>
                          <div className="text-xs leading-tight">
                            θέσεις
                          </div>
                          <div className="text-xs font-bold leading-tight">
                            {availableTickets > 0 ? `${availableTickets}` : 'Πλήρες'}
                          </div>
                        </>
                      ) : (
                        <div className="text-xs font-medium">
                          Μη Διαθέσιμο
                        </div>
                      )}
                    </div>
                  </Button>
                );
              })}
            </div>
          ))}
        </div>
        
        {/* Επιπλέον πληροφορίες */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            <strong>Οδηγίες:</strong> Κλικάρετε σε μια διαθέσιμη ημερομηνία (πράσινη/κίτρινη) για να επιλέξετε. 
            Οι αριθμοί δείχνουν τα διαθέσιμα εισιτήρια για κάθε ημερομηνία.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}