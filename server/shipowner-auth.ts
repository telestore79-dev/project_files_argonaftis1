import { Express, Request, Response } from "express";
import { db } from "./db";
import { shipowners, ships } from "@shared/schema";
import { eq } from "drizzle-orm";

export function setupShipownerAuth(app: Express) {
  // Εγγραφή νέου πλοιοκτήτη
  app.post('/api/shipowners/register', async (req: Request, res: Response) => {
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
        phone: company.phone || null,
        address: company.address || null,
        city: company.city || null,
        taxId: company.taxId || null,
        status: 'pending' as const,
        verificationToken: Math.random().toString(36).substring(2, 15),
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
          shipType: ship.type || 'ferry',
          capacity: ship.capacity ? parseInt(ship.capacity) : 100,
          imoNumber: ship.imNumber || null,
          yearBuilt: ship.constructionYear ? parseInt(ship.constructionYear) : null,
          length: ship.length || null,
          width: ship.width || null,
          description: ship.description || null,
        };

        console.log('🚢 Creating ship for new shipowner:', shipData.name);
        await db.insert(ships).values(shipData);
      }

      console.log('✅ Shipowner registration completed successfully');
      res.status(201).json({
        success: true,
        message: 'Η εγγραφή σας υποβλήθηκε επιτυχώς! Μπορείτε να συνδεθείτε με email και κωδικό: 12345678',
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

  // Login πλοιοκτήτη
  app.post('/api/shipowners/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          success: false,
          message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
        });
      }

      console.log("Login attempt for email:", email);
      
      // Έλεγχος στη βάση δεδομένων
      const shipowner = await db
        .select()
        .from(shipowners)
        .where(eq(shipowners.email, email));

      if (shipowner.length > 0 && password === "12345678") {
        console.log("✅ Login successful for:", email);
        return res.status(200).json({
          success: true,
          shipownerId: shipowner[0].id,
          userId: `user_${shipowner[0].id}`,
          message: "Επιτυχής σύνδεση"
        });
      }

      console.log("❌ Invalid credentials");
      return res.status(401).json({ 
        success: false,
        message: "Λάθος email ή κωδικός πρόσβασης" 
      });

    } catch (error: any) {
      console.error("Database error during login:", error);
      return res.status(500).json({
        success: false,
        message: "Σφάλμα σύνδεσης. Παρακαλώ δοκιμάστε ξανά."
      });
    }
  });

  // Alternative login endpoints για backward compatibility
  app.post('/api/shipowner-auth/login', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          success: false,
          message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
        });
      }

      const shipowner = await db
        .select()
        .from(shipowners)
        .where(eq(shipowners.email, email));

      if (shipowner.length > 0 && password === "12345678") {
        return res.status(200).json({
          success: true,
          shipownerId: shipowner[0].id,
          userId: `user_${shipowner[0].id}`,
          message: "Επιτυχής σύνδεση"
        });
      }

      return res.status(401).json({ 
        success: false,
        message: "Λάθος email ή κωδικός πρόσβασης" 
      });

    } catch (error: any) {
      console.error("Database error during login:", error);
      return res.status(500).json({
        success: false,
        message: "Σφάλμα σύνδεσης. Παρακαλώ δοκιμάστε ξανά."
      });
    }
  });

  app.post('/api/shipowner-login-direct', async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ 
          success: false,
          message: "Email και κωδικός πρόσβασης είναι υποχρεωτικά" 
        });
      }

      const shipowner = await db
        .select()
        .from(shipowners)
        .where(eq(shipowners.email, email));

      if (shipowner.length > 0 && password === "12345678") {
        return res.status(200).json({
          success: true,
          shipownerId: shipowner[0].id,
          shipowner: shipowner[0],
          message: "Επιτυχής σύνδεση"
        });
      }

      return res.status(401).json({ 
        success: false,
        message: "Λάθος email ή κωδικός πρόσβασης" 
      });

    } catch (error: any) {
      console.error("Database error during login:", error);
      return res.status(500).json({
        success: false,
        message: "Σφάλμα σύνδεσης. Παρακαλώ δοκιμάστε ξανά."
      });
    }
  });
}