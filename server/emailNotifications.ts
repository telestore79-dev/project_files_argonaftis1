import { MailService } from '@sendgrid/mail';

// Email διαχειριστή για ειδοποιήσεις
const ADMIN_EMAIL = 'pdapetros@gmail.com';
const FROM_EMAIL = 'noreply@argonauts-booking.com'; // Προσωρινό - θα αλλάξει με το domain σας

let mailService: MailService | null = null;

// Αρχικοποίηση SendGrid (αν υπάρχει API key)
if (process.env.SENDGRID_API_KEY) {
  mailService = new MailService();
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
}

interface EmailNotification {
  subject: string;
  text: string;
  html?: string;
}

// Γενική συνάρτηση για αποστολή email
export async function sendEmail(to: string, subject: string, text: string, html?: string): Promise<boolean> {
  try {
    if (!mailService) {
      // Αν δεν υπάρχει SendGrid, εκτυπώνουμε στο console
      console.log('📧 EMAIL (SendGrid not configured):');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(`Message: ${text}`);
      return true;
    }

    const msg = {
      to: to,
      from: FROM_EMAIL,
      subject: subject,
      text: text,
      html: html || text
    };

    await mailService.send(msg);
    console.log(`📧 Email sent successfully to ${to}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return false;
  }
}

// Βοηθητική συνάρτηση για αποστολή email στον διαχειριστή
async function sendAdminNotification(notification: EmailNotification): Promise<boolean> {
  try {
    if (!mailService) {
      // Αν δεν υπάρχει SendGrid, εκτυπώνουμε στο console
      console.log('📧 EMAIL NOTIFICATION (SendGrid not configured):');
      console.log(`To: ${ADMIN_EMAIL}`);
      console.log(`Subject: ${notification.subject}`);
      console.log(`Message: ${notification.text}`);
      return true;
    }

    await mailService.send({
      to: ADMIN_EMAIL,
      from: FROM_EMAIL,
      subject: notification.subject,
      text: notification.text,
      html: notification.html || notification.text
    });

    console.log(`✅ Email sent to admin: ${notification.subject}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to send admin email:', error);
    return false;
  }
}

// Ειδοποίηση για νέα εγγραφή πλοιοκτήτη
export async function notifyNewShipownerRegistration(shipowner: any) {
  const notification: EmailNotification = {
    subject: `🚢 Νέα Εγγραφή Πλοιοκτήτη - ${shipowner.companyName}`,
    text: `
Νέος πλοιοκτήτης εγγράφηκε στο σύστημα:

Εταιρεία: ${shipowner.companyName}
Email: ${shipowner.email}
Τηλέφωνο: ${shipowner.phone}
Πακέτο: ${shipowner.subscriptionPackage.toUpperCase()}
Επιπλέον Πλοία: ${shipowner.additionalShips || 0}
Συνολική Τιμή: €${shipowner.totalPrice}

Κατάσταση: Αναμένει πληρωμή
Ημερομηνία Εγγραφής: ${new Date().toLocaleString('el-GR')}

Μπορείτε να δείτε λεπτομέρειες στο dashboard διαχειριστή.
    `,
    html: `
<h2>🚢 Νέα Εγγραφή Πλοιοκτήτη</h2>
<p><strong>Εταιρεία:</strong> ${shipowner.companyName}</p>
<p><strong>Email:</strong> ${shipowner.email}</p>
<p><strong>Τηλέφωνο:</strong> ${shipowner.phone}</p>
<p><strong>Πακέτο:</strong> <span style="background-color: #e3f2fd; padding: 2px 8px; border-radius: 4px;">${shipowner.subscriptionPackage.toUpperCase()}</span></p>
<p><strong>Επιπλέον Πλοία:</strong> ${shipowner.additionalShips || 0}</p>
<p><strong>Συνολική Τιμή:</strong> <span style="color: #2e7d32; font-weight: bold;">€${shipowner.totalPrice}</span></p>
<p><strong>Κατάσταση:</strong> <span style="color: #ff9800;">Αναμένει πληρωμή</span></p>
<p><strong>Ημερομηνία:</strong> ${new Date().toLocaleString('el-GR')}</p>
<hr>
<p><em>Μπορείτε να δείτε λεπτομέρειες στο dashboard διαχειριστή.</em></p>
    `
  };

  return await sendAdminNotification(notification);
}

// Ειδοποίηση για ολοκλήρωση πληρωμής
export async function notifyPaymentCompleted(shipowner: any, paymentMethod: string) {
  const notification: EmailNotification = {
    subject: `💳 Πληρωμή Ολοκληρώθηκε - ${shipowner.companyName}`,
    text: `
Η πληρωμή ολοκληρώθηκε για τον πλοιοκτήτη:

Εταιρεία: ${shipowner.companyName}
Email: ${shipowner.email}
Τρόπος Πληρωμής: ${paymentMethod === 'bank' ? 'Τραπεζική Κατάθεση' : 'Online Payment'}
Πακέτο: ${shipowner.subscriptionPackage.toUpperCase()}
Ποσό: €${shipowner.totalPrice}

Κατάσταση: Πληρωμένο - Αναμένει ρύθμιση λογαριασμού
Ημερομηνία Πληρωμής: ${new Date().toLocaleString('el-GR')}

Ο πλοιοκτήτης μπορεί τώρα να ρυθμίσει το λογαριασμό του.
    `,
    html: `
<h2>💳 Πληρωμή Ολοκληρώθηκε</h2>
<p><strong>Εταιρεία:</strong> ${shipowner.companyName}</p>
<p><strong>Email:</strong> ${shipowner.email}</p>
<p><strong>Τρόπος Πληρωμής:</strong> ${paymentMethod === 'bank' ? 'Τραπεζική Κατάθεση' : 'Online Payment'}</p>
<p><strong>Πακέτο:</strong> <span style="background-color: #e3f2fd; padding: 2px 8px; border-radius: 4px;">${shipowner.subscriptionPackage.toUpperCase()}</span></p>
<p><strong>Ποσό:</strong> <span style="color: #2e7d32; font-weight: bold;">€${shipowner.totalPrice}</span></p>
<p><strong>Κατάσταση:</strong> <span style="color: #4caf50;">Πληρωμένο</span></p>
<p><strong>Ημερομηνία:</strong> ${new Date().toLocaleString('el-GR')}</p>
<hr>
<p><em>Ο πλοιοκτήτης μπορεί τώρα να ρυθμίσει το λογαριασμό του.</em></p>
    `
  };

  return await sendAdminNotification(notification);
}

// Ειδοποίηση για ενεργοποίηση λογαριασμού
export async function notifyAccountActivated(shipowner: any, setupData: any) {
  const notification: EmailNotification = {
    subject: `🎯 Λογαριασμός Ενεργοποιήθηκε - ${shipowner.companyName}`,
    text: `
Ο λογαριασμός ενεργοποιήθηκε επιτυχώς:

Εταιρεία: ${shipowner.companyName}
Email: ${shipowner.email}
Πλοίο: ${setupData.shipName}
Χωρητικότητα: ${setupData.capacity} επιβάτες
Δρομολόγια: ${setupData.destinations.join(', ')}

Πρακτορείο: ${setupData.agencyName}
Email Πρακτορείου: ${setupData.agencyEmail}

Κατάσταση: ΕΝΕΡΓΟΣ
Ημερομηνία Ενεργοποίησης: ${new Date().toLocaleString('el-GR')}

Το σύστημα είναι έτοιμο για χρήση!
    `,
    html: `
<h2>🎯 Λογαριασμός Ενεργοποιήθηκε</h2>
<div style="background-color: #e8f5e8; padding: 15px; border-radius: 8px; border-left: 4px solid #4caf50;">
  <h3>Στοιχεία Πλοιοκτήτη</h3>
  <p><strong>Εταιρεία:</strong> ${shipowner.companyName}</p>
  <p><strong>Email:</strong> ${shipowner.email}</p>
</div>
<br>
<div style="background-color: #f3e5f5; padding: 15px; border-radius: 8px; border-left: 4px solid #9c27b0;">
  <h3>Στοιχεία Πλοίου</h3>
  <p><strong>Όνομα:</strong> ${setupData.shipName}</p>
  <p><strong>Χωρητικότητα:</strong> ${setupData.capacity} επιβάτες</p>
  <p><strong>Δρομολόγια:</strong> ${setupData.destinations.join(', ')}</p>
</div>
<br>
<div style="background-color: #e3f2fd; padding: 15px; border-radius: 8px; border-left: 4px solid #2196f3;">
  <h3>Πρακτορείο</h3>
  <p><strong>Όνομα:</strong> ${setupData.agencyName}</p>
  <p><strong>Email:</strong> ${setupData.agencyEmail}</p>
</div>
<br>
<p><strong>Κατάσταση:</strong> <span style="color: #4caf50; font-weight: bold;">ΕΝΕΡΓΟΣ</span></p>
<p><strong>Ημερομηνία:</strong> ${new Date().toLocaleString('el-GR')}</p>
<hr>
<p style="color: #2e7d32; font-weight: bold;">🚀 Το σύστημα είναι έτοιμο για χρήση!</p>
    `
  };

  return await sendAdminNotification(notification);
}

// Ειδοποίηση για νέο πρακτορείο
export async function notifyNewAgencyAdded(shipowner: any, agency: any) {
  const notification: EmailNotification = {
    subject: `🏢 Νέο Πρακτορείο Προστέθηκε - ${agency.name}`,
    text: `
Νέο πρακτορείο προστέθηκε στον πλοιοκτήτη ${shipowner.companyName}:

Πρακτορείο: ${agency.name}
Email: ${agency.email}
Τηλέφωνο: ${agency.phone}
Διεύθυνση: ${agency.address}, ${agency.city}
Υπεύθυνος: ${agency.contactPerson}
Μέγιστοι Χρήστες: ${agency.maxUsers}

Ημερομηνία: ${new Date().toLocaleString('el-GR')}
    `,
    html: `
<h2>🏢 Νέο Πρακτορείο Προστέθηκε</h2>
<p><strong>Πλοιοκτήτης:</strong> ${shipowner.companyName}</p>
<hr>
<p><strong>Πρακτορείο:</strong> ${agency.name}</p>
<p><strong>Email:</strong> ${agency.email}</p>
<p><strong>Τηλέφωνο:</strong> ${agency.phone}</p>
<p><strong>Διεύθυνση:</strong> ${agency.address}, ${agency.city}</p>
<p><strong>Υπεύθυνος:</strong> ${agency.contactPerson}</p>
<p><strong>Μέγιστοι Χρήστες:</strong> ${agency.maxUsers}</p>
<p><strong>Ημερομηνία:</strong> ${new Date().toLocaleString('el-GR')}</p>
    `
  };

  return await sendAdminNotification(notification);
}

// Ειδοποίηση για ημερήσια στατιστικά (προαιρετικά)
export async function notifyDailyStats(stats: any) {
  const notification: EmailNotification = {
    subject: `📊 Ημερήσια Στατιστικά - ${new Date().toLocaleDateString('el-GR')}`,
    text: `
Ημερήσια στατιστικά συστήματος:

Νέες Εγγραφές Πλοιοκτητών: ${stats.newShipowners}
Ολοκληρωμένες Πληρωμές: ${stats.completedPayments}
Ενεργοποιημένοι Λογαριασμοί: ${stats.activatedAccounts}
Νέα Πρακτορεία: ${stats.newAgencies}
Συνολικές Κρατήσεις: ${stats.totalBookings}
Έσοδα Ημέρας: €${stats.dailyRevenue}

Ημερομηνία: ${new Date().toLocaleString('el-GR')}
    `,
    html: `
<h2>📊 Ημερήσια Στατιστικά</h2>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
  <div style="background-color: #e3f2fd; padding: 15px; border-radius: 8px;">
    <h3 style="margin: 0 0 10px 0;">Εγγραφές</h3>
    <p style="margin: 5px 0;"><strong>Νέοι Πλοιοκτήτες:</strong> ${stats.newShipowners}</p>
    <p style="margin: 5px 0;"><strong>Νέα Πρακτορεία:</strong> ${stats.newAgencies}</p>
  </div>
  <div style="background-color: #e8f5e8; padding: 15px; border-radius: 8px;">
    <h3 style="margin: 0 0 10px 0;">Πληρωμές</h3>
    <p style="margin: 5px 0;"><strong>Ολοκληρωμένες:</strong> ${stats.completedPayments}</p>
    <p style="margin: 5px 0;"><strong>Ενεργοποιήσεις:</strong> ${stats.activatedAccounts}</p>
  </div>
</div>
<br>
<div style="background-color: #fff3e0; padding: 15px; border-radius: 8px;">
  <h3 style="margin: 0 0 10px 0;">Δραστηριότητα</h3>
  <p style="margin: 5px 0;"><strong>Κρατήσεις:</strong> ${stats.totalBookings}</p>
  <p style="margin: 5px 0;"><strong>Έσοδα:</strong> <span style="color: #2e7d32; font-weight: bold;">€${stats.dailyRevenue}</span></p>
</div>
<p><strong>Ημερομηνία:</strong> ${new Date().toLocaleString('el-GR')}</p>
    `
  };

  return await sendAdminNotification(notification);
}