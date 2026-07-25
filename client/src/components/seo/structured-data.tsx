import { useEffect } from 'react';

interface StructuredDataProps {
  data: any;
}

export function StructuredData({ data }: StructuredDataProps) {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);

    return () => {
      // Cleanup script on unmount
      document.head.removeChild(script);
    };
  }, [data]);

  return null;
}

// Predefined structured data schemas
export const maritimeBookingSystemSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "E-Argonaftis",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web Browser",
  "description": "Ολοκληρωμένη πλατφόρμα διαχείρισης κρατήσεων πλοίων για πλοιοκτήτες και τουριστικά γραφεία στην Ελλάδα",
  "url": "https://e-argonaftis.com",
  "provider": {
    "@type": "Organization",
    "name": "E-Argonaftis",
    "sameAs": ["https://e-argonaftis.com"]
  },
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "EUR",
    "description": "Δωρεάν πρόσβαση στη βασική πλατφόρμα κρατήσεων"
  },
  "featureList": [
    "Διαχείριση κρατήσεων πλοίων",
    "Ηλεκτρονική έκδοση εισιτηρίων", 
    "Real-time διαθεσιμότητα δρομολογίων",
    "Διαχείριση επιβατών",
    "Αναφορές και στατιστικά",
    "API integration για τουριστικά γραφεία"
  ]
};

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "E-Argonaftis",
  "url": "https://e-argonaftis.com",
  "description": "Σύστημα κρατήσεων πλοίων για πλοιοκτήτες και τουριστικά γραφεία",
  "foundingDate": "2024",
  "knowsAbout": [
    "Maritime booking systems",
    "Ship ticket management", 
    "Travel agency solutions",
    "Ferry booking platforms"
  ],
  "serviceArea": {
    "@type": "Country",
    "name": "Greece"
  }
};