import { Express, Request, Response } from "express";
import { isAuthenticated } from "./replitAuth";
import { storage } from "./storage";

// Middleware που ελέγχει αν ο χρήστης είναι ο διαχειριστής του πλοιοκτήτη
// Θεωρούμε ότι ο χρήστης με ID '1001' είναι ο διαχειριστής του πλοιοκτήτη
export const isOwnerAdmin = async (req: any, res: Response, next: any) => {
  try {
    const userId = req.user.claims.sub;
    // Έλεγχος αν ο χρήστης είναι ο διαχειριστής του πλοιοκτήτη
    if (userId !== '1001') {
      return res.status(403).json({ message: "Δεν έχετε δικαιώματα διαχειριστή πλοιοκτήτη" });
    }
    next();
  } catch (error) {
    console.error("Error checking owner admin:", error);
    res.status(500).json({ message: "Σφάλμα κατά τον έλεγχο δικαιωμάτων" });
  }
};

// Καταχώριση των διαδρομών (routes) για τον πλοιοκτήτη
export function registerOwnerRoutes(app: Express) {
  // Ειδικές διαδρομές για δοκιμή στο περιβάλλον ανάπτυξης
  if (process.env.NODE_ENV === 'development') {
    // Δοκιμαστικά δεδομένα για κρατήσεις
    app.get('/api/owner/bookings-dev', async (req: Request, res: Response) => {
      try {
        const testBookings = [
          {
            id: 1,
            bookingNumber: "ARG-123456-001",
            agencyId: 1,
            agencyName: "e-Argonaftis Α.Ε.",
            userId: "1001",
            userName: "Διαχειριστής Συστήματος",
            destination: "skiathos",
            date: new Date(Date.now() + 86400000).toISOString(),
            status: "confirmed",
            passengerCount: 3,
            createdAt: new Date().toISOString()
          },
          {
            id: 2,
            bookingNumber: "ARG-123457-002",
            agencyId: 2,
            agencyName: "Τουριστικό Γραφείο Α",
            userId: "1002",
            userName: "Χρήστης Δοκιμής",
            destination: "skopelos",
            date: new Date(Date.now() + 172800000).toISOString(),
            status: "pending",
            passengerCount: 2,
            createdAt: new Date().toISOString()
          }
        ];
        res.json(testBookings);
      } catch (error) {
        console.error("Error in test route:", error);
        res.status(500).json({ message: "Σφάλμα δοκιμής" });
      }
    });

    // Δοκιμαστικά δεδομένα για πρακτορεία
    app.get('/api/owner/agencies-dev', async (req: Request, res: Response) => {
      try {
        const testAgencies = [
          {
            id: 1,
            name: "e-Argonaftis Α.Ε.",
            email: "info@argonaftis.gr",
            createdAt: new Date().toISOString(),
            totalBookings: 5
          },
          {
            id: 2,
            name: "Τουριστικό Γραφείο Α",
            email: "info@agency-a.gr",
            createdAt: new Date().toISOString(),
            totalBookings: 3
          }
        ];
        res.json(testAgencies);
      } catch (error) {
        console.error("Error in test route:", error);
        res.status(500).json({ message: "Σφάλμα δοκιμής" });
      }
    });

    // Δοκιμαστικά δεδομένα για χρήστες
    app.get('/api/owner/users-dev', async (req: Request, res: Response) => {
      try {
        const testUsers = [
          {
            id: "1001",
            agencyId: 1,
            name: "Διαχειριστής Συστήματος",
            email: "admin@argonaftis.gr",
            role: "admin",
            status: "active",
            lastLogin: new Date().toISOString()
          },
          {
            id: "1002",
            agencyId: 2,
            name: "Χρήστης Δοκιμής",
            email: "user@agency-a.gr",
            role: "user",
            status: "active",
            lastLogin: new Date().toISOString()
          }
        ];
        res.json(testUsers);
      } catch (error) {
        console.error("Error in test route:", error);
        res.status(500).json({ message: "Σφάλμα δοκιμής" });
      }
    });
  }

  // Λήψη όλων των κρατήσεων για τον πλοιοκτήτη
  app.get('/api/owner/bookings', isAuthenticated, isOwnerAdmin, async (req: Request, res: Response) => {
    try {
      // Λήψη όλων των κρατήσεων από όλα τα πρακτορεία
      const allBookings = await storage.getAllBookings();
      
      // Για κάθε κράτηση, προσθέτουμε το όνομα του πρακτορείου και του χρήστη
      const bookingsWithDetails = await Promise.all(
        allBookings.map(async (booking) => {
          // Λήψη λεπτομερειών πρακτορείου
          const agency = await storage.getAgencyById(booking.agencyId);
          // Λήψη λεπτομερειών χρήστη
          const user = await storage.getUserById(booking.userId);
          
          return {
            ...booking,
            agencyName: agency?.name,
            userName: user?.name
          };
        })
      );
      
      res.json(bookingsWithDetails);
    } catch (error) {
      console.error("Error fetching bookings for owner:", error);
      res.status(500).json({ message: "Σφάλμα κατά τη λήψη των κρατήσεων" });
    }
  });
  
  // Λήψη όλων των πρακτορείων για τον πλοιοκτήτη
  app.get('/api/owner/agencies', isAuthenticated, isOwnerAdmin, async (req: Request, res: Response) => {
    try {
      const agencies = await storage.getAllAgencies();
      
      // Για κάθε πρακτορείο, προσθέτουμε τον αριθμό των κρατήσεων
      const agenciesWithBookings = await Promise.all(
        agencies.map(async (agency) => {
          const bookings = await storage.getBookingsByAgencyId(agency.id);
          return {
            ...agency,
            totalBookings: bookings.length
          };
        })
      );
      
      res.json(agenciesWithBookings);
    } catch (error) {
      console.error("Error fetching agencies for owner:", error);
      res.status(500).json({ message: "Σφάλμα κατά τη λήψη των πρακτορείων" });
    }
  });
  
  // Λήψη όλων των χρηστών για τον πλοιοκτήτη
  app.get('/api/owner/users', isAuthenticated, isOwnerAdmin, async (req: Request, res: Response) => {
    try {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users for owner:", error);
      res.status(500).json({ message: "Σφάλμα κατά τη λήψη των χρηστών" });
    }
  });
}