import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { memoryStorage } from "./memory-storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { setupShipownerAuth } from "./shipowner-auth";
import { registerAdminApprovalRoutes } from "./adminApprovalRoutes";

// Simple rate limiting storage
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();

// Rate limiting function
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 5;
  
  const attempts = loginAttempts.get(ip);
  
  if (!attempts) {
    loginAttempts.set(ip, { count: 1, lastAttempt: now });
    return true;
  }
  
  // Reset if window has passed
  if (now - attempts.lastAttempt > windowMs) {
    loginAttempts.set(ip, { count: 1, lastAttempt: now });
    return true;
  }
  
  // Check if limit exceeded
  if (attempts.count >= maxAttempts) {
    return false;
  }
  
  // Increment attempt count
  attempts.count++;
  attempts.lastAttempt = now;
  return true;
}

export async function registerRoutes(app: Express): Promise<Server> {
  console.log("=== REGISTERING ROUTES_FIXED ===");
  console.log("🔥 ROUTES_FIXED.TS IS LOADING!");
  
  // GET endpoint για έλεγχο διαθεσιμότητας - ΠΡΩΤΑ ΑΠΟΛΑ
  app.get('/api/availability', (req: any, res: any) => {
    try {
      console.log('🔍 Checking availability with params:', req.query);
      
      const { destination, date } = req.query;
      
      if (!destination || !date) {
        return res.status(400).json({ 
          message: "Destination και date είναι υποχρεωτικά παράμετρα" 
        });
      }
      
      // Προσομοίωση ελέγχου διαθεσιμότητας
      const availableSeats = 50; // Προς το παρόν σταθερή τιμή
      
      res.json({
        success: true,
        destination,
        date,
        availableSeats,
        message: "Διαθεσιμότητα ελέγχθηκε επιτυχώς"
      });
    } catch (error) {
      console.error('❌ Error checking availability:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τον έλεγχο διαθεσιμότητας' });
    }
  });
  
  // Test endpoint για να επιβεβαιώσουμε ότι φορτώνεται σωστά
  app.post('/api/test-route-creation', (req: any, res: any) => {
    console.log("🧪 TEST ENDPOINT HIT - routes_fixed.ts is loaded!");
    res.json({ success: true, message: "routes_fixed.ts is working" });
  });
  
  // Shipowner Authentication - HIGHEST PRIORITY
  app.post('/api/shipowner-auth/login', (req: any, res: any) => {
    console.log("=== SHIPOWNER LOGIN ENDPOINT HIT ===");
    
    // Rate limiting check
    const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        success: false,
        message: "Πάρα πολλές προσπάθειες σύνδεσης. Δοκιμάστε ξανά σε 15 λεπτά."
      });
    }
    
    res.setHeader('Content-Type', 'application/json');
    
    const { email, password } = req.body;
    
    // Input validation
    if (!email || !password) {
      console.log("Missing credentials");
      return res.status(400).json({ 
        success: false,
        message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof email !== 'string' || !emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        message: "Μη έγκυρη μορφή email" 
      });
    }

    // Password length validation
    if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
      return res.status(400).json({ 
        success: false,
        message: "Μη έγκυρος κωδικός πρόσβασης" 
      });
    }

    console.log("Credentials provided - Email:", email);
    
    // Hardcoded check for gs@gs.gr / 12345678
    if (email === "gs@gs.gr" && password === "12345678") {
      console.log("✅ Login successful!");
      return res.status(200).json({
        success: true,
        shipownerId: 17,
        userId: "gs_user_17",
        message: "Επιτυχής σύνδεση"
      });
    }
    
    console.log("❌ Invalid credentials");
    return res.status(401).json({ 
      success: false,
      message: "Λάθος email ή κωδικός πρόσβασης" 
    });
  });

  // Direct shipowner login endpoint (same as above but different URL)
  app.post('/api/shipowner-login-direct', async (req: any, res: any) => {
    console.log("🔐 DIRECT SHIPOWNER LOGIN ENDPOINT HIT");
    
    // Rate limiting check
    const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        success: false,
        message: "Πάρα πολλές προσπάθειες σύνδεσης. Δοκιμάστε ξανά σε 15 λεπτά."
      });
    }
    
    res.setHeader('Content-Type', 'application/json');
    
    const { email, password } = req.body;
    
    // Input validation
    if (!email || !password) {
      console.log("❌ Missing credentials");
      return res.status(400).json({ 
        success: false,
        message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof email !== 'string' || !emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        message: "Μη έγκυρη μορφή email" 
      });
    }

    // Password length validation
    if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
      return res.status(400).json({ 
        success: false,
        message: "Μη έγκυρος κωδικός πρόσβασης" 
      });
    }

    console.log("📧 Credentials provided - Email:", email);
    
    try {
      // Import memory storage
      const { memoryStorage } = await import('./memory-storage');
      
      // Check credentials against memory storage
      if (email === "1@1.gr" && password === "12345678") {
        console.log("🔍 Checking shipowner in memory storage...");
        
        // Get shipowner from memory storage
        const shipowner = await memoryStorage.getShipownerByEmail(email);
        
        if (!shipowner) {
          console.log("❌ Shipowner not found in memory storage");
          return res.status(401).json({ 
            success: false,
            message: "Λάθος email ή κωδικός πρόσβασης" 
          });
        }

        console.log("📊 Shipowner found - Status:", shipowner.status);
        
        // Check shipowner status
        if (shipowner.status !== 'approved') {
          console.log("❌ Access denied - Shipowner status is:", shipowner.status);
          return res.status(403).json({ 
            success: false,
            message: "Ο λογαριασμός σας δεν είναι ενεργός. Επικοινωνήστε με τη διαχείριση." 
          });
        }

        console.log("✅ Login successful - Status approved!");
        return res.status(200).json({
          success: true,
          shipownerId: shipowner.id,
          shipowner: shipowner,
          userId: `user_${shipowner.id}`,
          message: "Επιτυχής σύνδεση"
        });
      }
      
      console.log("❌ Invalid credentials");
      return res.status(401).json({ 
        success: false,
        message: "Λάθος email ή κωδικός πρόσβασης" 
      });
    } catch (error: any) {
      console.error("❌ Login error:", error);
      return res.status(500).json({ 
        success: false,
        message: "Σφάλμα κατά τη σύνδεση" 
      });
    }
  });

  // Simple test endpoint 
  app.get('/api/test', (req: any, res: any) => {
    console.log("TEST ENDPOINT CALLED");
    res.json({ message: "Test successful", timestamp: new Date().toISOString() });
  });

  // Ships endpoint for shipowner data
  app.get('/api/ships/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("📦 Fetching ships for shipowner:", shipownerId);
      
      // Import and use memory storage
      const { memoryStorage } = await import('./memory-storage');
      const ships = await memoryStorage.getShipsByShipownerId(shipownerId);
      
      console.log("🚢 Found ships:", ships.length);
      res.json(ships);
    } catch (error: any) {
      console.error("Error fetching ships:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πλοίων" });
    }
  });

  // Routes endpoint for shipowner data
  app.get('/api/routes/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("🗺️ Fetching routes for shipowner:", shipownerId);
      // Use memory storage instead of database
      const { memoryStorage } = await import('./memory-storage');
      const routes = await memoryStorage.getRoutesByShipownerId(shipownerId);
      console.log("📍 Found routes:", routes.length);
      res.json(routes);
    } catch (error) {
      console.error("Error fetching routes:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των δρομολογίων" });
    }
  });

  // Agencies endpoint for shipowner data
  app.get('/api/agencies/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("🏢 Fetching agencies for shipowner:", shipownerId);
      const agencies = await storage.getAgenciesByShipownerId(shipownerId);
      console.log("🎯 Found agencies:", agencies.length);
      res.json(agencies);
    } catch (error) {
      console.error("Error fetching agencies:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πρακτορείων" });
    }
  });

  // Ticket types endpoint for shipowner data
  app.get('/api/ticket-types/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("🎫 Fetching ticket types for shipowner:", shipownerId);
      
      // Use memory storage instead of database
      const { memoryStorage } = await import('./memory-storage');
      const ticketTypes = await memoryStorage.getTicketTypesByShipownerId(shipownerId);
      
      console.log("🏷️ Found ticket types:", ticketTypes.length);
      res.json(ticketTypes);
    } catch (error) {
      console.error("Error fetching ticket types:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των τύπων εισιτηρίων" });
    }
  });

  // Auth routes (simplified for shipowner system)
  app.get('/api/auth/user', async (req: any, res) => {
    // For shipowner system, we don't use Replit auth
    res.status(401).json({ message: "User not authenticated" });
  });

  // Shipowner Authentication - FIXED VERSION
  app.post('/api/shipowner-auth/login', async (req: any, res: any) => {
    console.log("=== SHIPOWNER LOGIN REQUEST RECEIVED ===");
    console.log("Request body:", req.body);
    
    // Force JSON response
    res.setHeader('Content-Type', 'application/json');
    
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        console.log("Missing credentials");
        return res.status(400).json({ 
          success: false,
          message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
        });
      }

      console.log("Checking credentials for:", email);
      
      // Hardcoded check for gs@gs.gr / 12345678 for testing
      if (email === "gs@gs.gr" && password === "12345678") {
        console.log("Hardcoded login successful");
        return res.status(200).json({
          success: true,
          shipownerId: 17,
          userId: "gs_user_17",
          message: "Επιτυχής σύνδεση"
        });
      }
      
      console.log("Invalid credentials");
      return res.status(401).json({ 
        success: false,
        message: "Λάθος email ή κωδικός πρόσβασης" 
      });
      
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ 
        success: false,
        message: "Σφάλμα συστήματος" 
      });
    }
  });

  // Agency login endpoint
  app.post('/api/agency-login', async (req: any, res: any) => {
    console.log("🏢🏢🏢 AGENCY LOGIN REQUEST RECEIVED 🏢🏢🏢");
    console.log("Request headers:", req.headers);
    console.log("Request body:", JSON.stringify(req.body, null, 2));
    
    res.setHeader('Content-Type', 'application/json');
    
    try {
      let { username, password } = req.body;
      
      // Καθαρισμός κενών από τα στοιχεία σύνδεσης
      username = username?.trim();
      password = password?.trim();
      
      if (!username || !password) {
        console.log("Missing credentials");
        return res.status(400).json({ 
          success: false,
          message: "Απαιτούνται όνομα χρήστη και κωδικός πρόσβασης" 
        });
      }

      console.log("🔍 Searching for agency with credentials:", username);
      
      // Search in all agencies for matching credentials
      const agencies = await storage.getAllAgencies();
      console.log("📋 Found agencies:", agencies.length);
      
      let foundAgency = null;
      let shipId = null;
      
      for (const agency of agencies) {
        console.log(`🔍 Checking agency: ${agency.name}`);
        console.log(`   Primary: ${agency.username}/${agency.password} -> Ship: ${agency.shipId}`);
        console.log(`   Secondary: ${agency.username2}/${agency.password2} -> Ship: ${agency.shipId2}`);
        console.log(`   Tertiary: ${agency.username3}/${agency.password3} -> Ship: ${agency.shipId3}`);
        
        // Check primary credentials
        if (agency.username === username && agency.password === password && agency.shipId) {
          console.log("✅ MATCH: Primary credentials");
          foundAgency = agency;
          shipId = agency.shipId;
          break;
        }
        // Check secondary credentials
        if (agency.username2 === username && agency.password2 === password && agency.shipId2) {
          console.log("✅ MATCH: Secondary credentials");
          foundAgency = agency;
          shipId = agency.shipId2;
          break;
        }
        // Check tertiary credentials
        if (agency.username3 === username && agency.password3 === password && agency.shipId3) {
          console.log("✅ MATCH: Tertiary credentials");
          foundAgency = agency;
          shipId = agency.shipId3;
          break;
        }
      }
      
      if (!foundAgency || !shipId) {
        console.log("❌ No matching agency found");
        return res.status(401).json({ 
          success: false,
          message: "Λάθος στοιχεία σύνδεσης" 
        });
      }

      console.log("✅ Found agency:", foundAgency.name, "for ship:", shipId);
      
      // Get ship details and check if ship is active
      const ship = await storage.getShipById(shipId);
      
      if (!ship) {
        console.log("❌ Ship not found");
        return res.status(401).json({ 
          success: false,
          message: "Λάθος στοιχεία σύνδεσης" 
        });
      }

      // Check if ship is active
      if (!ship.isActive) {
        console.log("❌ Ship is inactive - Access denied");
        return res.status(403).json({ 
          success: false,
          message: "Το πλοίο δεν είναι ενεργό. Επικοινωνήστε με τη διαχείριση." 
        });
      }

      console.log("✅ Ship is active - Login successful");
      
      return res.json({
        success: true,
        agencyId: foundAgency.id,
        shipId: shipId,
        username: username,
        agencyName: foundAgency.name,
        shipName: ship?.name || "Unknown Ship",
        message: "Επιτυχής σύνδεση"
      });
      
    } catch (error) {
      console.error("Agency login error:", error);
      return res.status(500).json({ 
        success: false,
        message: "Σφάλμα συστήματος κατά τη σύνδεση" 
      });
    }
  });

  // Agencies endpoint
  app.get('/api/agencies/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const { shipownerId } = req.params;
      const agencies = await storage.getAllAgencies();
      res.json(agencies);
    } catch (error) {
      console.error('Error fetching agencies:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη λήψη πρακτορείων' });
    }
  });

  // API για δημιουργία πρακτορείου
  app.post('/api/agencies', async (req: any, res: any) => {
    console.log('=== CREATING AGENCY API CALL ===');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    try {
      const agencyData = req.body;
      
      // Καθαρισμός κενών από τα στοιχεία σύνδεσης
      if (agencyData.username) agencyData.username = agencyData.username.trim();
      if (agencyData.password) agencyData.password = agencyData.password.trim();
      if (agencyData.username2) agencyData.username2 = agencyData.username2.trim();
      if (agencyData.password2) agencyData.password2 = agencyData.password2.trim();
      if (agencyData.username3) agencyData.username3 = agencyData.username3.trim();
      if (agencyData.password3) agencyData.password3 = agencyData.password3.trim();
      
      // Δημιουργία πρακτορείου
      const newAgency = await storage.createAgency(agencyData);
      
      console.log('✅ SUCCESS: Agency created:', JSON.stringify(newAgency, null, 2));
      
      // Επιστροφή με status 200 για συμβατότητα
      res.status(200).json(newAgency);
    } catch (error) {
      console.error('❌ ERROR creating agency:', error);
      res.status(500).json({ 
        success: false,
        message: 'Σφάλμα κατά τη δημιουργία πρακτορείου',
        error: error.message 
      });
    }
  });

  // API για ενημέρωση πρακτορείου
  app.put('/api/agencies/:id', async (req: any, res: any) => {
    try {
      const { id } = req.params;
      const agencyData = req.body;
      
      console.log('=== UPDATING AGENCY ===');
      console.log('Agency ID:', id);
      console.log('Agency data:', JSON.stringify(agencyData, null, 2));
      
      // Ενημέρωση πρακτορείου
      const updatedAgency = await storage.updateAgency(parseInt(id), agencyData);
      
      console.log('Updated agency result:', JSON.stringify(updatedAgency, null, 2));
      
      res.status(200).json(updatedAgency);
    } catch (error) {
      console.error('Error updating agency:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την ενημέρωση πρακτορείου' });
    }
  });

  // API endpoint για συγκεκριμένο πλοίο
  app.get('/api/ships/:id', async (req: any, res: any) => {
    try {
      const shipId = parseInt(req.params.id);
      const ship = await storage.getShipById(shipId);
      if (ship) {
        res.json(ship);
      } else {
        res.status(404).json({ message: "Το πλοίο δεν βρέθηκε" });
      }
    } catch (error) {
      console.error("Error fetching ship:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση του πλοίου" });
    }
  });

  // API endpoint για όλα τα δρομολόγια (με memory storage)
  app.get('/api/routes', async (req: any, res: any) => {
    try {
      const { memoryStorage } = await import('./memory-storage');
      const routes = await memoryStorage.getAllRoutes();
      res.json(routes);
    } catch (error) {
      console.error("Error fetching routes:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των δρομολογίων" });
    }
  });

  // API endpoint για δρομολόγια συγκεκριμένου πλοίου
  app.get('/api/routes/by-ship/:shipId', async (req: any, res: any) => {
    try {
      const shipId = parseInt(req.params.shipId);
      const { memoryStorage } = await import('./memory-storage');
      const routes = await memoryStorage.getRoutesByShipId(shipId);
      res.json(routes);
    } catch (error) {
      console.error("Error fetching routes:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των δρομολογίων" });
    }
  });

  // API endpoint για τύπους εισιτηρίων πλοίου
  app.get('/api/ticket-types/by-ship/:shipId', async (req: any, res: any) => {
    try {
      const shipId = parseInt(req.params.shipId);
      // Φορτώνουμε τα tickets που ανήκουν στο συγκεκριμένο πλοίο
      const routes = await storage.getRoutesByShipId(shipId);
      let allTicketTypes: any[] = [];
      
      for (const route of routes) {
        const ticketTypes = await storage.getTicketTypesByRouteId(route.id);
        allTicketTypes = allTicketTypes.concat(ticketTypes);
      }
      
      res.json(allTicketTypes);
    } catch (error) {
      console.error("Error fetching ticket types:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των τύπων εισιτηρίων" });
    }
  });

  // API endpoint για δημιουργία δρομολογίου (FIXED VERSION)
  app.post('/api/create-route', async (req: any, res: any) => {
    console.log("🔥🔥🔥 ROUTES_FIXED ENDPOINT HIT! 🔥🔥🔥");
    console.log("🔥 Request method:", req.method);
    console.log("🔥 Request URL:", req.url);
    console.log("🔥 Request headers:", req.headers);
    try {
      console.log("📋 Creating route with data:", JSON.stringify(req.body, null, 2));
      
      // Εξαγωγή origin και destination από routeStops
      let origin = req.body.origin;
      let destination = req.body.destination;
      
      if (req.body.routeStops) {
        try {
          const stops = JSON.parse(req.body.routeStops);
          if (stops && stops.length >= 2) {
            origin = stops[0];
            destination = stops[stops.length - 1];
          }
        } catch (e) {
          console.log("Could not parse routeStops, using provided origin/destination");
        }
      }
      
      // Μετατροπή των δεδομένων στη σωστή μορφή
      const routeData = {
        shipId: parseInt(req.body.shipId),
        name: req.body.name,
        origin: origin,
        destination: destination,
        departureTime: req.body.departureTime,
        arrivalTime: req.body.arrivalTime || req.body.departureTime,
        duration: String(parseInt(req.body.duration) || 480),
        regularPrice: String(parseInt(req.body.regularPrice) || 3500),
        reducedPrice: String(parseInt(req.body.reducedPrice) || 2800),
        description: req.body.description || null,
        isActive: req.body.isActive !== undefined ? req.body.isActive : true,
        operatingDays: req.body.operatingDays || 'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday',
        dailyCapacity: parseInt(req.body.dailyCapacity) || 50,
        routeStops: req.body.routeStops,
        routeTimes: req.body.routeTimes
      };
      
      console.log("🔄 Converted route data:", JSON.stringify(routeData, null, 2));
      
      // Use memory storage instead of database
      const { memoryStorage } = await import('./memory-storage');
      const newRoute = await memoryStorage.createRoute(routeData);
      console.log("✅ Route created successfully:", JSON.stringify(newRoute, null, 2));
      
      res.json(newRoute);
      
    } catch (error) {
      console.error("❌ Error creating route:", error);
      res.status(500).json({ message: "Σφάλμα κατά τη δημιουργία του δρομολογίου", error: error.message });
    }
  });

  // POST endpoint για δημιουργία κράτησης εισιτηρίων
  app.post('/api/create-booking', async (req: any, res: any) => {
    try {
      console.log('📝 Creating booking with data:', JSON.stringify(req.body, null, 2));
      
      const bookingData = req.body;
      
      // Προσωρινά χρησιμοποιούμε σταθερά στοιχεία agency (ID: 5 για Efi Travel)
      const agencyId = 5;
      const userId = 'efi';
      
      // Δημιουργία αριθμού κράτησης
      const bookingNumber = `BK${Date.now()}`;
      
      // Δημιουργία κράτησης
      const booking = await storage.createBooking({
        agencyId: agencyId,
        userId: userId,
        shipId: parseInt(bookingData.shipId),
        routeId: parseInt(bookingData.destination), // destination είναι στην πραγματικότητα routeId
        destination: bookingData.destination,
        date: bookingData.date,
        status: "confirmed",
        paymentStatus: bookingData.paymentStatus || "reserved",
        departureTime: bookingData.departureTime,
        bookingNumber,
        passengers: bookingData.passengers
      });
      
      console.log('✅ Booking created successfully:', JSON.stringify(booking, null, 2));
      
      res.status(201).json({
        success: true,
        bookingNumber: booking.bookingNumber,
        id: booking.id,
        destination: booking.destination,
        date: booking.date,
        status: booking.status,
        paymentStatus: booking.paymentStatus
      });
    } catch (error) {
      console.error('❌ Error creating booking:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη δημιουργία της κράτησης' });
    }
  });

  // POST endpoint για δημιουργία εισιτηρίων με memory storage
  app.post('/api/ticket-types', async (req: any, res: any) => {
    try {
      console.log('🎫 Creating ticket type with data:', JSON.stringify(req.body, null, 2));
      
      const ticketType = req.body;
      
      // Μετατροπή τιμής από ευρώ σε cents αν δεν είναι ήδη
      if (ticketType.price && ticketType.price < 1000) {
        ticketType.price = Math.round(ticketType.price * 100);
      }
      
      // Μετατροπή shipId από string σε number
      if (ticketType.shipId && typeof ticketType.shipId === 'string') {
        ticketType.shipId = parseInt(ticketType.shipId);
      }
      
      console.log('🎫 Processed ticket type data:', JSON.stringify(ticketType, null, 2));
      
      // Use memory storage instead of database
      const { memoryStorage } = await import('./memory-storage');
      const newTicketType = await memoryStorage.createTicketType(ticketType);
      
      console.log('✅ Created ticket type in memory storage:', JSON.stringify(newTicketType, null, 2));
      
      res.status(201).json(newTicketType);
    } catch (error) {
      console.error('❌ Error creating ticket type:', error);
      res.status(500).json({ message: 'Failed to create ticket type' });
    }
  });

  // DELETE endpoint για διαγραφή δρομολογίου με memory storage
  app.delete('/api/routes/:id', async (req: any, res: any) => {
    console.log("🔥 DELETE ROUTE ENDPOINT HIT!");
    console.log("Request params:", req.params);
    try {
      const routeId = parseInt(req.params.id);
      console.log(`🗑️ Attempting to delete route ${routeId} from memory storage`);

      // Πραγματική διαγραφή δρομολογίου από memory storage
      const deleted = await memoryStorage.deleteRoute(routeId);
      
      if (!deleted) {
        console.log(`❌ Route ${routeId} not found for deletion`);
        return res.status(404).json({ 
          message: 'Το δρομολόγιο δεν βρέθηκε' 
        });
      }
      
      console.log(`✅ Route ${routeId} deleted successfully from memory storage`);

      res.json({ 
        success: true, 
        message: 'Το δρομολόγιο διαγράφηκε επιτυχώς' 
      });
    } catch (error) {
      console.error('❌ Error deleting route:', error);
      res.status(500).json({ 
        message: 'Σφάλμα κατά τη διαγραφή του δρομολογίου',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Endpoint για ακύρωση κράτησης
  app.post('/api/bookings/:id/cancel', async (req, res) => {
    try {
      const bookingId = parseInt(req.params.id);
      console.log(`📋 Attempting to cancel booking: ${bookingId}`);
      
      const updatedBooking = await storage.updateBookingStatus(bookingId, 'cancelled');
      
      res.json({ 
        success: true,
        booking: updatedBooking,
        message: 'Η κράτηση ακυρώθηκε επιτυχώς' 
      });
    } catch (error) {
      console.error('❌ Error cancelling booking:', error);
      res.status(500).json({ 
        success: false,
        message: 'Σφάλμα κατά την ακύρωση της κράτησης',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // POST endpoint για δημιουργία πλοίου
  app.post('/api/ships', async (req: any, res: any) => {
    try {
      console.log('🚢 Creating ship with data:', JSON.stringify(req.body, null, 2));
      
      res.setHeader('Content-Type', 'application/json');
      
      const shipData = req.body;
      
      // Validation
      if (!shipData.name || !shipData.capacity || !shipData.shipownerId) {
        return res.status(400).json({ 
          success: false,
          message: "Το όνομα, η χωρητικότητα και το ID πλοιοκτήτη είναι υποχρεωτικά" 
        });
      }

      // Import and use memory storage
      const { memoryStorage } = await import('./memory-storage');
      
      // Δημιουργία πλοίου με τα δεδομένα από τη μνήμη
      const newShip = await memoryStorage.createShip({
        shipownerId: parseInt(shipData.shipownerId),
        name: shipData.name,
        shipType: shipData.type || 'Ferry',
        capacity: parseInt(shipData.capacity),
        imoNumber: shipData.imoNumber || null,
        yearBuilt: shipData.yearBuilt ? parseInt(shipData.yearBuilt) : null,
        length: shipData.length || null,
        width: shipData.width || null,
        description: shipData.description || null
      });

      console.log('✅ Ship created successfully:', JSON.stringify(newShip, null, 2));
      
      res.status(201).json({
        success: true,
        ship: newShip,
        message: "Το πλοίο δημιουργήθηκε επιτυχώς"
      });

    } catch (error: any) {
      console.error('❌ Error creating ship:', error);
      res.status(500).json({ 
        success: false,
        message: 'Σφάλμα κατά τη δημιουργία του πλοίου',
        error: error.message 
      });
    }
  });

  // Εγγραφή νέου πλοιοκτήτη με status "pending"
  app.post('/api/shipowners/register', async (req: any, res: any) => {
    try {
      console.log('🚢 New shipowner registration request:', req.body);
      
      const { name, email, phone, address, city, taxId, description } = req.body;
      
      // Έλεγχος για υποχρεωτικά πεδία
      if (!name || !email) {
        return res.status(400).json({ 
          success: false,
          message: "Το όνομα και το email είναι υποχρεωτικά" 
        });
      }

      // Έλεγχος αν υπάρχει ήδη πλοιοκτήτης με αυτό το email
      const existingShipowner = await storage.getShipownerByEmail(email);
      if (existingShipowner) {
        return res.status(409).json({ 
          success: false,
          message: "Υπάρχει ήδη λογαριασμός με αυτό το email" 
        });
      }

      // Δημιουργία νέου πλοιοκτήτη με status "pending"
      const newShipowner = await storage.createShipowner({
        name,
        email,
        phone: phone || null,
        address: address || null,
        city: city || null,
        taxId: taxId || null,
        description: description || null,
        status: "pending", // Εκκρεμής έγκριση από admin
        emailVerified: false,
        isApproved: false
      });

      console.log('✅ Created new shipowner with pending status:', newShipowner.id);

      res.status(201).json({
        success: true,
        message: "Η εγγραφή σας υποβλήθηκε επιτυχώς! Θα ενημερωθείτε μέσω email όταν εγκριθεί από τον διαχειριστή.",
        shipownerId: newShipowner.id,
        status: "pending"
      });

    } catch (error) {
      console.error('❌ Error registering shipowner:', error);
      res.status(500).json({ 
        success: false,
        message: 'Σφάλμα κατά την εγγραφή. Παρακαλώ δοκιμάστε ξανά.' 
      });
    }
  });

  // Toggle ship status endpoint for memory storage compatibility
  app.put('/api/ships/:id/toggle-status', async (req: any, res: any) => {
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

  // DELETE endpoint για διαγραφή πλοίου από memory storage
  console.log('🔧 Registering DELETE /api/ships/:id endpoint...');
  app.delete('/api/ships/:id', async (req: any, res: any) => {
    console.log(`🔥 DELETE SHIP ENDPOINT HIT!`);
    console.log(`Request params:`, req.params);
    console.log(`Request method:`, req.method);
    console.log(`Request path:`, req.path);
    
    try {
      const shipId = parseInt(req.params.id);
      
      if (isNaN(shipId)) {
        console.log(`❌ Invalid ship ID: ${req.params.id}`);
        return res.status(400).json({ message: 'Μη έγκυρο ID πλοίου' });
      }

      console.log(`🗑️ Starting deletion process for ship ID: ${shipId} from memory storage`);

      // Import and use memory storage
      const { memoryStorage } = await import('./memory-storage');
      
      // Έλεγχος αν το πλοίο υπάρχει
      const ship = await memoryStorage.getShipById(shipId);
      if (!ship) {
        console.log(`❌ Ship ${shipId} not found in memory storage`);
        return res.status(404).json({ 
          message: 'Το πλοίο δεν βρέθηκε' 
        });
      }
      
      console.log(`✅ Found ship in memory storage: ${ship.name}`);
      
      // Πρώτα διαγράφουμε όλα τα δρομολόγια του πλοίου
      const shipRoutes = await memoryStorage.getRoutesByShipId(shipId);
      console.log(`📍 Found ${shipRoutes.length} routes to delete for ship ${shipId}`);
      
      for (const route of shipRoutes) {
        await memoryStorage.deleteRoute(route.id);
      }
      console.log(`✅ Deleted ${shipRoutes.length} routes for ship ${shipId}`);

      // Διαγράφουμε το πλοίο από memory storage
      const deleted = await memoryStorage.deleteShip(shipId);
      
      if (!deleted) {
        console.log(`❌ Failed to delete ship ${shipId} from memory storage`);
        return res.status(500).json({ 
          message: 'Αποτυχία διαγραφής πλοίου' 
        });
      }
      
      console.log(`✅ Successfully deleted ship ${shipId} from memory storage`);

      res.setHeader('Content-Type', 'application/json');
      res.json({ success: true, message: 'Το πλοίο διαγράφηκε επιτυχώς' });
    } catch (error) {
      console.error('❌ Error deleting ship:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη διαγραφή του πλοίου' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}