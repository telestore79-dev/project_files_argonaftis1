import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface TimePickerGridProps {
  selectedTime?: string;
  onTimeSelect: (time: string) => void;
}

export function TimePickerGrid({ selectedTime, onTimeSelect }: TimePickerGridProps) {
  // Δημιουργία array με 24 ώρες
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  
  // Δημιουργία array με λεπτά κάθε 10 λεπτά
  const minutes = ['00', '10', '20', '30', '40', '50'];

  const currentHour = selectedTime ? selectedTime.split(':')[0] : '08';
  const currentMinute = selectedTime ? selectedTime.split(':')[1] : '00';

  const handleHourSelect = (hour: string) => {
    onTimeSelect(`${hour}:${currentMinute}`);
  };

  const handleMinuteSelect = (minute: string) => {
    onTimeSelect(`${currentHour}:${minute}`);
  };

  return (
    <div className="bg-blue-50/30 border border-blue-200 rounded-lg p-4 space-y-4">
      {/* Εμφάνιση επιλεγμένης ώρας */}
      <div className="text-center">
        <span className="text-xl font-bold text-blue-700 bg-white px-3 py-1 rounded border border-blue-300">
          {selectedTime || '08:00'}
        </span>
      </div>

      {/* Ώρες */}
      <div>
        <h3 className="text-xs font-medium text-gray-600 mb-2">Ώρες</h3>
        <div className="grid grid-cols-12 gap-1">
          {hours.map((hour) => (
            <Button
              key={hour}
              variant={currentHour === hour ? "default" : "outline"}
              size="sm"
              className={`h-8 text-xs p-0 ${
                currentHour === hour 
                  ? "bg-blue-600 hover:bg-blue-700 text-white" 
                  : "hover:bg-blue-50 border-blue-200"
              }`}
              onClick={() => handleHourSelect(hour)}
            >
              {hour}
            </Button>
          ))}
        </div>
      </div>

      {/* Λεπτά */}
      <div>
        <h3 className="text-xs font-medium text-gray-600 mb-2">Λεπτά</h3>
        <div className="grid grid-cols-6 gap-1">
          {minutes.map((minute) => (
            <Button
              key={minute}
              variant={currentMinute === minute ? "default" : "outline"}
              size="sm"
              className={`h-8 text-xs ${
                currentMinute === minute 
                  ? "bg-blue-600 hover:bg-blue-700 text-white" 
                  : "hover:bg-blue-50 border-blue-200"
              }`}
              onClick={() => handleMinuteSelect(minute)}
            >
              :{minute}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}