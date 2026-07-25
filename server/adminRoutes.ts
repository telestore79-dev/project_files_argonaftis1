import { Express, Request, Response } from "express";
import { storage } from "./storage";
import { securityService } from "./securityService";

export function registerAdminRoutes(app: Express) {
  // API endpoints για πραγματικά δεδομένα από τη βάση
  app.get('/api/owner/bookings-dev', async (req: Request, res: Response) => {
    try {
      const bookings = await storage.getAllBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των κρατήσεων" });
    }
  });

  app.get('/api/owner/agencies-dev', async (req: Request, res: Response) => {
    try {
      const agencies = await storage.getAllAgencies();
      res.json(agencies);
    } catch (error) {
      console.error("Error fetching agencies:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πρακτορείων" });
    }
  });

  app.get('/api/owner/users-dev', async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των χρηστών" });
    }
  });

  app.get('/api/owner/shipowners-dev', async (req: Request, res: Response) => {
    try {
      const shipowners = await storage.getAllShipowners();
      res.json(shipowners);
    } catch (error) {
      console.error("Error fetching shipowners:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πλοιοκτητών" });
    }
  });

  // API endpoints για διαχείριση πλοιοκτητών
  app.get('/api/shipowners/:id', async (req: Request, res: Response) => {
    try {
      const shipowner = await storage.getShipownerById(parseInt(req.params.id));
      if (!shipowner) {
        return res.status(404).json({ message: "Ο πλοιοκτήτης δεν βρέθηκε" });
      }
      res.json(shipowner);
    } catch (error) {
      console.error("Error fetching shipowner:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση του πλοιοκτήτη" });
    }
  });

  app.get('/api/ships/by-shipowner/:shipownerId', async (req: Request, res: Response) => {
    try {
      const ships = await storage.getShipsByShipownerId(parseInt(req.params.shipownerId));
      res.json(ships);
    } catch (error) {
      console.error("Error fetching ships:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πλοίων" });
    }
  });

  app.get('/api/routes/by-shipowner/:shipownerId', async (req: Request, res: Response) => {
    try {
      const ships = await storage.getShipsByShipownerId(parseInt(req.params.shipownerId));
      let allRoutes: any[] = [];
      
      for (const ship of ships) {
        const routes = await storage.getRoutesByShipId(ship.id);
        allRoutes = allRoutes.concat(routes);
      }
      
      res.json(allRoutes);
    } catch (error) {
      console.error("Error fetching routes:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των δρομολογίων" });
    }
  });

  app.get('/api/agencies/by-shipowner/:shipownerId', async (req: Request, res: Response) => {
    try {
      // Προς το παρόν επιστρέφουμε κενή λίστα καθώς δεν έχουμε ακόμη πρακτορεία
      res.json([]);
    } catch (error) {
      console.error("Error fetching agencies:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πρακτορείων" });
    }
  });

  // Update ship endpoint
  app.put('/api/ships/:id', async (req: Request, res: Response) => {
    try {
      const shipId = parseInt(req.params.id);
      const { name, capacity, description, isActive } = req.body;

      if (!shipId) {
        return res.status(400).json({ message: "Μη έγκυρο ID πλοίου" });
      }

      // Validation
      if (name && name.trim().length < 2) {
        return res.status(400).json({ message: "Το όνομα πλοίου πρέπει να έχει τουλάχιστον 2 χαρακτήρες" });
      }

      if (capacity && (capacity < 10 || capacity > 500)) {
        return res.status(400).json({ message: "Η χωρητικότητα πρέπει να είναι μεταξύ 10-500 θέσεων" });
      }

      // Use memory storage
      const { memoryStorage } = await import('./memory-storage');
      
      // Prepare updates object with only provided fields
      const updates: any = {};
      if (name !== undefined) updates.name = name.trim();
      if (capacity !== undefined) updates.capacity = parseInt(capacity);
      if (description !== undefined) updates.description = description?.trim() || null;
      if (isActive !== undefined) updates.isActive = Boolean(isActive);

      const updatedShip = await memoryStorage.updateShip(shipId, updates);

      res.json({
        success: true,
        ship: updatedShip,
        message: "Το πλοίο ενημερώθηκε επιτυχώς"
      });
    } catch (error) {
      console.error("Error updating ship:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ενημέρωση του πλοίου" });
    }
  });

  // Toggle ship status endpoint
  app.put('/api/ships/:id/toggle-status', async (req: Request, res: Response) => {
    try {
      const shipId = parseInt(req.params.id);

      if (!shipId) {
        return res.status(400).json({ message: "Μη έγκυρο ID πλοίου" });
      }

      // Use memory storage
      const { memoryStorage } = await import('./memory-storage');
      
      // Get current ship
      const currentShip = await memoryStorage.getShipById(shipId);
      if (!currentShip) {
        return res.status(404).json({ message: "Το πλοίο δεν βρέθηκε" });
      }

      // Toggle the status
      const updatedShip = await memoryStorage.updateShip(shipId, {
        isActive: !currentShip.isActive
      });

      res.json({
        success: true,
        ship: updatedShip,
        shipownerId: updatedShip.shipownerId,
        message: updatedShip.isActive ? "Το πλοίο ενεργοποιήθηκε" : "Το πλοίο απενεργοποιήθηκε"
      });
    } catch (error) {
      console.error("Error toggling ship status:", error);
      res.status(500).json({ message: "Σφάλμα κατά την αλλαγή κατάστασης του πλοίου" });
    }
  });

  // API endpoint για δημιουργία κωδικών εισόδου πλοιοκτήτη
  app.post('/api/admin/generate-credentials/:shipownerId', async (req: Request, res: Response) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      
      // Έλεγχος ότι ο πλοιοκτήτης υπάρχει
      const shipowner = await storage.getShipownerById(shipownerId);
      if (!shipowner) {
        return res.status(404).json({ message: "Ο πλοιοκτήτης δεν βρέθηκε" });
      }

      // Δημιουργία νέου verification token
      const verificationToken = securityService.generateVerificationToken();
      
      // Ενημέρωση του πλοιοκτήτη με το νέο token
      await storage.updateShipowner(shipownerId, {
        verificationToken: verificationToken,
        status: 'approved' // Εγκρίνουμε τον πλοιοκτήτη όταν δημιουργούμε κωδικούς
      });

      // Αποστολή email με τα νέα στοιχεία σύνδεσης
      const emailSent = await securityService.sendVerificationEmail(
        shipowner.email, 
        verificationToken, 
        shipowner.name
      );

      if (!emailSent) {
        return res.status(500).json({ 
          message: "Οι κωδικοί δημιουργήθηκαν αλλά υπήρξε πρόβλημα με την αποστολή email" 
        });
      }

      res.json({ 
        success: true, 
        message: "Οι νέοι κωδικοί εισόδου δημιουργήθηκαν και στάλθηκαν με επιτυχία",
        verificationToken: verificationToken
      });

    } catch (error) {
      console.error("Error generating credentials:", error);
      res.status(500).json({ message: "Σφάλμα κατά τη δημιουργία κωδικών εισόδου" });
    }
  });
}