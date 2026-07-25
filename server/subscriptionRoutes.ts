import { Express, Request, Response } from 'express';

// In-memory subscription plans data
const subscriptionPlans = [
  {
    id: 1,
    name: "Basic",
    description: "Βασικό πακέτο για μικρά πρακτορεία",
    monthly_price: 29,
    commission_percentage: 2.5,
    max_bookings_per_month: 100,
    features: ["Διαχείριση κρατήσεων", "Εκτύπωση εισιτηρίων", "Βασική υποστήριξη"],
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    name: "Professional",
    description: "Επαγγελματικό πακέτο για μεσαία πρακτορεία",
    monthly_price: 69,
    commission_percentage: 2.0,
    max_bookings_per_month: 500,
    features: ["Όλα τα βασικά", "Αναλυτικά στοιχεία", "Προηγμένη υποστήριξη", "API πρόσβαση"],
    is_active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    name: "Enterprise",
    description: "Εταιρικό πακέτο για μεγάλα πρακτορεία",
    monthly_price: 149,
    commission_percentage: 1.5,
    max_bookings_per_month: 2000,
    features: ["Όλα τα επαγγελματικά", "Απεριόριστες κρατήσεις", "Προσωπικός σύμβουλος", "Προσαρμογές"],
    is_active: true,
    created_at: new Date().toISOString()
  }
];

export function registerSubscriptionRoutes(app: Express) {
  // Λήψη όλων των πακέτων συνδρομής
  app.get('/api/subscription-plans', async (req: Request, res: Response) => {
    try {
      console.log('Fetching subscription plans from memory storage');
      res.json(subscriptionPlans);
    } catch (error) {
      console.error('Error fetching subscription plans:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την ανάκτηση των πακέτων συνδρομής' });
    }
  });

  // Δημιουργία νέου πακέτου συνδρομής
  app.post('/api/subscription-plans', async (req: Request, res: Response) => {
    try {
      const { name, description, monthly_price, commission_percentage, max_bookings_per_month, features } = req.body;
      
      const result = await db.execute(sql`
        INSERT INTO subscription_plans (name, description, monthly_price, commission_percentage, max_bookings_per_month, features)
        VALUES (${name}, ${description}, ${monthly_price}, ${commission_percentage}, ${max_bookings_per_month}, ${JSON.stringify(features)})
        RETURNING *
      `);
      
      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error('Error creating subscription plan:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη δημιουργία του πακέτου συνδρομής' });
    }
  });

  // Ενημέρωση πακέτου συνδρομής
  app.put('/api/subscription-plans/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { name, description, monthly_price, commission_percentage, max_bookings_per_month, features, is_active } = req.body;
      
      const result = await db.execute(sql`
        UPDATE subscription_plans 
        SET name = ${name}, 
            description = ${description}, 
            monthly_price = ${monthly_price}, 
            commission_percentage = ${commission_percentage}, 
            max_bookings_per_month = ${max_bookings_per_month}, 
            features = ${JSON.stringify(features)},
            is_active = ${is_active},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
        RETURNING *
      `);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Το πακέτο συνδρομής δεν βρέθηκε' });
      }
      
      res.json(result.rows[0]);
    } catch (error) {
      console.error('Error updating subscription plan:', error);
      res.status(500).json({ message: 'Σφάλμα κατά την ενημέρωση του πακέτου συνδρομής' });
    }
  });

  // Διαγραφή πακέτου συνδρομής
  app.delete('/api/subscription-plans/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      const result = await db.execute(sql`
        DELETE FROM subscription_plans WHERE id = ${id}
        RETURNING *
      `);
      
      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Το πακέτο συνδρομής δεν βρέθηκε' });
      }
      
      res.json({ message: 'Το πακέτο συνδρομής διαγράφηκε επιτυχώς' });
    } catch (error) {
      console.error('Error deleting subscription plan:', error);
      res.status(500).json({ message: 'Σφάλμα κατά τη διαγραφή του πακέτου συνδρομής' });
    }
  });
}