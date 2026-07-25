import type { Express, Request, Response } from "express";
import { storage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import { sendEmail } from "./emailNotifications";

// Admin middleware - ελέγχει αν ο χρήστης είναι admin
export const isAdmin = async (req: any, res: Response, next: any) => {
  try {
    const userId = req.user?.claims?.sub;
    if (!userId) {
      return res.status(401).json({ message: "Μη εξουσιοδοτημένη πρόσβαση" });
    }

    // Ελέγχουμε αν ο χρήστης είναι admin
    const userEmail = (req.user as any)?.claims?.email;
    const adminEmails = ['admin@e-argonaftis.gr']; // Εξουσιοδοτημένοι διαχειριστές
    
    if (!adminEmails.includes(userEmail)) {
      return res.status(403).json({ message: "Δεν έχετε δικαιώματα διαχειριστή" });
    }

    next();
  } catch (error) {
    console.error("Error in admin middleware:", error);
    res.status(500).json({ message: "Σφάλμα ελέγχου δικαιωμάτων" });
  }
};

export function registerAdminApprovalRoutes(app: Express) {
  // Λήψη εκκρεμών εγγραφών
  app.get('/api/admin/pending-shipowners', isAuthenticated, isAdmin, async (req: Request, res: Response) => {
    try {
      const pendingShipowners = await storage.getPendingShipowners();
      res.json(pendingShipowners);
    } catch (error) {
      console.error("Error fetching pending shipowners:", error);
      res.status(500).json({ message: "Σφάλμα κατά τη λήψη εκκρεμών εγγραφών" });
    }
  });

  // Έγκριση πλοιοκτήτη
  app.post('/api/admin/approve-shipowner/:id', isAuthenticated, isAdmin, async (req: Request, res: Response) => {
    try {
      const shipownerId = parseInt(req.params.id);
      const adminEmail = (req.user as any)?.claims?.email;

      if (!adminEmail) {
        return res.status(400).json({ message: "Δεν βρέθηκε email διαχειριστή" });
      }

      // Λήψη των στοιχείων του πλοιοκτήτη πριν την έγκριση
      const shipowner = await storage.getShipownerById(shipownerId);
      if (!shipowner) {
        return res.status(404).json({ message: "Δεν βρέθηκε ο πλοιοκτήτης" });
      }

      // Έγκριση
      const approvedShipowner = await storage.approveShipowner(shipownerId, adminEmail);

      // Αποστολή email ειδοποίησης στον πλοιοκτήτη
      if (shipowner.email) {
        await sendApprovalEmail(shipowner.email, shipowner.name || 'Πλοιοκτήτης');
      }

      res.json({ 
        message: "Ο πλοιοκτήτης εγκρίθηκε επιτυχώς", 
        shipowner: approvedShipowner 
      });
    } catch (error) {
      console.error("Error approving shipowner:", error);
      res.status(500).json({ message: "Σφάλμα κατά την έγκριση του πλοιοκτήτη" });
    }
  });

  // Απόρριψη πλοιοκτήτη
  app.post('/api/admin/reject-shipowner/:id', isAuthenticated, isAdmin, async (req: Request, res: Response) => {
    try {
      const shipownerId = parseInt(req.params.id);
      const { reason } = req.body;
      const adminEmail = (req.user as any)?.claims?.email;

      if (!adminEmail) {
        return res.status(400).json({ message: "Δεν βρέθηκε email διαχειριστή" });
      }

      if (!reason) {
        return res.status(400).json({ message: "Απαιτείται λόγος απόρριψης" });
      }

      // Λήψη των στοιχείων του πλοιοκτήτη πριν την απόρριψη
      const shipowner = await storage.getShipownerById(shipownerId);
      if (!shipowner) {
        return res.status(404).json({ message: "Δεν βρέθηκε ο πλοιοκτήτης" });
      }

      // Απόρριψη
      const rejectedShipowner = await storage.rejectShipowner(shipownerId, reason, adminEmail);

      // Αποστολή email ειδοποίησης στον πλοιοκτήτη
      if (shipowner.email) {
        await sendRejectionEmail(shipowner.email, shipowner.name || 'Πλοιοκτήτης', reason);
      }

      res.json({ 
        message: "Ο πλοιοκτήτης απορρίφθηκε", 
        shipowner: rejectedShipowner 
      });
    } catch (error) {
      console.error("Error rejecting shipowner:", error);
      res.status(500).json({ message: "Σφάλμα κατά την απόρριψη του πλοιοκτήτη" });
    }
  });

  // Λήψη στατιστικών διαχείρισης
  app.get('/api/admin/approval-stats', isAuthenticated, isAdmin, async (req: Request, res: Response) => {
    try {
      const allShipowners = await storage.getAllShipowners();
      
      const stats = {
        total: allShipowners.length,
        pending: allShipowners.filter(s => s.status === 'pending').length,
        approved: allShipowners.filter(s => s.status === 'approved').length,
        rejected: allShipowners.filter(s => s.status === 'rejected').length,
        suspended: allShipowners.filter(s => s.status === 'suspended').length
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching approval stats:", error);
      res.status(500).json({ message: "Σφάλμα κατά τη λήψη στατιστικών" });
    }
  });
}

// Βοηθητικές συναρτήσεις για αποστολή email
async function sendApprovalEmail(email: string, companyName: string): Promise<void> {
  const subject = "Έγκριση Λογαριασμού - e-Argonaftis";
  const text = `
Αγαπητέ/ή ${companyName},

Χαιρόμαστε να σας ενημερώσουμε ότι ο λογαριασμός σας στην πλατφόρμα e-Argonaftis έχει εγκριθεί!

Μπορείτε τώρα να συνδεθείτε και να αρχίσετε να διαχειρίζεστε τα πλοία και τα δρομολόγιά σας.

Σύνδεση: https://e-argonaftis.gr

Καλώς ήρθατε στην οικογένεια του e-Argonaftis!

Με εκτίμηση,
Η ομάδα του e-Argonaftis
  `;

  try {
    await sendEmail(email, subject, text);
  } catch (error) {
    console.error("Error sending approval email:", error);
  }
}

async function sendRejectionEmail(email: string, companyName: string, reason: string): Promise<void> {
  const subject = "Απόρριψη Αίτησης Εγγραφής - e-Argonaftis";
  const text = `
Αγαπητέ/ή ${companyName},

Δυστυχώς, η αίτηση εγγραφής σας στην πλατφόρμα e-Argonaftis δεν μπόρεσε να εγκριθεί.

Λόγος απόρριψης: ${reason}

Εάν θεωρείτε ότι υπήρξε παρεξήγηση ή θέλετε να υποβάλετε νέα αίτηση, παρακαλώ επικοινωνήστε μαζί μας στο:
Email: info@e-argonaftis.gr
Τηλέφωνο: +30 6976646616

Με εκτίμηση,
Η ομάδα του e-Argonaftis
  `;

  try {
    await sendEmail(email, subject, text);
  } catch (error) {
    console.error("Error sending rejection email:", error);
  }
}