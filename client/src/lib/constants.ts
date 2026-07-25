export const DESTINATIONS = [
  { 
    id: "skiathos", 
    name: "Σκιάθος", 
    regularPrice: 25, 
    reducedPrice: 12.5, 
    freePrice: 0,
    description: "Μονοήμερη εκδρομή Πευκί - Σκιάθος με επιστροφή"
  },
  { 
    id: "skopelos", 
    name: "Σκόπελος", 
    regularPrice: 30, 
    reducedPrice: 15, 
    freePrice: 0,
    description: "Μονοήμερη εκδρομή Πευκί - Σκόπελος με επιστροφή"
  },
  { 
    id: "alonnisos", 
    name: "Αλόννησος", 
    regularPrice: 35, 
    reducedPrice: 17.5, 
    freePrice: 0,
    description: "Μονοήμερη εκδρομή Πευκί - Αλόννησος με επιστροφή"
  },
  { 
    id: "cruise", 
    name: "Κρουαζιέρα", 
    regularPrice: 45, 
    reducedPrice: 22.5, 
    freePrice: 0,
    description: "Κρουαζιέρα" 
  },
];

export const TICKET_TYPES = [
  { id: "regular", name: "Κανονικό" },
  { id: "reduced", name: "Μειωμένο" },
  { id: "free", name: "Δωρεάν" },
];

export const MAX_SEATS = 255;
export const MAX_BOOKING_DAYS_AHEAD = 15;
export const MAX_PASSENGERS_PER_BOOKING = 10;
export const MAX_USERS_PER_AGENCY = 5;
