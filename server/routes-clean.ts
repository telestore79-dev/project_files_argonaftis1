import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { memoryStorage } from "./memory-storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      res.json({ id: userId, authenticated: true });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // === SHIPOWNER AUTHENTICATION ===
  
  // Εγγραφή νέου πλοιοκτήτη
  app.post('/api/shipowners/register', async (req, res) => {
    try {
      console.log('📝 New shipowner registration request received');
      const { company, ship, package: selectedPackage } = req.body;

      if (!company?.companyName || !company?.email) {
        return res.status(400).json({ 
          message: 'Τα στοιχεία της εταιρείας είναι υποχρεωτικά' 
        });
      }

      // Έλεγχος αν υπάρχει ήδη πλοιοκτήτης με το ίδιο email
      const existing = await memoryStorage.getShipownerByEmail(company.email);
      if (existing) {
        return res.status(409).json({ 
          message: 'Υπάρχει ήδη εγγραφή με αυτό το email' 
        });
      }

      // Δημιουργία νέου πλοιοκτήτη
      const newShipowner = await memoryStorage.createShipowner({
        name: company.companyName,
        email: company.email,
        phone: company.phone || undefined,
        address: company.address || undefined,
        city: company.city || undefined,
        taxId: company.taxId || undefined,
        status: 'approved',
        verificationToken: Math.random().toString(36).substring(2, 15),
      });

      // Δημιουργία πλοίου αν υπάρχουν στοιχεία
      if (ship?.name && newShipowner.id) {
        await memoryStorage.createShip({
          shipownerId: newShipowner.id,
          name: ship.name,
          shipType: ship.type || 'ferry',
          capacity: ship.capacity ? parseInt(ship.capacity) : 100,
          imoNumber: ship.imNumber || undefined,
          yearBuilt: ship.constructionYear ? parseInt(ship.constructionYear) : undefined,
          length: ship.length || undefined,
          width: ship.width || undefined,
          description: ship.description || undefined,
        });
      }

      console.log('✅ Shipowner registration completed successfully');
      res.status(201).json({
        success: true,
        message: 'Η εγγραφή σας υποβλήθηκε επιτυχώς! Μπορείτε να συνδεθείτε με email και κωδικό: 12345678',
        shipownerId: newShipowner.id,
        loginInfo: {
          email: company.email,
          temporaryPassword: '12345678'
        }
      });

    } catch (error: any) {
      console.error('❌ Error during shipowner registration:', error);
      res.status(500).json({ 
        message: 'Σφάλμα κατά την εγγραφή. Παρακαλώ δοκιμάστε ξανά.'
      });
    }
  });

  // Login πλοιοκτήτη - multiple endpoints for compatibility
  const handleShipownerLogin = async (req: any, res: any) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          success: false,
          message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
        });
      }

      const shipowner = await memoryStorage.getShipownerByEmail(email);

      if (shipowner && password === "12345678") {
        console.log("✅ Login successful for:", email);
        return res.status(200).json({
          success: true,
          shipownerId: shipowner.id,
          shipowner: shipowner,
          userId: `user_${shipowner.id}`,
          message: "Επιτυχής σύνδεση"
        });
      }

      return res.status(401).json({ 
        success: false,
        message: "Λάθος email ή κωδικός πρόσβασης" 
      });

    } catch (error: any) {
      console.error("Memory storage error during login:", error);
      return res.status(500).json({
        success: false,
        message: "Σφάλμα σύνδεσης. Παρακαλώ δοκιμάστε ξανά."
      });
    }
  };

  // Login endpoints
  app.post('/api/shipowners/login', handleShipownerLogin);
  app.post('/api/shipowner-auth/login', handleShipownerLogin);
  app.post('/api/shipowner-login-direct', handleShipownerLogin);

  // === BASIC API ENDPOINTS ===

  // Get all agencies (mock data)
  app.get('/api/agencies', async (req, res) => {
    res.json([]);
  });

  // Get all ships
  app.get('/api/ships', async (req, res) => {
    try {
      const allShips = memoryStorage.getAllShips();
      res.json(allShips);
    } catch (error) {
      console.error("Error fetching ships:", error);
      res.status(500).json({ message: "Error fetching ships" });
    }
  });

  // Get all shipowners (for debugging)
  app.get('/api/shipowners', async (req, res) => {
    try {
      const allShipowners = memoryStorage.getAllShipowners();
      res.json(allShipowners);
    } catch (error) {
      console.error("Error fetching shipowners:", error);
      res.status(500).json({ message: "Error fetching shipowners" });
    }
  });

  // Get bookings (mock data)
  app.get('/api/bookings', async (req, res) => {
    res.json([]);
  });

  const httpServer = createServer(app);
  return httpServer;
}