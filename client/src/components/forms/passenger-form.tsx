import { UseFormReturn } from "react-hook-form";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2, Plus } from "lucide-react";

interface TicketType {
  id: number;
  name: string;
  price: number;
  description?: string;
}

interface PassengerFormProps {
  form: UseFormReturn<any>;
  index: number;
  onRemove: () => void;
  destination: string;
  onAddPassenger: () => void;
  isLastPassenger: boolean;
  ticketTypes?: TicketType[];
}

export function PassengerForm({ 
  form, 
  index, 
  onRemove, 
  destination, 
  onAddPassenger, 
  isLastPassenger,
  ticketTypes = []
}: PassengerFormProps) {
  const ticketType = form.watch(`passengers.${index}.ticketType`);
  
  // Βρίσκουμε την τιμή από τα πραγματικά εισιτήρια
  const selectedTicket = ticketTypes.find(t => t.id.toString() === ticketType);
  const ticketPrice = selectedTicket ? selectedTicket.price / 100 : 0; // Μετατροπή από cents σε euros
  
  return (
    <Card className="mb-4 fade-in passenger-form-card" id={`passenger-form-${index}`}>
      <CardContent className="pt-4">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-medium text-base sm:text-lg">Επιβάτης #{index + 1}</h4>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRemove}
            className="text-destructive"
            aria-label="Αφαίρεση επιβάτη"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          <FormField
            control={form.control}
            name={`passengers.${index}.fullName`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ονοματεπώνυμο</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Ονοματεπώνυμο επιβάτη" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name={`passengers.${index}.documentId`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Αριθμός Ταυτότητας / Διαβατηρίου</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Αριθμός εγγράφου" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name={`passengers.${index}.birthDate`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ημερομηνία Γέννησης</FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="ΗΗ/ΜΜ/ΕΕΕΕ" 
                      type="date"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name={`passengers.${index}.gender`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Φύλο</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε φύλο" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="male">Άνδρας</SelectItem>
                      <SelectItem value="female">Γυναίκα</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name={`passengers.${index}.nationality`}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ιθαγένεια</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Επιλέξτε ιθαγένεια" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="GR">Ελληνική</SelectItem>
                      <SelectItem value="DE">Γερμανική</SelectItem>
                      <SelectItem value="FR">Γαλλική</SelectItem>
                      <SelectItem value="IT">Ιταλική</SelectItem>
                      <SelectItem value="UK">Βρετανική</SelectItem>
                      <SelectItem value="US">Αμερικανική</SelectItem>
                      <SelectItem value="RU">Ρωσική</SelectItem>
                      <SelectItem value="TR">Τουρκική</SelectItem>
                      <SelectItem value="BG">Βουλγαρική</SelectItem>
                      <SelectItem value="RO">Ρουμανική</SelectItem>
                      <SelectItem value="AL">Αλβανική</SelectItem>
                      <SelectItem value="MK">Βόρεια Μακεδονίας</SelectItem>
                      <SelectItem value="RS">Σερβική</SelectItem>
                      <SelectItem value="OTHER">Άλλη</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name={`passengers.${index}.ticketJourneyType`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Είδος Εισιτηρίου</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Επιλέξτε είδος εισιτηρίου" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="one_way">Απλή Διαδρομή</SelectItem>
                    <SelectItem value="round_trip">Με Επιστροφή</SelectItem>
                    <SelectItem value="open_date">Ανοιχτής Ημερομηνίας</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name={`passengers.${index}.phone`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Τηλέφωνο</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Τηλέφωνο επικοινωνίας" type="tel" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name={`passengers.${index}.email`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Email επικοινωνίας" type="email" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name={`passengers.${index}.ticketType`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-semibold text-slate-700">Τύπος Εισιτηρίου</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-2 border-blue-200 bg-blue-50/50 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 h-11 shadow-sm">
                      <SelectValue placeholder="Επιλέξτε τύπο εισιτηρίου" className="text-slate-600 font-medium" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="border-blue-200 shadow-lg">
                    {ticketTypes.map((type) => (
                      <SelectItem 
                        key={type.id} 
                        value={type.id.toString()}
                        className="hover:bg-blue-50 focus:bg-blue-50 cursor-pointer"
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-medium text-slate-700">{type.name}</span>
                          <span className="ml-3 font-bold text-blue-600">{(type.price / 100).toFixed(2)}€</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="mt-3 text-right text-muted-foreground text-sm">
          Κόστος: <span className="font-medium text-primary">{ticketPrice.toFixed(2)}€</span>
        </div>
      </CardContent>
      
      {/* Κουμπί προσθήκης επιβάτη μετά από κάθε κάρτα */}
      {isLastPassenger && (
        <CardFooter className="flex justify-center pt-0 pb-4">
          <Button 
            type="button" 
            variant="secondary" 
            size="sm" 
            onClick={onAddPassenger}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-1" />
            Προσθήκη Επιβάτη
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
