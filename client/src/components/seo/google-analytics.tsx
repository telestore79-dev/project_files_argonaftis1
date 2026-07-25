import { useEffect } from 'react';

declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}

export function GoogleAnalytics() {
  useEffect(() => {
    // Google Analytics 4 tracking code
    const GA_TRACKING_ID = import.meta.env.VITE_GA_TRACKING_ID;
    
    if (GA_TRACKING_ID) {
      // Load Google Analytics script
      const script1 = document.createElement('script');
      script1.async = true;
      script1.src = `https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`;
      document.head.appendChild(script1);

      // Initialize gtag
      const script2 = document.createElement('script');
      script2.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${GA_TRACKING_ID}', {
          page_title: document.title,
          page_location: window.location.href
        });
      `;
      document.head.appendChild(script2);

      // Track page views
      window.gtag = function(...args) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(args);
      };
    }
  }, []);

  return null;
}

// Tracking functions for specific events
export const trackEvent = (eventName: string, parameters?: any) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, parameters);
  }
};

export const trackBookingCreated = (bookingData: any) => {
  trackEvent('booking_created', {
    event_category: 'Bookings',
    value: bookingData.totalPrice,
    currency: 'EUR',
    booking_id: bookingData.bookingNumber
  });
};

export const trackAgencyLogin = (agencyName: string) => {
  trackEvent('agency_login', {
    event_category: 'Authentication',
    agency_name: agencyName
  });
};

export const trackRouteSearch = (departure: string, destination: string) => {
  trackEvent('route_search', {
    event_category: 'Search',
    departure_location: departure,
    destination_location: destination
  });
};