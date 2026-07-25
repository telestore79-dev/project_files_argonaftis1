import { pgTable, text, serial, varchar, integer, timestamp, date, boolean, decimal, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: text("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
);

// Πλοιοκτήτες - Shipowners
export const shipowners = pgTable("shipowners", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  address: varchar("address", { length: 255 }),
  city: varchar("city", { length: 100 }),
  taxId: varchar("tax_id", { length: 20 }),
  logoUrl: varchar("logo_url", { length: 1024 }),
  description: text("description"),
  // Πεδία ασφαλείας και εγκρίσεων
  emailVerified: boolean("email_verified").default(false),
  verificationToken: varchar("verification_token", { length: 255 }),
  verificationTokenExpiry: timestamp("verification_token_expiry"),
  isApproved: boolean("is_approved").default(false),
  approvedBy: varchar("approved_by", { length: 255 }), // Admin που ενέκρινε
  approvedAt: timestamp("approved_at"),
  status: varchar("status", { enum: ["pending", "verified", "approved", "rejected", "suspended"] }).default("pending").notNull(),
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Χρήστες Πλοιοκτητών - Shipowner Users
export const shipownerUsers = pgTable("shipowner_users", {
  id: varchar("id").primaryKey(), // Use Replit Auth ID for user when possible
  shipownerId: integer("shipowner_id").notNull().references(() => shipowners.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  profileImageUrl: varchar("profile_image_url", { length: 1024 }),
  role: varchar("role", { enum: ["owner", "admin", "user"] }).default("user").notNull(),
  status: varchar("status", { enum: ["active", "inactive"] }).default("active").notNull(),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Πλοία - Ships
export const ships = pgTable("ships", {
  id: serial("id").primaryKey(),
  shipownerId: integer("shipowner_id").notNull().references(() => shipowners.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  capacity: integer("capacity").notNull().default(255),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 1024 }),
  isActive: boolean("is_active").default(true),
  // Νέα πεδία
  shipType: varchar("ship_type", { length: 50 }).default("ferry"), // ferry, catamaran, speedboat
  yearBuilt: integer("year_built"),
  imoNumber: varchar("imo_number", { length: 50 }),
  length: varchar("length", { length: 10 }), // μήκος σε μέτρα (string για ευκολία)
  width: varchar("width", { length: 10 }), // πλάτος σε μέτρα (string για ευκολία)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Δρομολόγια πλοίων με πλήρη παραμετροποίηση
export const shipRoutes = pgTable("ship_routes", {
  id: serial("id").primaryKey(),
  shipId: integer("ship_id").notNull().references(() => ships.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(), // π.χ. "Δρομολόγιο 1: Κέρκυρα-Παξοί"
  description: text("description"), // Περιγραφή δρομολογίου
  routeStops: text("route_stops").notNull(), // JSON array με στάσεις: ["Κέρκυρα", "Παξοί", "Κέρκυρα"]
  routeTimes: text("route_times"), // JSON array με ώρες για κάθε στάση: ["09:00", "12:00", "17:00"]
  departureTime: varchar("departure_time", { length: 10 }).notNull(), // π.χ. "09:00"
  arrivalTime: varchar("arrival_time", { length: 10 }), // π.χ. "17:00"
  duration: varchar("duration", { length: 50 }), // π.χ. "8 ώρες"
  operatingDays: text("operating_days").notNull(), // JSON array: ["monday", "wednesday", "friday"]
  dailyCapacity: integer("daily_capacity").default(100), // Διαθέσιμα εισιτήρια ανά ημέρα
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Τύποι εισιτηρίων ανά δρομολόγιο
export const ticketTypes = pgTable("ticket_types", {
  id: serial("id").primaryKey(),
  routeId: integer("route_id").notNull().references(() => shipRoutes.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 50 }).notNull(), // π.χ. "Κανονικό", "Παιδικό", "Φοιτητικό"
  description: text("description"), // π.χ. "Παιδιά 4-14 ετών"
  price: integer("price").notNull(), // Τιμή σε cents (€25.50 = 2550)
  ageMin: integer("age_min"), // Ελάχιστη ηλικία
  ageMax: integer("age_max"), // Μέγιστη ηλικία
  requiresId: boolean("requires_id").default(false), // Απαιτεί ταυτότητα
  isActive: boolean("is_active").default(true),
  sortOrder: integer("sort_order").default(0), // Σειρά εμφάνισης
  createdAt: timestamp("created_at").defaultNow(),
});

// Travel Agencies
export const agencies = pgTable("agencies", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  address: varchar("address", { length: 255 }),
  city: varchar("city", { length: 100 }),
  taxId: varchar("tax_id", { length: 20 }),
  logoUrl: varchar("logo_url", { length: 1024 }),
  description: text("description"),
  shipownerId: integer("shipowner_id").references(() => shipowners.id), // Προαιρετική σύνδεση με πλοιοκτήτη
  // Πρώτη αντιστοίχηση πλοίου
  shipId: integer("ship_id").references(() => ships.id), // Σύνδεση με συγκεκριμένο πλοίο
  username: varchar("username", { length: 100 }), // Κωδικός χρήστη για σύνδεση
  password: varchar("password", { length: 255 }), // Κωδικός πρόσβασης
  // Δεύτερη αντιστοίχηση πλοίου
  shipId2: integer("ship_id_2").references(() => ships.id), // Δεύτερο πλοίο
  username2: varchar("username_2", { length: 100 }), // Κωδικός χρήστη για δεύτερο πλοίο
  password2: varchar("password_2", { length: 255 }), // Κωδικός πρόσβασης για δεύτερο πλοίο
  // Τρίτη αντιστοίχηση πλοίου
  shipId3: integer("ship_id_3").references(() => ships.id), // Τρίτο πλοίο
  username3: varchar("username_3", { length: 100 }), // Κωδικός χρήστη για τρίτο πλοίο
  password3: varchar("password_3", { length: 255 }), // Κωδικός πρόσβασης για τρίτο πλοίο
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Agency Users
export const agencyUsers = pgTable("agency_users", {
  id: varchar("id").primaryKey(), // Use Replit Auth ID for user when possible
  agencyId: integer("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull(),
  password: varchar("password", { length: 255 }),
  firstName: varchar("first_name", { length: 255 }),
  lastName: varchar("last_name", { length: 255 }),
  profileImageUrl: varchar("profile_image_url", { length: 1024 }),
  role: varchar("role", { enum: ["admin", "user"] }).default("user").notNull(),
  status: varchar("status", { enum: ["active", "inactive"] }).default("active").notNull(),
  lastLogin: timestamp("last_login"),
  sessionTimeout: integer("session_timeout").default(1800), // 30 λεπτά σε δευτερόλεπτα
  browserFingerprint: varchar("browser_fingerprint", { length: 255 }), // Για επιπλέον ασφάλεια
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bookings
export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  bookingNumber: varchar("booking_number", { length: 50 }).notNull().unique(),
  agencyId: integer("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => agencyUsers.id),
  shipId: integer("ship_id").references(() => ships.id), // Σύνδεση με συγκεκριμένο πλοίο
  routeId: integer("route_id").references(() => shipRoutes.id), // Σύνδεση με συγκεκριμένο δρομολόγιο
  destination: varchar("destination", { enum: ["skiathos", "skopelos", "alonnisos", "cruise"] }).notNull(),
  date: date("date").notNull(),
  departureTime: varchar("departure_time", { length: 10 }),
  status: varchar("status", { enum: ["confirmed", "pending", "cancelled"] }).default("pending").notNull(),
  paymentStatus: varchar("payment_status", { enum: ["paid", "reserved"] }).default("reserved").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Passengers
export const passengers = pgTable("passengers", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id, { onDelete: "cascade" }),
  ticketNumber: varchar("ticket_number", { length: 50 }).notNull().unique(),
  fullName: varchar("full_name", { length: 255 }).notNull(),
  documentId: varchar("document_id", { length: 100 }).notNull(),
  birthDate: date("birth_date"),
  gender: varchar("gender", { enum: ["male", "female"] }).notNull(),
  nationality: varchar("nationality", { length: 10 }).notNull(),
  ticketJourneyType: varchar("ticket_journey_type", { enum: ["one_way", "round_trip", "open_date"] }).default("one_way").notNull(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 255 }),
  ticketType: varchar("ticket_type", { enum: ["regular", "reduced", "free"] }).default("regular").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Constants
export const MAX_PASSENGERS_PER_BOOKING = 10;
export const MAX_SEATS = 255;
export const MAX_USERS_PER_AGENCY = 5;
export const MAX_BOOKING_DAYS_AHEAD = 15;

// Insert Schemas for validation
export const insertShipownerSchema = createInsertSchema(shipowners).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  emailVerified: true,
  verificationToken: true,
  verificationTokenExpiry: true,
  isApproved: true,
  approvedBy: true,
  approvedAt: true,
  status: true,
  rejectionReason: true,
});

// Schema για ενημέρωση πλοιοκτήτη από admin
export const updateShipownerSchema = createInsertSchema(shipowners).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).partial();

export const insertShipownerUserSchema = createInsertSchema(shipownerUsers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastLogin: true,
});

export const insertShipSchema = createInsertSchema(ships).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertShipRouteSchema = createInsertSchema(shipRoutes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAgencySchema = createInsertSchema(agencies).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Σχήμα για την ενημέρωση του προφίλ πρακτορείου
export const agencyProfileSchema = z.object({
  name: z.string().min(2, { message: "Το όνομα πρακτορείου πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }),
  phone: z.string().min(10, { message: "Εισάγετε ένα έγκυρο αριθμό τηλεφώνου" }).optional().nullable(),
  address: z.string().min(5, { message: "Η διεύθυνση είναι πολύ σύντομη" }).optional().nullable(),
  city: z.string().min(2, { message: "Εισάγετε μια έγκυρη πόλη" }).optional().nullable(),
  taxId: z.string().min(9, { message: "Εισάγετε ένα έγκυρο ΑΦΜ" }).optional().nullable(),
  logoUrl: z.string().url({ message: "Παρακαλώ εισάγετε ένα έγκυρο URL για το λογότυπο" }).optional().nullable(),
  description: z.string().max(500, { message: "Η περιγραφή δεν μπορεί να υπερβαίνει τους 500 χαρακτήρες" }).optional().nullable(),
});

// Σχήμα για την ενημέρωση του προφίλ χρήστη
export const userProfileSchema = z.object({
  firstName: z.string().min(2, { message: "Το όνομα πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }).optional().nullable(),
  lastName: z.string().min(2, { message: "Το επώνυμο πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }).optional().nullable(),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }),
  phone: z.string().min(10, { message: "Εισάγετε ένα έγκυρο αριθμό τηλεφώνου" }).optional().nullable(),
  currentPassword: z.string().min(1, { message: "Απαιτείται ο τρέχων κωδικός πρόσβασης" }).optional(),
  newPassword: z.string().min(6, { message: "Ο νέος κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες" }).optional(),
  confirmPassword: z.string().optional(),
}).refine(data => {
  if (data.newPassword && !data.currentPassword) {
    return false;
  }
  return true;
}, {
  message: "Ο τρέχων κωδικός είναι απαραίτητος για την αλλαγή κωδικού",
  path: ["currentPassword"]
}).refine(data => {
  if (data.newPassword && data.confirmPassword && data.newPassword !== data.confirmPassword) {
    return false;
  }
  return true;
}, {
  message: "Οι κωδικοί δεν ταιριάζουν",
  path: ["confirmPassword"]
});

export const insertAgencyUserSchema = z.object({
  name: z.string().min(2, { message: "Το όνομα πρέπει να έχει τουλάχιστον 2 χαρακτήρες" }),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }),
  role: z.enum(["admin", "user"], { required_error: "Παρακαλώ επιλέξτε ρόλο" }),
  password: z.string()
    .min(6, { message: "Ο κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες" })
    .optional()
});

export const passengerSchema = z.object({
  fullName: z.string().min(3, { message: "Το ονοματεπώνυμο είναι υποχρεωτικό" }),
  documentId: z.string().min(1, { message: "Ο αριθμός εγγράφου είναι υποχρεωτικός" }),
  birthDate: z.string().min(1, { message: "Η ημερομηνία γέννησης είναι υποχρεωτική" }),
  gender: z.enum(["male", "female"], { message: "Το φύλο είναι υποχρεωτικό" }),
  nationality: z.string().min(2, { message: "Η ιθαγένεια είναι υποχρεωτική" }),
  ticketJourneyType: z.enum(["one_way", "round_trip", "open_date"], { message: "Το είδος εισιτηρίου είναι υποχρεωτικό" }),
  phone: z.string().min(10, { message: "Το τηλέφωνο είναι υποχρεωτικό" }),
  email: z.string().email({ message: "Παρακαλώ εισάγετε ένα έγκυρο email" }).optional(),
  ticketType: z.enum(["regular", "reduced", "free"])
});

export const bookingSchema = z.object({
  destination: z.string().min(1, { message: "Παρακαλώ επιλέξτε προορισμό" }),
  date: z.date({ required_error: "Παρακαλώ επιλέξτε ημερομηνία" }),
  departureTime: z.string().min(1, { message: "Παρακαλώ επιλέξτε ώρα αναχώρησης" }),
  paymentStatus: z.enum(["paid", "reserved"], { 
    required_error: "Παρακαλώ επιλέξτε τύπο καταχώρησης" 
  }).default("reserved"),
  passengers: z.array(passengerSchema)
    .min(1, { message: "Πρέπει να προσθέσετε τουλάχιστον έναν επιβάτη" })
    .max(MAX_PASSENGERS_PER_BOOKING, { message: `Μπορείτε να προσθέσετε έως ${MAX_PASSENGERS_PER_BOOKING} επιβάτες ανά κράτηση` })
});

// Types
// Shipowner types
export type InsertShipowner = z.infer<typeof insertShipownerSchema>;
export type Shipowner = typeof shipowners.$inferSelect;

// Shipowner user types
export type InsertShipownerUser = z.infer<typeof insertShipownerUserSchema> & {
  id: string;
  shipownerId: number;
  status?: "active" | "inactive";
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
};
export type ShipownerUser = typeof shipownerUsers.$inferSelect;

// Ship types
export type InsertShip = z.infer<typeof insertShipSchema>;
export type Ship = typeof ships.$inferSelect;

// Ship route types
export type InsertShipRoute = z.infer<typeof insertShipRouteSchema>;
export type ShipRoute = typeof shipRoutes.$inferSelect;

// Νέοι τύποι για εισιτήρια
export type TicketType = typeof ticketTypes.$inferSelect;
export type InsertTicketType = typeof ticketTypes.$inferInsert;

// Agency types
export type InsertAgency = z.infer<typeof insertAgencySchema>;
export type Agency = typeof agencies.$inferSelect;
export type AgencyProfile = z.infer<typeof agencyProfileSchema>;
export type UserProfile = z.infer<typeof userProfileSchema>;

// Agency user types
export type InsertAgencyUser = z.infer<typeof insertAgencyUserSchema> & {
  id: string;
  agencyId: number;
  status?: "active" | "inactive";
  firstName?: string | null;
  lastName?: string | null;
  profileImageUrl?: string | null;
};
export type AgencyUser = typeof agencyUsers.$inferSelect;

export type InsertPassenger = typeof passengers.$inferInsert;
export type Passenger = typeof passengers.$inferSelect;

export type InsertBooking = {
  agencyId: number;
  userId: string;
  destination: string;
  date: Date;
  status: "confirmed" | "pending" | "cancelled";
  paymentStatus?: "paid" | "reserved";
  departureTime?: string;
  passengers: Omit<InsertPassenger, "bookingId">[];
};
export type Booking = typeof bookings.$inferSelect & {
  passengers: Passenger[];
  passengerCount?: number;
};

// Rate Limiting για εγγραφές πλοιοκτητών
export const registrationAttempts = pgTable("registration_attempts", {
  id: serial("id").primaryKey(),
  ipAddress: varchar("ip_address", { length: 45 }).notNull(), // Supports IPv6
  email: varchar("email", { length: 255 }),
  attemptCount: integer("attempt_count").default(1).notNull(),
  lastAttempt: timestamp("last_attempt").defaultNow().notNull(),
  blocked: boolean("blocked").default(false),
  blockedUntil: timestamp("blocked_until"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Email Verification Logs
export const emailVerificationLogs = pgTable("email_verification_logs", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull(),
  verificationToken: varchar("verification_token", { length: 255 }).notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  verifiedAt: timestamp("verified_at"),
  expired: boolean("expired").default(false),
  ipAddress: varchar("ip_address", { length: 45 }),
});

// Admin Notifications Log
export const adminNotifications = pgTable("admin_notifications", {
  id: serial("id").primaryKey(),
  type: varchar("type", { enum: ["new_registration", "payment_completed", "account_activated", "new_agency", "daily_stats"] }).notNull(),
  shipownerId: integer("shipowner_id").references(() => shipowners.id),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  sent: boolean("sent").default(false),
  sentAt: timestamp("sent_at"),
  emailSent: boolean("email_sent").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert και Select types για νέους πίνακες ασφαλείας
export const insertRegistrationAttemptSchema = createInsertSchema(registrationAttempts);
export const insertEmailVerificationSchema = createInsertSchema(emailVerificationLogs);
export const insertAdminNotificationSchema = createInsertSchema(adminNotifications);

export type RegistrationAttempt = typeof registrationAttempts.$inferSelect;
export type EmailVerificationLog = typeof emailVerificationLogs.$inferSelect;
export type AdminNotification = typeof adminNotifications.$inferSelect;

// Πρόσβαση Πρακτορείων σε Δρομολόγια - Agency Route Access
export const agencyRouteAccess = pgTable("agency_route_access", {
  id: serial("id").primaryKey(),
  agencyId: integer("agency_id").notNull().references(() => agencies.id, { onDelete: "cascade" }),
  routeId: integer("route_id").notNull().references(() => shipRoutes.id, { onDelete: "cascade" }),
  shipownerId: integer("shipowner_id").notNull().references(() => shipowners.id, { onDelete: "cascade" }),
  // Δικαιώματα πρόσβασης
  canSellTickets: boolean("can_sell_tickets").default(true),
  canViewBookings: boolean("can_view_bookings").default(true),
  canCancelBookings: boolean("can_cancel_bookings").default(false),
  canModifyBookings: boolean("can_modify_bookings").default(false),
  // Περιορισμοί τιμών
  canApplyDiscounts: boolean("can_apply_discounts").default(false),
  maxDiscountPercent: integer("max_discount_percent").default(0),
  // Χρονικοί περιορισμοί
  accessStartDate: date("access_start_date"),
  accessEndDate: date("access_end_date"),
  // Metadata
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  grantedBy: varchar("granted_by", { length: 255 }), // Ποιος έδωσε την πρόσβαση
  notes: text("notes"), // Σημειώσεις για την πρόσβαση
});

// Insert Schema για Agency Route Access
export const insertAgencyRouteAccessSchema = createInsertSchema(agencyRouteAccess).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types για Agency Route Access
export type InsertAgencyRouteAccess = z.infer<typeof insertAgencyRouteAccessSchema>;
export type AgencyRouteAccess = typeof agencyRouteAccess.$inferSelect;