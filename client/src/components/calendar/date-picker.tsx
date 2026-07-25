import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerProps {
  date?: Date;
  onSelect: (date: Date) => void;
}

export function DatePicker({ date, onSelect }: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !date && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "PPP") : <span>Επιλέξτε ημερομηνία</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={date}
          onSelect={(date) => date && onSelect(date)}
          initialFocus
          disabled={(date) => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            // Απαγορεύουμε ημερομηνίες στο παρελθόν ή πάνω από 15 μέρες μπροστά
            const maxDate = new Date();
            maxDate.setDate(maxDate.getDate() + 15);
            return date < today || date > maxDate;
          }}
        />
      </PopoverContent>
    </Popover>
  )
}