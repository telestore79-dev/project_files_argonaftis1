import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { db, pool } from "./db";
import { sql, eq, or, and, desc, inArray } from "drizzle-orm";
import { agencyRouteAccess, agencies, shipRoutes, ships, bookings, ticketTypes, shipowners } from "../shared/schema";
import { notifyNewShipownerRegistration } from "./emailNotifications";

const routes = shipRoutes; // Alias για συμβατότητα

export async function registerRoutes(app: Express): Promise<Server> {
  console.log("=== REGISTERING ROUTES_FIXED ===");
  console.log("🔥 ROUTES_FIXED.TS IS LOADING!");
  
  // API endpoint για διαθεσιμότητα εισιτηρίων για το ημερολόγιο
  app.get('/api/availability-calendar/:shipId', async (req, res) => {
    try {
      const shipId = parseInt(req.params.shipId);
      const routeId = req.query.routeId ? parseInt(req.query.routeId) : null;
      console.log(`📅 Fetching availability calendar for ship: ${shipId}, route: ${routeId}`);

      // Παίρνουμε τα δρομολόγια για το πλοίο
      let routes = await db
        .select()
        .from(shipRoutes)
        .where(eq(shipRoutes.shipId, shipId));

      // Αν έχουμε συγκεκριμένο δρομολόγιο, φιλτράρουμε
      if (routeId) {
        routes = routes.filter(r => r.id === routeId);
        console.log(`🎯 Filtering calendar for specific route: ${routeId}`);
      }

      // Δημιουργούμε calendar data για τις επόμενες 30 ημέρες
      const calendarData: { [key: string]: number } = {};
      const today = new Date();
      
      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        const dateKey = date.toISOString().split('T')[0];
        
        // Έλεγχος αν η ημερομηνία έχει ενεργό δρομολόγιο
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
        
        let totalAvailable = 0;
        for (const route of routes) {
          if (route.isActive) {
            let operatingDays = [];
            try {
              operatingDays = typeof route.operatingDays === 'string' 
                ? JSON.parse(route.operatingDays) 
                : route.operatingDays || [];
            } catch {
              operatingDays = [];
            }
            
            if (operatingDays.includes(dayName)) {
              // Υπολογίζουμε τα κλεισμένα εισιτήρια για αυτή την ημερομηνία και δρομολόγιο
              const bookedTickets = await db
                .select({ count: sql<number>`count(*)` })
                .from(bookings)
                .where(sql`
                  DATE(date) = ${dateKey} 
                  AND status != 'cancelled'
                  AND ship_id = ${shipId}
                  ${routeId ? sql`AND route_id = ${routeId}` : sql``}
                `);
              
              const bookedCount = bookedTickets[0]?.count || 0;
              const routeCapacity = route.dailyCapacity || 0;
              console.log(`📊 Route ${route.id} (${route.name}) on ${dayName}: capacity=${routeCapacity}, booked=${bookedCount}`);
              const available = Math.max(0, routeCapacity - bookedCount);
              totalAvailable += available;
            }
          }
        }
        
        calendarData[dateKey] = totalAvailable;
      }

      res.json({
        success: true,
        calendarData,
        routes: routes.map(r => ({
          id: r.id,
          name: r.name,
          operatingDays: r.operatingDays,
          isActive: r.isActive,
          dailyCapacity: r.dailyCapacity
        }))
      });

    } catch (error) {
      console.error('❌ Error fetching availability calendar:', error);
      res.status(500).json({ 
        success: false,
        message: 'Σφάλμα κατά τη φόρτωση του ημερολογίου διαθεσιμότητας'
      });
    }
  });
  
  // Endpoint για ακύρωση κράτησης - ΠΡΩΤΟ ΑΠΟ ΟΛΑ
  app.put('/api/booking-cancel/:id', async (req, res) => {
    try {
      const bookingId = parseInt(req.params.id);
      console.log(`📋 CANCEL BOOKING: ${bookingId}`);
      
      res.setHeader('Content-Type', 'application/json');
      
      // Βρίσκουμε την κράτηση πρώτα για να πάρουμε τις πληροφορίες
      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ 
          success: false,
          message: 'Η κράτηση δεν βρέθηκε' 
        });
      }

      // Επαναφέρουμε τα εισιτήρια στο απόθεμα
      console.log(`🎫 Returning ${booking.passengers.length} tickets to inventory`);
      
      const updatedBooking = await storage.updateBookingStatus(bookingId, 'cancelled');
      
      console.log(`✅ Booking ${bookingId} cancelled successfully`);
      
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
  
  // DELETE endpoint για διαγραφή κράτησης
  app.delete('/api/bookings-dev/:id', async (req: any, res: any) => {
    try {
      const bookingId = parseInt(req.params.id);
      console.log(`🗑️ Attempting to delete booking: ${bookingId}`);
      
      res.setHeader('Content-Type', 'application/json');
      
      // Βρίσκουμε την κράτηση πρώτα για να πάρουμε τις πληροφορίες
      const booking = await storage.getBookingById(bookingId);
      if (!booking) {
        return res.status(404).json({ 
          success: false,
          message: 'Η κράτηση δεν βρέθηκε' 
        });
      }

      // Ακυρώνουμε την κράτηση (αλλάζουμε status σε cancelled)
      console.log(`🚫 Cancelling booking ${bookingId} - setting status to cancelled`);
      
      // Ακύρωση κράτησης με άμεση SQL εντολή για να βεβαιωθούμε ότι λειτουργεί
      await db.execute(sql`UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = ${bookingId}`);
      
      // Παίρνουμε την ενημερωμένη κράτηση
      const updatedBooking = await storage.getBookingById(bookingId);
      
      console.log(`✅ Booking ${bookingId} cancelled successfully - new status: ${updatedBooking?.status}`);
      
      res.json({ 
        success: true,
        booking: updatedBooking,
        message: 'Η κράτηση ακυρώθηκε επιτυχώς' 
      });
    } catch (error) {
      console.error('❌ Error deleting booking:', error);
      res.status(500).json({ 
        success: false,
        message: 'Σφάλμα κατά τη διαγραφή της κράτησης'
      });
    }
  });

  // GET endpoint για έλεγχο διαθεσιμότητας - ΝΕΟ ENDPOINT
  app.get('/api/availability-check', async (req: any, res: any) => {
    try {
      console.log('🔍 Checking availability with params:', req.query);
      
      const { destination, date } = req.query;
      
      if (!destination || !date) {
        return res.status(400).json({ 
          message: "Destination και date είναι υποχρεωτικά παράμετρα" 
        });
      }
      
      // Βρίσκουμε το δρομολόγιο
      const route = await storage.getRouteById(parseInt(destination));
      if (!route) {
        return res.status(404).json({ 
          message: "Το δρομολόγιο δεν βρέθηκε" 
        });
      }
      
      // Υπολογίζουμε τα κλεισμένα εισιτήρια για αυτή την ημερομηνία
      const bookedSeats = await storage.getBookedSeatCount(destination, new Date(date));
      console.log(`🎫 Found ${bookedSeats} booked seats for date ${date}`);
      
      // Υπολογίζουμε τα διαθέσιμα εισιτήρια
      const availableSeats = route.dailyCapacity - bookedSeats;
      console.log(`✅ Available seats: ${availableSeats} (capacity: ${route.dailyCapacity}, booked: ${bookedSeats})`);
      
      res.json({
        success: true,
        destination,
        date,
        availableSeats: Math.max(0, availableSeats), // Δεν επιτρέπουμε αρνητικούς αριθμούς
        totalCapacity: route.dailyCapacity,
        bookedSeats,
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
  app.post('/api/shipowner-auth/login', async (req: any, res: any) => {
    console.log("=== SHIPOWNER LOGIN ENDPOINT HIT ===");
    console.log("Request body:", req.body);
    
    res.setHeader('Content-Type', 'application/json');
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      console.log("Missing credentials");
      return res.status(400).json({ 
        success: false,
        message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
      });
    }

    console.log("Credentials provided - Email:", email);
    
    // Έλεγχος στη βάση δεδομένων για πραγματικό λογαριασμό
    try {
      const shipowner = await db
        .select()
        .from(shipowners)
        .where(eq(shipowners.email, email));

      if (shipowner.length > 0) {
        // Για απλότητα, χρησιμοποιούμε προσωρινό κωδικό 12345678
        // Σε παραγωγή θα έπρεπε να γίνει hash του κωδικού
        if (password === "12345678") {
          console.log("✅ Login successful for:", email);
          return res.status(200).json({
            success: true,
            shipownerId: shipowner[0].id,
            userId: `user_${shipowner[0].id}`,
            message: "Επιτυχής σύνδεση"
          });
        }
      }
    } catch (dbError) {
      console.error("Database error during login:", dbError);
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
    console.log("Request body:", req.body);
    
    res.setHeader('Content-Type', 'application/json');
    
    const { email, password } = req.body;
    
    if (!email || !password) {
      console.log("❌ Missing credentials");
      return res.status(400).json({ 
        success: false,
        message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
      });
    }

    console.log("📧 Credentials provided - Email:", email);
    
    try {
      // Έλεγχος στη βάση δεδομένων για πραγματικό λογαριασμό
      const shipowner = await db
        .select()
        .from(shipowners)
        .where(eq(shipowners.email, email));

      if (shipowner.length > 0 && password === "12345678") {
        console.log("🔍 Checking shipowner status in database...");
        
        // Έλεγχος κατάστασης πλοιοκτήτη από τη βάση
        const foundShipowner = shipowner[0];
        
        if (!shipowner) {
          console.log("❌ Shipowner not found in database");
          return res.status(401).json({ 
            success: false,
            message: "Λάθος email ή κωδικός πρόσβασης" 
          });
        }

        console.log("📊 Shipowner found - Status:", shipowner.status);
        
        // Έλεγχος κατάστασης πλοιοκτήτη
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
    } catch (error) {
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

  // Get single route by ID - for ticket generation
  app.get('/api/routes/:id', async (req: any, res: any) => {
    try {
      const routeId = parseInt(req.params.id);
      console.log("🗺️ Fetching route by ID:", routeId);
      
      const query = `
        SELECT * FROM routes 
        WHERE id = $1 AND is_active = true
      `;
      
      const result = await pool.query(query, [routeId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Δεν βρέθηκε το δρομολόγιο" });
      }

      const route = result.rows[0];
      console.log("📍 Found route:", route.name);
      res.json(route);
    } catch (error) {
      console.error("Error fetching route:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση του δρομολογίου" });
    }
  });

  // Get single ticket type by ID - for price information
  app.get('/api/ticket-types/:id', async (req: any, res: any) => {
    try {
      const ticketTypeId = parseInt(req.params.id);
      console.log("🎫 Fetching ticket type by ID:", ticketTypeId);
      
      const query = `
        SELECT * FROM ticket_types 
        WHERE id = $1 AND is_active = true
      `;
      
      const result = await pool.query(query, [ticketTypeId]);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Δεν βρέθηκε ο τύπος εισιτηρίου" });
      }

      const ticketType = result.rows[0];
      console.log("🏷️ Found ticket type:", ticketType.name, "- Price:", ticketType.price);
      res.json(ticketType);
    } catch (error) {
      console.error("Error fetching ticket type:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση του τύπου εισιτηρίου" });
    }
  });

  // Ships endpoint without parameter (uses session shipowner ID)
  app.get('/api/ships/by-shipowner', async (req: any, res: any) => {
    try {
      const shipownerId = req.session?.shipownerId;
      if (!shipownerId) {
        return res.status(401).json({ message: "Δεν έχετε συνδεθεί ως πλοιοκτήτης" });
      }
      console.log("📦 Fetching ships for shipowner (from session):", shipownerId);
      const ships = await storage.getShipsByShipownerId(shipownerId);
      console.log("🚢 Found ships:", ships.length);
      res.json(ships);
    } catch (error) {
      console.error("Error fetching ships:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πλοίων" });
    }
  });

  // Ships endpoint for shipowner data with parameter
  app.get('/api/ships/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("📦 Fetching ships for shipowner:", shipownerId);
      const ships = await storage.getShipsByShipownerId(shipownerId);
      console.log("🚢 Found ships:", ships.length);
      res.json(ships);
    } catch (error) {
      console.error("Error fetching ships:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των πλοίων" });
    }
  });

  // Routes endpoint for shipowner data
  app.get('/api/routes/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("🗺️ Fetching routes for shipowner:", shipownerId);
      const routes = await storage.getRoutesByShipownerId(shipownerId);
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

  // PATCH endpoint για ενημέρωση κατάστασης πρακτορείου
  app.patch('/api/agencies/:id', async (req: any, res: any) => {
    try {
      const agencyId = parseInt(req.params.id);
      const { isActive } = req.body;
      
      console.log(`🔄 Updating agency ${agencyId} status to:`, isActive);
      
      const updatedAgency = await storage.updateAgency(agencyId, { isActive });
      
      console.log(`✅ Agency ${agencyId} status updated successfully`);
      res.json(updatedAgency);
    } catch (error) {
      console.error("❌ Error updating agency status:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ενημέρωση της κατάστασης του πρακτορείου" });
    }
  });

  // PATCH endpoint για ενημέρωση κατάστασης δρομολογίου
  app.patch('/api/routes/:id', async (req: any, res: any) => {
    try {
      const routeId = parseInt(req.params.id);
      const { isActive } = req.body;
      
      console.log(`🔄 Updating route ${routeId} status to:`, isActive);
      
      const updatedRoute = await storage.updateRoute(routeId, { isActive });
      
      console.log(`✅ Route ${routeId} status updated successfully`);
      res.json(updatedRoute);
    } catch (error) {
      console.error("❌ Error updating route status:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ενημέρωση της κατάστασης του δρομολογίου" });
    }
  });

  // Ticket types endpoint for shipowner data
  app.get('/api/ticket-types/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("🎫 Fetching ticket types for shipowner:", shipownerId);
      const ticketTypes = await storage.getTicketTypesByShipownerId(shipownerId);
      console.log("🏷️ Found ticket types:", ticketTypes.length);
      res.json(ticketTypes);
    } catch (error) {
      console.error("Error fetching ticket types:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των τύπων εισιτηρίων" });
    }
  });

  // Bookings endpoint for shipowner data
  app.get('/api/bookings/by-shipowner/:shipownerId', async (req: any, res: any) => {
    try {
      const shipownerId = parseInt(req.params.shipownerId);
      console.log("📋 Fetching bookings for shipowner:", shipownerId);
      const bookings = await storage.getBookingsByShipownerId(shipownerId);
      console.log("📊 Found bookings:", bookings.length);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ανάκτηση των κρατήσεων" });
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
      
      // Get ship details
      const ship = await storage.getShipById(shipId);
      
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

  // API endpoint για δρομολόγια συγκεκριμένου πλοίου
  app.get('/api/routes/by-ship/:shipId', async (req: any, res: any) => {
    try {
      const shipId = parseInt(req.params.shipId);
      const agencyId = req.query.agencyId;
      
      const allRoutes = await storage.getRoutesByShipId(shipId);
      
      // Αν έχουμε agency ID, φιλτράρουμε βάσει δικαιωμάτων πρόσβασης
      if (agencyId) {
        console.log(`📋 Filtering routes for agency ${agencyId} on ship ${shipId}`);
        
        // Παίρνουμε τα δικαιώματα πρόσβασης του πρακτορείου απευθείας από τη βάση
        const accessRights = await db.select()
          .from(agencyRouteAccess)
          .where(eq(agencyRouteAccess.agencyId, parseInt(agencyId)));
        
        const accessibleRouteIds = accessRights
          .filter(access => access.isActive === true)
          .map(access => access.routeId);
        console.log(`🔐 Agency ${agencyId} has access to routes: ${accessibleRouteIds.join(', ')}`);
        
        // Φιλτράρουμε τα δρομολόγια βάσει πρόσβασης και ενεργότητας
        const accessibleRoutes = allRoutes.filter(route => 
          route.isActive === true && accessibleRouteIds.includes(route.id)
        );
        
        console.log(`📋 Ship ${shipId} - Total routes: ${allRoutes.length}, Accessible routes for agency: ${accessibleRoutes.length}`);
        res.json(accessibleRoutes);
      } else {
        // Χωρίς agency ID, επιστρέφουμε όλα τα ενεργά (για shipowner interface)
        const activeRoutes = allRoutes.filter(route => route.isActive === true);
        console.log(`📋 Ship ${shipId} - Total routes: ${allRoutes.length}, Active routes: ${activeRoutes.length}`);
        res.json(activeRoutes);
      }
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
      
      const newRoute = await storage.createRoute(routeData);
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
      
      // Έλεγχος διαθεσιμότητας ημέρας λειτουργίας
      const routeId = parseInt(bookingData.destination);
      const route = await storage.getRouteById(routeId);
      
      if (!route) {
        return res.status(404).json({ 
          message: 'Το δρομολόγιο δεν βρέθηκε' 
        });
      }
      
      // Έλεγχος αν η ημερομηνία είναι συμβατή με τις ημέρες λειτουργίας
      const bookingDate = new Date(bookingData.date);
      const dayName = bookingDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      
      let operatingDays = [];
      try {
        operatingDays = typeof route.operatingDays === 'string' 
          ? JSON.parse(route.operatingDays) 
          : route.operatingDays || [];
      } catch {
        operatingDays = [];
      }
      
      if (!operatingDays.includes(dayName)) {
        console.log(`❌ Booking rejected: Date ${bookingData.date} (${dayName}) not in operating days:`, operatingDays);
        return res.status(400).json({ 
          message: `Το δρομολόγιο δεν λειτουργεί την επιλεγμένη ημέρα (${dayName}). Διαθέσιμες ημέρες: ${operatingDays.join(', ')}` 
        });
      }
      
      // Παίρνουμε το agency ID από τα headers
      const sessionAgencyId = req.headers['x-agency-id'];
      console.log('🏢 Received x-agency-id header:', sessionAgencyId);
      const agencyId = sessionAgencyId ? parseInt(sessionAgencyId) : 5; // fallback για συμβατότητα
      console.log('🏢 Using agency ID:', agencyId);
      
      // Χρησιμοποιούμε τον υπάρχοντα username για το agency
      let userId = 'efi_user'; // fallback
      if (agencyId === 6) {
        userId = 'domi'; // το username του Domi travel
      }
      console.log('🏢 Using user ID:', userId);
      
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

  // PUT endpoint για ενημέρωση εισιτηρίων (για απενεργοποίηση/ενεργοποίηση)
  app.put('/api/ticket-types/:id', async (req: any, res: any) => {
    try {
      const ticketTypeId = parseInt(req.params.id);
      const { isActive } = req.body;
      
      console.log(`🔄 Updating ticket type ${ticketTypeId} isActive to:`, isActive);
      
      const updatedTicketType = await storage.updateTicketType(ticketTypeId, { isActive });
      
      console.log(`✅ Ticket type ${ticketTypeId} updated successfully`);
      res.json(updatedTicketType);
    } catch (error) {
      console.error("❌ Error updating ticket type:", error);
      res.status(500).json({ message: "Σφάλμα κατά την ενημέρωση του εισιτηρίου" });
    }
  });

  // POST endpoint για δημιουργία εισιτηρίων
  app.post('/api/ticket-types', async (req: any, res: any) => {
    try {
      console.log('🎫 Creating ticket type with data:', JSON.stringify(req.body, null, 2));
      
      const ticketType = req.body;
      
      // Μετατροπή τιμής από ευρώ σε cents αν δεν είναι ήδη
      if (ticketType.price && ticketType.price < 1000) {
        ticketType.price = Math.round(ticketType.price * 100);
      }
      
      console.log('🎫 Processed ticket type data:', JSON.stringify(ticketType, null, 2));
      
      const newTicketType = await storage.createTicketType(ticketType);
      console.log('✅ Created ticket type in DB:', JSON.stringify(newTicketType, null, 2));
      
      res.status(201).json(newTicketType);
    } catch (error) {
      console.error('❌ Error creating ticket type:', error);
      res.status(500).json({ message: 'Failed to create ticket type' });
    }
  });

  // DELETE endpoint για διαγραφή δρομολογίου με τα εισιτήριά του
  app.delete('/api/routes/:id', async (req: any, res: any) => {
    console.log("🔥 DELETE ROUTE ENDPOINT HIT!");
    console.log("Request params:", req.params);
    console.log("Request method:", req.method);
    console.log("Request URL:", req.url);
    try {
      const routeId = parseInt(req.params.id);
      console.log(`🗑️ Attempting to delete route ${routeId} and its tickets`);

      // Έλεγχος αν το δρομολόγιο υπάρχει πριν τη διαγραφή
      const existingRoute = await storage.getRouteById(routeId);
      if (!existingRoute) {
        console.log(`❌ Route ${routeId} not found`);
        return res.status(404).json({ 
          message: 'Το δρομολόγιο δεν βρέθηκε' 
        });
      }

      console.log(`✅ Found route: ${existingRoute.name}`);

      // Πρώτα διαγράφουμε όλα τα εισιτήρια αυτού του δρομολογίου
      console.log(`🎫 Deleting tickets for route ${routeId}...`);
      await storage.deleteTicketsByRouteId(routeId);
      console.log(`✅ Deleted tickets for route ${routeId}`);

      // Μετά διαγράφουμε το δρομολόγιο
      console.log(`🗺️ Deleting route ${routeId}...`);
      await storage.deleteRoute(routeId);
      console.log(`✅ Successfully deleted route ${routeId}`);

      res.json({ 
        success: true, 
        message: 'Το δρομολόγιο και τα εισιτήριά του διαγράφηκαν επιτυχώς' 
      });
    } catch (error) {
      console.error('❌ Error deleting route:', error);
      res.status(500).json({ 
        message: 'Σφάλμα κατά τη διαγραφή του δρομολογίου',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Endpoint για ιστορικό κρατήσεων (χωρίς authentication)
  app.get('/api/agency-bookings/:agencyId', async (req: any, res: any) => {
    try {
      const agencyId = parseInt(req.params.agencyId);
      console.log(`📚 Fetching booking history for agency ${agencyId}`);
      
      if (!agencyId || isNaN(agencyId)) {
        return res.status(400).json({ message: 'Μη έγκυρο Agency ID' });
      }
      
      const bookings = await storage.getBookingsByAgencyId(agencyId);
      console.log(`📚 Found bookings for agency ${agencyId}:`, bookings.length);
      
      res.json(bookings);
    } catch (error) {
      console.error('❌ Error fetching agency bookings:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη φόρτωση των κρατήσεων' });
    }
  });

  // Endpoint για ιστορικό κρατήσεων (παλιός - με headers)
  app.get('/api/bookings-dev', async (req: any, res: any) => {
    try {
      console.log('📚 Fetching booking history');
      
      // Παίρνουμε το agencyId από τα headers ή από το session
      let agencyId = req.headers['x-agency-id'];
      
      // Αν δεν υπάρχει στα headers, ελέγχουμε το session
      if (!agencyId && req.session?.user?.agencyId) {
        agencyId = req.session.user.agencyId;
        console.log('📚 Using agency ID from session:', agencyId);
      }
      
      let bookings;
      if (agencyId) {
        // Φιλτράρουμε τις κρατήσεις κατά πρακτορείο
        bookings = await storage.getBookingsByAgencyId(parseInt(agencyId));
        console.log(`📚 Found bookings for agency ${agencyId}:`, bookings.length);
      } else {
        // Fallback - όλες οι κρατήσεις (για admin)
        bookings = await storage.getAllBookings();
        console.log('📚 Found bookings:', bookings.length);
      }
      
      res.json(bookings);
    } catch (error) {
      console.error('❌ Error fetching bookings:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη φόρτωση των κρατήσεων' });
    }
  });

  // Endpoint για ακύρωση κράτησης - χρησιμοποιεί το path που λειτουργεί
  app.post('/api/bookings-dev', async (req: any, res: any) => {
    try {
      const { action, bookingId } = req.body;
      
      if (action === 'cancel' && bookingId) {
        console.log(`📋 CANCEL BOOKING: ${bookingId}`);
        
        // Βρίσκουμε την κράτηση πρώτα
        const booking = await storage.getBookingById(bookingId);
        if (!booking) {
          return res.status(404).json({ 
            success: false,
            message: 'Η κράτηση δεν βρέθηκε' 
          });
        }

        // Επαναφέρουμε τα εισιτήρια στο απόθεμα
        console.log(`🎫 Returning ${booking.passengers.length} tickets to inventory`);
        
        const updatedBooking = await storage.updateBookingStatus(bookingId, 'cancelled');
        
        console.log(`✅ Booking ${bookingId} cancelled successfully`);
        
        res.json({ 
          success: true,
          booking: updatedBooking,
          message: 'Η κράτηση ακυρώθηκε επιτυχώς' 
        });
      } else {
        res.status(400).json({ 
          success: false,
          message: 'Μη έγκυρη ενέργεια' 
        });
      }
    } catch (error) {
      console.error('❌ Error in bookings-dev POST:', error);
      res.status(500).json({ 
        success: false,
        message: 'Σφάλμα κατά την επεξεργασία της αίτησης',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Endpoint για όλα τα πλοία στο σύστημα (για επιλογή σε πρακτορεία)
  app.get('/api/ships', async (req: any, res: any) => {
    try {
      console.log('🚢 Fetching all ships in system');
      
      const allShips = await storage.getAllShips();
      
      console.log(`🚢 Found ${allShips.length} ships total`);
      
      res.json(allShips);
    } catch (error) {
      console.error('❌ Error fetching all ships:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη φόρτωση των πλοίων' });
    }
  });

  // API endpoints για διαχείριση πρόσβασης πρακτορείων σε δρομολόγια
  
  // GET - Λήψη πρόσβασης πρακτορείων για συγκεκριμένο δρομολόγιο
  app.get('/api/route-access/:routeId', async (req: any, res: any) => {
    try {
      const routeId = parseInt(req.params.routeId);
      console.log(`📋 Fetching agency access for route ${routeId}`);
      
      const result = await db.select({
        id: agencyRouteAccess.id,
        agencyId: agencyRouteAccess.agencyId,
        agencyName: agencies.name,
        canSellTickets: agencyRouteAccess.canSellTickets,
        canViewBookings: agencyRouteAccess.canViewBookings,
        canCancelBookings: agencyRouteAccess.canCancelBookings,
        canModifyBookings: agencyRouteAccess.canModifyBookings,
        canApplyDiscounts: agencyRouteAccess.canApplyDiscounts,
        maxDiscountPercent: agencyRouteAccess.maxDiscountPercent,
        isActive: agencyRouteAccess.isActive,
        notes: agencyRouteAccess.notes
      })
      .from(agencyRouteAccess)
      .leftJoin(agencies, eq(agencyRouteAccess.agencyId, agencies.id))
      .where(eq(agencyRouteAccess.routeId, routeId));
      
      res.json(result);
    } catch (error) {
      console.error('❌ Error fetching route access:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη φόρτωση των δικαιωμάτων πρόσβασης' });
    }
  });

  // GET - Λήψη δικαιωμάτων πρόσβασης για συγκεκριμένο πρακτορείο
  app.get('/api/route-access/agency/:agencyId', async (req: any, res: any) => {
    try {
      const agencyId = parseInt(req.params.agencyId);
      console.log(`🏢 Fetching route access for agency ${agencyId}`);
      
      const result = await db.select({
        id: agencyRouteAccess.id,
        routeId: agencyRouteAccess.routeId,
        agencyId: agencyRouteAccess.agencyId,
        canSellTickets: agencyRouteAccess.canSellTickets,
        canViewBookings: agencyRouteAccess.canViewBookings,
        canCancelBookings: agencyRouteAccess.canCancelBookings,
        canModifyBookings: agencyRouteAccess.canModifyBookings,
        canApplyDiscounts: agencyRouteAccess.canApplyDiscounts,
        maxDiscountPercent: agencyRouteAccess.maxDiscountPercent,
        isActive: agencyRouteAccess.isActive,
        notes: agencyRouteAccess.notes,
        routeName: shipRoutes.name
      })
      .from(agencyRouteAccess)
      .leftJoin(shipRoutes, eq(agencyRouteAccess.routeId, shipRoutes.id))
      .where(eq(agencyRouteAccess.agencyId, agencyId));
      
      res.json(result);
    } catch (error) {
      console.error('❌ Error fetching agency route access:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη φόρτωση των δικαιωμάτων πρακτορείου' });
    }
  });

  // POST - Χορήγηση πρόσβασης σε πρακτορείο για δρομολόγιο
  app.post('/api/route-access', async (req: any, res: any) => {
    try {
      console.log('🔐 Granting route access:', JSON.stringify(req.body, null, 2));
      
      const accessData = req.body;
      
      const newAccess = await db.insert(agencyRouteAccess).values({
        agencyId: accessData.agencyId,
        routeId: accessData.routeId,
        shipownerId: accessData.shipownerId,
        canSellTickets: accessData.canSellTickets ?? true,
        canViewBookings: accessData.canViewBookings ?? true,
        canCancelBookings: accessData.canCancelBookings ?? false,
        canModifyBookings: accessData.canModifyBookings ?? false,
        canApplyDiscounts: accessData.canApplyDiscounts ?? false,
        maxDiscountPercent: accessData.maxDiscountPercent ?? 0,
        grantedBy: accessData.grantedBy,
        notes: accessData.notes
      }).returning();
      
      console.log('✅ Route access granted successfully');
      res.status(201).json(newAccess[0]);
    } catch (error) {
      console.error('❌ Error granting route access:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη χορήγηση πρόσβασης' });
    }
  });

  // PUT - Ενημέρωση δικαιωμάτων πρόσβασης
  app.put('/api/route-access/:id', async (req: any, res: any) => {
    try {
      const accessId = parseInt(req.params.id);
      const updateData = req.body;
      
      console.log(`🔄 Updating route access ${accessId}:`, JSON.stringify(updateData, null, 2));
      
      const updatedAccess = await db.update(agencyRouteAccess)
        .set({
          ...updateData,
          updatedAt: new Date()
        })
        .where(eq(agencyRouteAccess.id, accessId))
        .returning();
      
      console.log('✅ Route access updated successfully');
      res.json(updatedAccess[0]);
    } catch (error) {
      console.error('❌ Error updating route access:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την ενημέρωση των δικαιωμάτων' });
    }
  });

  // DELETE - Αφαίρεση πρόσβασης
  app.delete('/api/route-access/:id', async (req: any, res: any) => {
    try {
      const accessId = parseInt(req.params.id);
      
      console.log(`🗑️ Removing route access ${accessId}`);
      
      await db.delete(agencyRouteAccess)
        .where(eq(agencyRouteAccess.id, accessId));
      
      console.log('✅ Route access removed successfully');
      res.json({ success: true });
    } catch (error) {
      console.error('❌ Error removing route access:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την αφαίρεση της πρόσβασης' });
    }
  });

  // PUT endpoint για απενεργοποίηση/ενεργοποίηση πλοιοκτήτη
  app.put('/api/shipowners/:id/toggle-status', async (req, res) => {
    try {
      const shipownerId = parseInt(req.params.id);
      
      if (isNaN(shipownerId)) {
        return res.status(400).json({ message: 'Μη έγκυρο ID πλοιοκτήτη' });
      }

      console.log(`🔄 Toggling status for shipowner ID: ${shipownerId}`);

      // Ανάκτηση τρέχουσας κατάστασης
      const currentShipowner = await db.select()
        .from(shipowners)
        .where(eq(shipowners.id, shipownerId))
        .limit(1);

      if (currentShipowner.length === 0) {
        return res.status(404).json({ message: 'Ο πλοιοκτήτης δεν βρέθηκε' });
      }

      const currentStatus = currentShipowner[0].status;
      const newStatus = currentStatus === 'approved' ? 'suspended' : 'approved';
      
      // Ενημέρωση κατάστασης
      await db.update(shipowners)
        .set({ status: newStatus })
        .where(eq(shipowners.id, shipownerId));

      console.log(`✅ Shipowner ${shipownerId} status changed to: ${newStatus}`);

      res.json({ 
        success: true, 
        message: `Ο πλοιοκτήτης ${newStatus === 'approved' ? 'ενεργοποιήθηκε' : 'απενεργοποιήθηκε'} επιτυχώς`,
        status: newStatus,
        shipownerId: shipownerId
      });
    } catch (error) {
      console.error('❌ Error toggling shipowner status:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την αλλαγή κατάστασης' });
    }
  });

  // PUT endpoint για απενεργοποίηση/ενεργοποίηση πλοίου
  app.put('/api/ships/:id/toggle-status', async (req, res) => {
    try {
      const shipId = parseInt(req.params.id);
      
      if (isNaN(shipId)) {
        return res.status(400).json({ message: 'Μη έγκυρο ID πλοίου' });
      }

      console.log(`🔄 Toggling status for ship ID: ${shipId}`);

      // Ανάκτηση τρέχουσας κατάστασης
      const currentShip = await db.select()
        .from(ships)
        .where(eq(ships.id, shipId))
        .limit(1);

      if (currentShip.length === 0) {
        return res.status(404).json({ message: 'Το πλοίο δεν βρέθηκε' });
      }

      const newStatus = !currentShip[0].isActive;
      
      // Ενημέρωση κατάστασης
      await db.update(ships)
        .set({ isActive: newStatus })
        .where(eq(ships.id, shipId));

      console.log(`✅ Ship ${shipId} status changed to: ${newStatus ? 'Ενεργό' : 'Ανενεργό'}`);

      res.json({ 
        success: true, 
        message: `Το πλοίο ${newStatus ? 'ενεργοποιήθηκε' : 'απενεργοποιήθηκε'} επιτυχώς`,
        isActive: newStatus,
        shipId: shipId,
        shipownerId: currentShip[0].shipownerId
      });
    } catch (error) {
      console.error('❌ Error toggling ship status:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την αλλαγή κατάστασης' });
    }
  });

  // DELETE endpoint για διαγραφή πλοίου από memory storage
  app.delete('/api/ships/:id', async (req: any, res: any) => {
    console.log(`🔥 DELETE SHIP ENDPOINT HIT!`);
    console.log(`Request params:`, req.params);
    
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

  // PUT endpoint για ενημέρωση δρομολογίου
  app.put('/api/routes/:id', async (req: any, res: any) => {
    try {
      const routeId = parseInt(req.params.id);
      
      if (isNaN(routeId)) {
        return res.status(400).json({ message: 'Μη έγκυρο ID δρομολογίου' });
      }

      console.log(`📋 Updating route with ID: ${routeId}`);
      console.log('📋 Update data:', JSON.stringify(req.body, null, 2));

      const routeData = req.body;

      // Ενημέρωση στη βάση δεδομένων
      const updatedRoute = await db.update(shipRoutes)
        .set({
          name: routeData.name,
          description: routeData.description,
          routeStops: routeData.routeStops,
          routeTimes: routeData.routeTimes,
          departureTime: routeData.departureTime,
          arrivalTime: routeData.arrivalTime,
          duration: parseInt(routeData.duration) || 480,
          operatingDays: routeData.operatingDays,
          dailyCapacity: routeData.dailyCapacity,
          isActive: routeData.isActive,
          updatedAt: new Date()
        })
        .where(eq(shipRoutes.id, routeId))
        .returning();

      if (updatedRoute.length === 0) {
        return res.status(404).json({ message: 'Το δρομολόγιο δεν βρέθηκε' });
      }

      console.log(`✅ Route ${routeId} updated successfully`);

      res.json({
        success: true,
        message: 'Το δρομολόγιο ενημερώθηκε επιτυχώς',
        route: updatedRoute[0]
      });
    } catch (error: any) {
      console.error('❌ Error updating route:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την ενημέρωση του δρομολογίου' });
    }
  });

  // Εγγραφή νέου πλοιοκτήτη
  app.post('/api/shipowners/register', async (req: any, res: any) => {
    try {
      console.log('📝 New shipowner registration request received');
      const { company, ship, package: selectedPackage, paymentMethod } = req.body;

      if (!company || !company.companyName || !company.email) {
        return res.status(400).json({ 
          message: 'Τα στοιχεία της εταιρείας είναι υποχρεωτικά' 
        });
      }

      // Έλεγχος αν υπάρχει ήδη πλοιοκτήτης με το ίδιο email
      const existingShipowner = await db
        .select()
        .from(shipowners)
        .where(eq(shipowners.email, company.email));

      if (existingShipowner.length > 0) {
        return res.status(409).json({ 
          message: 'Υπάρχει ήδη εγγραφή με αυτό το email' 
        });
      }

      // Δημιουργία νέου πλοιοκτήτη
      const shipownerData = {
        name: company.companyName,
        email: company.email,
        phone: company.phone || '',
        address: company.address || '',
        city: company.city || '',
        taxId: company.taxId || '',
        contactPerson: company.contactPerson || '',
        website: company.website || '',
        status: 'pending' as const,
        subscriptionPlan: selectedPackage || 'basic',
        paymentMethod: paymentMethod || '',
        verificationToken: Math.random().toString(36).substring(2, 15),
        // Προσθήκη προσωρινού κωδικού πρόσβασης
        loginCredentials: {
          username: company.email,
          password: '12345678' // Προσωρινός κωδικός που θα αλλάξει ο χρήστης
        }
      };

      console.log('📝 Creating new shipowner:', shipownerData.name);
      const [newShipowner] = await db
        .insert(shipowners)
        .values(shipownerData)
        .returning();

      // Αν υπάρχουν στοιχεία πλοίου, δημιουργούμε και το πλοίο
      if (ship && ship.name && newShipowner.id) {
        const shipData = {
          shipownerId: newShipowner.id,
          name: ship.name,
          type: ship.type || '',
          capacity: ship.capacity ? parseInt(ship.capacity) : 100,
          imNumber: ship.imNumber || '',
          constructionYear: ship.constructionYear ? parseInt(ship.constructionYear) : null,
          length: ship.length ? parseFloat(ship.length) : null,
          width: ship.width ? parseFloat(ship.width) : null,
          description: ship.description || ''
        };

        console.log('🚢 Creating ship for new shipowner:', shipData.name);
        await db.insert(ships).values(shipData);
      }

      console.log('✅ Shipowner registration completed successfully');
      res.status(201).json({
        success: true,
        message: 'Η εγγραφή σας υποβλήθηκε επιτυχώς! Μπορείτε να συνδεθείτε με τα στοιχεία που δώσατε.',
        shipownerId: newShipowner.id,
        verificationToken: newShipowner.verificationToken,
        loginInfo: {
          email: company.email,
          temporaryPassword: '12345678'
        }
      });

    } catch (error: any) {
      console.error('❌ Error during shipowner registration:', error);
      res.status(500).json({ 
        message: 'Σφάλμα κατά την εγγραφή. Παρακαλώ δοκιμάστε ξανά.',
        error: error.message
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}