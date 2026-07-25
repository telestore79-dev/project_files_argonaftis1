import { randomBytes } from 'crypto';
import { storage } from './storage';
import { sendEmail } from './emailNotifications';

// Rate limiting settings
const MAX_REGISTRATIONS_PER_IP = 5;
const RATE_LIMIT_WINDOW_HOURS = 24;
const VERIFICATION_TOKEN_EXPIRY_HOURS = 24;

export interface SecurityService {
  checkRateLimit(ipAddress: string, email?: string): Promise<boolean>;
  generateVerificationToken(): string;
  sendVerificationEmail(email: string, token: string, shipownerName: string): Promise<boolean>;
  verifyEmailToken(token: string): Promise<{ success: boolean; shipownerId?: number; error?: string }>;
  requestAdminApproval(shipownerId: number): Promise<boolean>;
  approveShipowner(shipownerId: number, adminEmail: string): Promise<boolean>;
  rejectShipowner(shipownerId: number, reason: string, adminEmail: string): Promise<boolean>;
}

class SecurityServiceImpl implements SecurityService {
  
  async checkRateLimit(ipAddress: string, email?: string): Promise<boolean> {
    const now = new Date();
    const windowStart = new Date(now.getTime() - (RATE_LIMIT_WINDOW_HOURS * 60 * 60 * 1000));
    
    try {
      // Έλεγχος για αυτό το IP στις τελευταίες 24 ώρες
      const attempts = await storage.getRegistrationAttempts(ipAddress, windowStart);
      
      if (attempts >= MAX_REGISTRATIONS_PER_IP) {
        // Ενημέρωση ότι το IP είναι blocked
        await storage.blockIP(ipAddress, new Date(now.getTime() + (24 * 60 * 60 * 1000)));
        return false;
      }
      
      // Καταγραφή της νέας προσπάθειας
      await storage.recordRegistrationAttempt(ipAddress, email);
      return true;
    } catch (error) {
      console.error('Rate limit check failed:', error);
      return false;
    }
  }

  generateVerificationToken(): string {
    return randomBytes(32).toString('hex');
  }

  async sendVerificationEmail(email: string, token: string, shipownerName: string): Promise<boolean> {
    const verificationUrl = `${process.env.FRONTEND_URL || 'https://your-domain.replit.app'}/verify-email?token=${token}`;
    
    const subject = "Επιβεβαίωση Email - AgencyBooking.gr";
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Καλώς ήρθατε στο AgencyBooking.gr!</h2>
        
        <p>Αγαπητέ/ή ${shipownerName},</p>
        
        <p>Σας ευχαριστούμε για την εγγραφή σας στην πλατφόρμα μας. Για να ολοκληρώσετε τη διαδικασία εγγραφής, παρακαλούμε επιβεβαιώστε την ηλεκτρονική σας διεύθυνση κάνοντας κλικ στον παρακάτω σύνδεσμο:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Επιβεβαίωση Email
          </a>
        </div>
        
        <p><strong>Σημαντικό:</strong> Ο σύνδεσμος ισχύει για 24 ώρες.</p>
        
        <p>Μετά την επιβεβαίωση του email σας, η αίτησή σας θα αποσταλεί για έγκριση από τη διοίκηση. Θα ενημερωθείτε με email για την κατάσταση της αίτησής σας.</p>
        
        <p>Εάν δεν έχετε κάνει εσείς αυτή την εγγραφή, παραβλέψτε αυτό το email.</p>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 12px;">
          AgencyBooking.gr - Σύστημα Διαχείρισης Κρατήσεων<br>
          Αυτό είναι αυτοματοποιημένο email, παρακαλούμε μην απαντήσετε.
        </p>
      </div>
    `;
    
    const text = `
Καλώς ήρθατε στο AgencyBooking.gr!

Αγαπητέ/ή ${shipownerName},

Για να ολοκληρώσετε την εγγραφή σας, επιβεβαιώστε το email σας:
${verificationUrl}

Ο σύνδεσμος ισχύει για 24 ώρες.

AgencyBooking.gr
    `;

    try {
      // Καταγραφή στη βάση δεδομένων
      await storage.logEmailVerification(email, token, ipAddress);
      
      // Αποστολή email
      return await sendEmail({
        to: email,
        subject,
        text,
        html
      });
    } catch (error) {
      console.error('Failed to send verification email:', error);
      return false;
    }
  }

  async verifyEmailToken(token: string): Promise<{ success: boolean; shipownerId?: number; error?: string }> {
    try {
      const verification = await storage.getEmailVerificationByToken(token);
      
      if (!verification) {
        return { success: false, error: 'Μη έγκυρος σύνδεσμος επιβεβαίωσης.' };
      }
      
      if (verification.expired || verification.verifiedAt) {
        return { success: false, error: 'Ο σύνδεσμος έχει ήδη χρησιμοποιηθεί ή έχει λήξει.' };
      }
      
      // Έλεγχος εάν έχει λήξει (24 ώρες)
      const now = new Date();
      const sentAt = new Date(verification.sentAt);
      const hoursElapsed = (now.getTime() - sentAt.getTime()) / (1000 * 60 * 60);
      
      if (hoursElapsed > VERIFICATION_TOKEN_EXPIRY_HOURS) {
        await storage.markEmailVerificationExpired(token);
        return { success: false, error: 'Ο σύνδεσμος έχει λήξει. Παρακαλούμε δοκιμάστε ξανά.' };
      }
      
      // Επιβεβαίωση του email
      await storage.markEmailVerified(verification.email, token);
      
      // Βρίσκουμε τον πλοιοκτήτη με αυτό το email
      const shipowner = await storage.getShipownerByEmail(verification.email);
      
      if (shipowner) {
        // Ενημέρωση κατάστασης σε "verified"
        await storage.updateShipownerStatus(shipowner.id, 'verified');
        
        // Αίτημα για έγκριση διαχειριστή
        await this.requestAdminApproval(shipowner.id);
        
        return { success: true, shipownerId: shipowner.id };
      }
      
      return { success: false, error: 'Δεν βρέθηκε λογαριασμός με αυτό το email.' };
      
    } catch (error) {
      console.error('Email verification failed:', error);
      return { success: false, error: 'Σφάλμα κατά την επιβεβαίωση. Παρακαλούμε δοκιμάστε ξανά.' };
    }
  }

  async requestAdminApproval(shipownerId: number): Promise<boolean> {
    try {
      const shipowner = await storage.getShipownerById(shipownerId);
      if (!shipowner) return false;
      
      // Δημιουργία notification για admin
      await storage.createAdminNotification({
        type: 'new_registration',
        shipownerId,
        title: 'Νέα αίτηση εγγραφής πλοιοκτήτη',
        message: `Ο/Η ${shipowner.name} (${shipowner.email}) έχει επιβεβαιώσει το email και περιμένει έγκριση.`,
        sent: false,
        emailSent: false
      });
      
      // Αποστολή email στον admin
      const adminEmail = process.env.ADMIN_EMAIL || 'pdapetros@gmail.com';
      const subject = "Νέα αίτηση εγγραφής πλοιοκτήτη - AgencyBooking.gr";
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">Νέα αίτηση εγγραφής</h2>
          
          <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3>Στοιχεία Πλοιοκτήτη:</h3>
            <p><strong>Όνομα:</strong> ${shipowner.name}</p>
            <p><strong>Email:</strong> ${shipowner.email}</p>
            <p><strong>Τηλέφωνο:</strong> ${shipowner.phone || 'Δεν δόθηκε'}</p>
            <p><strong>Πόλη:</strong> ${shipowner.city || 'Δεν δόθηκε'}</p>
            <p><strong>ΑΦΜ:</strong> ${shipowner.taxId || 'Δεν δόθηκε'}</p>
            <p><strong>Περιγραφή:</strong> ${shipowner.description || 'Δεν δόθηκε'}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'https://your-domain.replit.app'}/admin/shipowners" 
               style="background-color: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin-right: 10px;">
              Έγκριση Αίτησης
            </a>
            <a href="${process.env.FRONTEND_URL || 'https://your-domain.replit.app'}/admin/shipowners" 
               style="background-color: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Απόρριψη Αίτησης
            </a>
          </div>
          
          <p style="color: #666;">Συνδεθείτε στο διαχειριστικό περιβάλλον για να διαχειριστείτε την αίτηση.</p>
        </div>
      `;
      
      return await sendEmail({
        to: adminEmail,
        subject,
        html,
        text: `Νέα αίτηση εγγραφής από ${shipowner.name} (${shipowner.email})`
      });
      
    } catch (error) {
      console.error('Failed to request admin approval:', error);
      return false;
    }
  }

  async approveShipowner(shipownerId: number, adminEmail: string): Promise<boolean> {
    try {
      const shipowner = await storage.getShipownerById(shipownerId);
      if (!shipowner) return false;
      
      // Ενημέρωση κατάστασης
      await storage.updateShipownerApproval(shipownerId, true, adminEmail);
      await storage.updateShipownerStatus(shipownerId, 'approved');
      
      // Αποστολή email επιβεβαίωσης στον πλοιοκτήτη
      const subject = "Η αίτησή σας εγκρίθηκε! - AgencyBooking.gr";
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #16a34a;">Συγχαρητήρια! Η αίτησή σας εγκρίθηκε!</h2>
          
          <p>Αγαπητέ/ή ${shipowner.name},</p>
          
          <p>Είμαστε στην ευχάριστη θέση να σας ενημερώσουμε ότι η αίτησή σας για συμμετοχή στην πλατφόρμα AgencyBooking.gr έχει εγκριθεί!</p>
          
          <div style="background-color: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #0369a1;">Επόμενα βήματα:</h3>
            <ol>
              <li>Συνδεθείτε στο λογαριασμό σας</li>
              <li>Ολοκληρώστε τη διαμόρφωση των πλοίων σας</li>
              <li>Ορίστε τα δρομολόγια και τιμές</li>
              <li>Προσθέστε συνεργαζόμενα πρακτορεία</li>
            </ol>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'https://your-domain.replit.app'}/shipowner/login" 
               style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Σύνδεση στο Λογαριασμό
            </a>
          </div>
          
          <p>Για οποιαδήποτε απορία, μη διστάσετε να επικοινωνήσετε μαζί μας.</p>
          
          <p>Καλή αρχή!</p>
        </div>
      `;
      
      return await sendEmail({
        to: shipowner.email,
        subject,
        html,
        text: `Συγχαρητήρια ${shipowner.name}! Η αίτησή σας εγκρίθηκε. Συνδεθείτε στο λογαριασμό σας.`
      });
      
    } catch (error) {
      console.error('Failed to approve shipowner:', error);
      return false;
    }
  }

  async rejectShipowner(shipownerId: number, reason: string, adminEmail: string): Promise<boolean> {
    try {
      const shipowner = await storage.getShipownerById(shipownerId);
      if (!shipowner) return false;
      
      // Ενημέρωση κατάστασης
      await storage.updateShipownerRejection(shipownerId, reason, adminEmail);
      await storage.updateShipownerStatus(shipownerId, 'rejected');
      
      // Αποστολή email απόρριψης
      const subject = "Ενημέρωση για την αίτησή σας - AgencyBooking.gr";
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc2626;">Ενημέρωση για την αίτησή σας</h2>
          
          <p>Αγαπητέ/ή ${shipowner.name},</p>
          
          <p>Δυστυχώς, η αίτησή σας για συμμετοχή στην πλατφόρμα AgencyBooking.gr δεν μπόρεσε να εγκριθεί αυτή τη στιγμή.</p>
          
          <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
            <h3 style="color: #7f1d1d;">Λόγος απόρριψης:</h3>
            <p style="margin: 0;">${reason}</p>
          </div>
          
          <p>Εάν πιστεύετε ότι αυτή η απόφαση έχει ληφθεί κατά λάθος ή έχετε επιπλέον στοιχεία να παρουσιάσετε, μη διστάσετε να επικοινωνήσετε μαζί μας.</p>
          
          <p>Σας ευχαριστούμε για το ενδιαφέρον σας για την πλατφόρμα μας.</p>
        </div>
      `;
      
      return await sendEmail({
        to: shipowner.email,
        subject,
        html,
        text: `Η αίτησή σας δεν εγκρίθηκε. Λόγος: ${reason}`
      });
      
    } catch (error) {
      console.error('Failed to reject shipowner:', error);
      return false;
    }
  }
}

export const securityService = new SecurityServiceImpl();