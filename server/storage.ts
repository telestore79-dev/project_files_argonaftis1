import {
  agencyUsers,
  agencies,
  passengers,
  bookings,
  shipowners,
  shipownerUsers,
  ships,
  shipRoutes,
  ticketTypes,
  registrationAttempts,
  emailVerificationLogs,
  adminNotifications,
  type Agency,
  type InsertAgency,
  type AgencyUser,
  type InsertAgencyUser,
  type Booking,
  type InsertBooking,
  type Passenger,
  type InsertPassenger,
  type Shipowner,
  type InsertShipowner,
  type ShipownerUser,
  type InsertShipownerUser,
  type Ship,
  type InsertShip,
  type ShipRoute,
  type InsertShipRoute,
  type TicketType,
  type InsertTicketType,
  type RegistrationAttempt,
  type EmailVerificationLog,
  type AdminNotification
} from "@shared/schema";
import { db, pool } from "./db";
import { eq, and, sql, inArray, ne } from "drizzle-orm";

export interface IStorage {
  // Shipowner operations
  getShipownerById(id: number): Promise<Shipowner | undefined>;
  createShipowner(shipowner: InsertShipowner): Promise<Shipowner>;
  updateShipowner(id: number, data: Partial<InsertShipowner>): Promise<Shipowner>;
  getAllShipowners(): Promise<Shipowner[]>;
  getPendingShipowners(): Promise<Shipowner[]>;
  approveShipowner(id: number, adminEmail: string): Promise<Shipowner>;
  rejectShipowner(id: number, reason: string, adminEmail: string): Promise<Shipowner>;
  deleteShipownerAccount(id: number): Promise<void>;
  
  // Ship operations
  getShipById(id: number): Promise<Ship | undefined>;
  getShipsByShipownerId(shipownerId: number): Promise<Ship[]>;
  getAllShips(): Promise<Ship[]>;
  createShip(ship: InsertShip): Promise<Ship>;
  updateShip(id: number, data: Partial<InsertShip>): Promise<Ship>;
  deleteShip(id: number): Promise<void>;
  
  // Route operations
  getRouteById(id: number): Promise<ShipRoute | undefined>;
  getRoutesByShipId(shipId: number): Promise<ShipRoute[]>;
  getRoutesByShipownerId(shipownerId: number): Promise<ShipRoute[]>;
  createRoute(route: InsertShipRoute): Promise<ShipRoute>;
  updateRoute(id: number, data: Partial<InsertShipRoute>): Promise<ShipRoute>;
  deleteRoute(id: number): Promise<void>;
  
  // Agency operations
  getAgencyById(id: number): Promise<Agency | undefined>;
  getAgenciesByShipownerId(shipownerId: number): Promise<Agency[]>;
  createAgency(agency: InsertAgency): Promise<Agency>;
  updateAgency(id: number, data: Partial<InsertAgency>): Promise<Agency>;
  deleteAgency(id: number): Promise<void>;
  getAllAgencies(): Promise<Agency[]>;
  
  // User operations
  getUserById(id: string): Promise<AgencyUser | undefined>;
  getAgencyUsers(agencyId: number): Promise<AgencyUser[]>;
  createAgencyUser(user: InsertAgencyUser): Promise<AgencyUser>;
  updateAgencyUser(id: string, data: Partial<InsertAgencyUser>): Promise<AgencyUser>;
  getAllUsers(): Promise<AgencyUser[]>;
  
  // Shipowner User operations
  getShipownerUserByEmail(email: string): Promise<ShipownerUser | undefined>;
  createShipownerUser(user: InsertShipownerUser): Promise<ShipownerUser>;
  updateShipownerUserLastLogin(id: string): Promise<void>;
  
  // Booking operations
  getBookingById(id: number): Promise<Booking | undefined>;
  getBookingsByAgencyId(agencyId: number): Promise<Booking[]>;
  getBookingsByShipownerId(shipownerId: number): Promise<Booking[]>;
  getBookedSeatCount(destination: string, date: Date): Promise<number>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingStatus(id: number, status: "confirmed" | "pending" | "cancelled"): Promise<Booking>;
  deleteBooking(id: number): Promise<void>;
  getAllBookings(): Promise<Booking[]>;
  
  // Ticket type operations
  getTicketTypesByShipownerId(shipownerId: number): Promise<TicketType[]>;
  getTicketTypesByRouteId(routeId: number): Promise<TicketType[]>;
  createTicketType(ticketType: InsertTicketType): Promise<TicketType>;
  updateTicketType(id: number, data: Partial<InsertTicketType>): Promise<TicketType>;
  deleteTicketType(id: number): Promise<void>;
  deleteTicketsByRouteId(routeId: number): Promise<void>;
  
  // Security operations
  getRegistrationAttempts(ipAddress: string, since: Date): Promise<number>;
  recordRegistrationAttempt(ipAddress: string, email?: string): Promise<void>;
  blockIP(ipAddress: string, until: Date): Promise<void>;
  logEmailVerification(email: string, token: string, ipAddress: string): Promise<void>;
  getEmailVerificationByToken(token: string): Promise<EmailVerificationLog | undefined>;
  markEmailVerificationExpired(token: string): Promise<void>;
  markEmailVerified(email: string, token: string): Promise<void>;
  getShipownerByEmail(email: string): Promise<Shipowner | undefined>;
  updateShipownerStatus(id: number, status: string): Promise<void>;
  updateShipownerApproval(id: number, approved: boolean, approvedBy: string): Promise<void>;
  updateShipownerRejection(id: number, reason: string, rejectedBy: string): Promise<void>;
  createAdminNotification(notification: any): Promise<void>;
}

// Βοηθητική συνάρτηση για μετατροπή αποτελεσμάτων SQL
function convertRowToBooking(row: Record<string, unknown>): Booking {
  return {
    id: Number(row.id),
    bookingNumber: String(row.booking_number),
    agencyId: Number(row.agency_id),
    userId: String(row.user_id),
    shipId: row.ship_id ? Number(row.ship_id) : null,
    routeId: row.route_id ? Number(row.route_id) : null,
    destination: String(row.destination) as any, // "skiathos" | "skopelos" | "alonnisos" | "cruise"
    date: String(row.date),
    departureTime: row.departure_time ? String(row.departure_time) : null,
    status: String(row.status) as "confirmed" | "pending" | "cancelled",
    paymentStatus: String(row.payment_status || "reserved") as "paid" | "reserved",
    createdAt: row.created_at ? new Date(String(row.created_at)) : null,
    updatedAt: row.updated_at ? new Date(String(row.updated_at)) : null,
    passengers: []
  };
}

// Βοηθητική συνάρτηση για μετατροπή αποτελεσμάτων SQL για επιβάτες
function convertRowToPassenger(row: Record<string, unknown>): Passenger {
  return {
    id: Number(row.id),
    bookingId: Number(row.booking_id),
    ticketNumber: row.ticket_number ? String(row.ticket_number) : null,
    fullName: String(row.full_name),
    documentId: String(row.document_id),
    phone: String(row.phone),
    email: row.email ? String(row.email) : null,
    ticketType: String(row.ticket_type) as "regular" | "reduced" | "free",
    gender: row.gender ? String(row.gender) as "male" | "female" : null,
    nationality: row.nationality ? String(row.nationality) : null,
    ticketJourneyType: row.ticket_journey_type ? String(row.ticket_journey_type) as "one_way" | "round_trip" | "open_date" : null,
    birthDate: row.birth_date ? new Date(String(row.birth_date)) : null,
    createdAt: row.created_at ? new Date(String(row.created_at)) : null,
    updatedAt: row.updated_at ? new Date(String(row.updated_at)) : null
  };
}

export class DatabaseStorage implements IStorage {
  // Shipowner operations
  async getShipownerById(id: number): Promise<Shipowner | undefined> {
    const [shipowner] = await db.select().from(shipowners).where(eq(shipowners.id, id));
    return shipowner;
  }

  async createShipowner(shipowner: InsertShipowner): Promise<Shipowner> {
    const [newShipowner] = await db.insert(shipowners).values(shipowner).returning();
    return newShipowner;
  }

  async updateShipowner(id: number, data: any): Promise<Shipowner> {
    const updateSet = {
      ...data,
      updatedAt: new Date()
    };
    
    const [updatedShipowner] = await db
      .update(shipowners)
      .set(updateSet)
      .where(eq(shipowners.id, id))
      .returning();
      
    return updatedShipowner;
  }

  async getAllShipowners(): Promise<any[]> {
    // Επιστρέφουμε μόνο τις στήλες που υπάρχουν πραγματικά στη βάση
    return await db.select({
      id: shipowners.id,
      name: shipowners.name,
      email: shipowners.email,
      phone: shipowners.phone,
      address: shipowners.address,
      city: shipowners.city,
      taxId: shipowners.taxId,
      logoUrl: shipowners.logoUrl,
      description: shipowners.description,
      verificationToken: shipowners.verificationToken,
      status: shipowners.status,
      createdAt: shipowners.createdAt,
      updatedAt: shipowners.updatedAt,
      isActive: sql<boolean>`true` // Προσωρινή τιμή μέχρι να ενημερωθεί η βάση
    }).from(shipowners);
  }

  async getPendingShipowners(): Promise<Shipowner[]> {
    return await db.select().from(shipowners).where(eq(shipowners.status, "pending"));
  }

  async approveShipowner(id: number, adminEmail: string): Promise<Shipowner> {
    const [updatedShipowner] = await db
      .update(shipowners)
      .set({
        status: "approved",
        isApproved: true,
        approvedBy: adminEmail,
        approvedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(shipowners.id, id))
      .returning();
    
    return updatedShipowner;
  }

  async rejectShipowner(id: number, reason: string, adminEmail: string): Promise<Shipowner> {
    const [updatedShipowner] = await db
      .update(shipowners)
      .set({
        status: "rejected",
        rejectionReason: reason,
        approvedBy: adminEmail, // Χρησιμοποιούμε το ίδιο πεδίο για τον admin που έκανε την ενέργεια
        updatedAt: new Date()
      })
      .where(eq(shipowners.id, id))
      .returning();
    
    return updatedShipowner;
  }

  async deleteShipownerAccount(id: number): Promise<void> {
    // Διαγραφή όλων των σχετικών δεδομένων με σειρά
    // 1. Διαγραφή των χρηστών του πλοιοκτήτη
    await db.delete(shipownerUsers).where(eq(shipownerUsers.shipownerId, id));
    
    // 2. Διαγραφή των πλοίων του πλοιοκτήτη
    await db.delete(ships).where(eq(ships.shipownerId, id));
    
    // 3. Διαγραφή των πρακτορείων του πλοιοκτήτη
    await db.delete(agencies).where(eq(agencies.shipownerId, id));
    
    // 4. Διαγραφή του πλοιοκτήτη
    await db.delete(shipowners).where(eq(shipowners.id, id));
  }

  // Ship operations
  async getShipById(id: number): Promise<Ship | undefined> {
    const [ship] = await db.select().from(ships).where(eq(ships.id, id));
    return ship;
  }

  async getShipsByShipownerId(shipownerId: number): Promise<Ship[]> {
    return await db.select().from(ships).where(eq(ships.shipownerId, shipownerId));
  }

  async getAllShips(): Promise<Ship[]> {
    return await db.select().from(ships);
  }

  async createShip(ship: InsertShip): Promise<Ship> {
    const [newShip] = await db.insert(ships).values(ship).returning();
    return newShip;
  }

  async updateShip(id: number, data: Partial<InsertShip>): Promise<Ship> {
    const updateSet = {
      ...data,
      updatedAt: new Date()
    };
    
    const [updatedShip] = await db
      .update(ships)
      .set(updateSet)
      .where(eq(ships.id, id))
      .returning();
      
    return updatedShip;
  }

  // Route operations
  async getRouteById(id: number): Promise<ShipRoute | undefined> {
    const [route] = await db.select().from(shipRoutes).where(eq(shipRoutes.id, id));
    return route;
  }

  async getRoutesByShipId(shipId: number): Promise<ShipRoute[]> {
    return await db.select().from(shipRoutes).where(eq(shipRoutes.shipId, shipId));
  }

  async getRoutesByShipownerId(shipownerId: number): Promise<ShipRoute[]> {
    try {
      const routes = await db.select()
        .from(shipRoutes)
        .innerJoin(ships, eq(shipRoutes.shipId, ships.id))
        .where(eq(ships.shipownerId, shipownerId));
      
      return routes.map(result => result.ship_routes);
    } catch (error) {
      console.error("Error fetching routes by shipowner:", error);
      return [];
    }
  }

  async createRoute(route: InsertShipRoute): Promise<ShipRoute> {
    try {
      console.log("🏗️ Creating route in storage:", JSON.stringify(route, null, 2));
      const [newRoute] = await db.insert(shipRoutes).values(route).returning();
      console.log("✅ Route created successfully in DB:", JSON.stringify(newRoute, null, 2));
      return newRoute;
    } catch (error) {
      console.error("❌ Error creating route in storage:", error);
      throw error;
    }
  }

  async updateRoute(id: number, data: Partial<InsertShipRoute>): Promise<ShipRoute> {
    const updateSet = {
      ...data,
      updatedAt: new Date()
    };
    
    const [updatedRoute] = await db
      .update(shipRoutes)
      .set(updateSet)
      .where(eq(shipRoutes.id, id))
      .returning();
      
    return updatedRoute;
  }

  async deleteShip(id: number): Promise<void> {
    // Διαγραφή πρώτα των δρομολογίων του πλοίου
    await db.delete(shipRoutes).where(eq(shipRoutes.shipId, id));
    
    // Διαγραφή των κρατήσεων που συνδέονται με το πλοίο
    await db.delete(bookings).where(eq(bookings.shipId, id));
    
    // Διαγραφή του πλοίου
    await db.delete(ships).where(eq(ships.id, id));
  }

  async deleteRoute(id: number): Promise<void> {
    console.log(`🗺️ Storage: Deleting route ${id}`);
    
    // Διαγραφή του δρομολογίου (οι κρατήσεις δεν συνδέονται άμεσα με δρομολόγια)
    const result = await db.delete(shipRoutes).where(eq(shipRoutes.id, id));
    console.log(`✅ Storage: Deleted route result:`, result);
  }

  // Agency operations
  async getAgencyById(id: number): Promise<Agency | undefined> {
    const [agency] = await db.select().from(agencies).where(eq(agencies.id, id));
    return agency;
  }

  async getAgenciesByShipownerId(shipownerId: number): Promise<Agency[]> {
    // Χρήση pool.query για να πάρουμε όλα τα νέα πεδία συμπεριλαμβανομένων των ship credentials
    const result = await pool.query(`
      SELECT id, name, email, phone, address, city, tax_id, 
             logo_url, description, shipowner_id,
             ship_id, username, password,
             ship_id_2, username_2, password_2,
             ship_id_3, username_3, password_3,
             is_active, created_at, updated_at
      FROM agencies 
      WHERE shipowner_id = $1
      ORDER BY created_at DESC
    `, [shipownerId]);

    return result.rows.map((row: any) => ({
      id: row.id,
      name: row.name || '',
      email: row.email || '',
      phone: row.phone,
      address: row.address,
      city: row.city,
      taxId: row.tax_id,
      logoUrl: row.logo_url,
      description: row.description,
      shipownerId: row.shipowner_id,
      // Νέα πεδία για πολλαπλές συνδέσεις πλοίων
      shipId: row.ship_id,
      username: row.username,
      password: row.password,
      shipId2: row.ship_id_2,
      username2: row.username_2,
      password2: row.password_2,
      shipId3: row.ship_id_3,
      username3: row.username_3,
      password3: row.password_3,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async createAgency(agency: InsertAgency): Promise<Agency> {
    console.log('Creating agency with data:', agency);
    
    // Ασφαλής δημιουργία πρακτορείου με Drizzle ORM
    const [newAgency] = await db.insert(agencies).values({
      name: agency.name,
      email: agency.email,
      phone: agency.phone || null,
      address: agency.address || null,
      city: agency.city || null,
      taxId: agency.taxId || null,
      description: agency.description || null,
      shipownerId: agency.shipownerId,
      shipId: agency.shipId || null,
      username: agency.username || null,
      password: agency.password || null,
      shipId2: agency.shipId2 || null,
      username2: agency.username2 || null,
      password2: agency.password2 || null,
      shipId3: agency.shipId3 || null,
      username3: agency.username3 || null,
      password3: agency.password3 || null,
      isActive: true
    }).returning();
    console.log('Created agency result:', newAgency);
    
    return {
      id: Number(newAgency.id),
      name: String(newAgency.name),
      email: String(newAgency.email),
      phone: newAgency.phone ? String(newAgency.phone) : null,
      address: newAgency.address ? String(newAgency.address) : null,
      city: newAgency.city ? String(newAgency.city) : null,
      taxId: newAgency.tax_id ? String(newAgency.tax_id) : null,
      logoUrl: newAgency.logo_url ? String(newAgency.logo_url) : null,
      description: newAgency.description ? String(newAgency.description) : null,
      shipownerId: Number(newAgency.shipowner_id),
      shipId: newAgency.ship_id ? Number(newAgency.ship_id) : null,
      username: newAgency.username ? String(newAgency.username) : null,
      password: newAgency.password ? String(newAgency.password) : null,
      shipId2: newAgency.ship_id_2 ? Number(newAgency.ship_id_2) : null,
      username2: newAgency.username_2 ? String(newAgency.username_2) : null,
      password2: newAgency.password_2 ? String(newAgency.password_2) : null,
      shipId3: newAgency.ship_id_3 ? Number(newAgency.ship_id_3) : null,
      username3: newAgency.username_3 ? String(newAgency.username_3) : null,
      password3: newAgency.password_3 ? String(newAgency.password_3) : null,
      isActive: Boolean(newAgency.is_active),
      createdAt: new Date(newAgency.created_at),
      updatedAt: new Date(newAgency.updated_at)
    };
  }
  
  async updateAgency(id: number, data: Partial<InsertAgency>): Promise<Agency> {
    // Χρησιμοποιούμε το Drizzle ORM με απλή προσέγγιση
    const setValue: any = {};

    if (data.name !== undefined) setValue.name = data.name;
    if (data.email !== undefined) setValue.email = data.email;
    if (data.phone !== undefined) setValue.phone = data.phone;
    if (data.address !== undefined) setValue.address = data.address;
    if (data.city !== undefined) setValue.city = data.city;
    if (data.taxId !== undefined) setValue.taxId = data.taxId;
    if (data.description !== undefined) setValue.description = data.description;
    if (data.logoUrl !== undefined) setValue.logoUrl = data.logoUrl;
    if (data.shipId !== undefined) {
      // Μετατρέπουμε κενό string ή falsy values σε null για το shipId
      setValue.shipId = (!data.shipId || data.shipId === '' || data.shipId === '0') ? null : parseInt(data.shipId as string) || null;
    }
    if (data.username !== undefined) setValue.username = data.username === '' ? null : data.username;
    if (data.password !== undefined) setValue.password = data.password === '' ? null : data.password;
    
    // Δεύτερη αντιστοίχηση πλοίου
    if ((data as any).shipId2 !== undefined) {
      setValue.shipId2 = (!(data as any).shipId2 || (data as any).shipId2 === '' || (data as any).shipId2 === '0') ? null : parseInt((data as any).shipId2 as string) || null;
    }
    if ((data as any).username2 !== undefined) setValue.username2 = (data as any).username2 === '' ? null : (data as any).username2;
    if ((data as any).password2 !== undefined) setValue.password2 = (data as any).password2 === '' ? null : (data as any).password2;
    
    // Τρίτη αντιστοίχηση πλοίου
    if ((data as any).shipId3 !== undefined) {
      setValue.shipId3 = (!(data as any).shipId3 || (data as any).shipId3 === '' || (data as any).shipId3 === '0') ? null : parseInt((data as any).shipId3 as string) || null;
    }
    if ((data as any).username3 !== undefined) setValue.username3 = (data as any).username3 === '' ? null : (data as any).username3;
    if ((data as any).password3 !== undefined) setValue.password3 = (data as any).password3 === '' ? null : (data as any).password3;
    
    // Χειρισμός του isActive πεδίου
    if (data.isActive !== undefined) setValue.isActive = Boolean(data.isActive);
    
    // Προσθέτουμε πάντα το updatedAt
    setValue.updatedAt = new Date();

    console.log('Updating agency with values:', setValue);

    try {
      const [updatedAgency] = await db
        .update(agencies)
        .set(setValue)
        .where(eq(agencies.id, id))
        .returning();
        
      console.log('Update successful:', updatedAgency);
      return updatedAgency;
    } catch (error) {
      console.error('Drizzle update error:', error);
      throw error;
    }
  }
  
  async deleteAgency(id: number): Promise<void> {
    // Διαγραφή πρώτα των χρηστών του πρακτορείου
    await db.delete(agencyUsers).where(eq(agencyUsers.agencyId, id));
    
    // Διαγραφή των κρατήσεων του πρακτορείου
    await db.delete(bookings).where(eq(bookings.agencyId, id));
    
    // Διαγραφή του πρακτορείου
    await db.delete(agencies).where(eq(agencies.id, id));
  }

  async getAllAgencies(): Promise<Agency[]> {
    // Ασφαλής φόρτωση όλων των πρακτορείων με Drizzle ORM
    const agenciesList = await db.select().from(agencies);
    
    return agenciesList.map(agency => ({
      id: agency.id,
      name: String(agency.name || '').trim(),
      email: String(agency.email || '').trim(),
      phone: agency.phone ? String(agency.phone).trim() : null,
      address: agency.address ? String(agency.address).trim() : null,
      city: agency.city ? String(agency.city).trim() : null,
      taxId: agency.taxId ? String(agency.taxId).trim() : null,
      logoUrl: agency.logoUrl ? String(agency.logoUrl) : null,
      description: agency.description ? String(agency.description).trim() : null,
      shipownerId: agency.shipownerId,
      shipId: agency.shipId,
      username: agency.username ? String(agency.username).trim() : null,
      password: agency.password ? String(agency.password).trim() : null,
      shipId2: agency.shipId2,
      username2: agency.username2 ? String(agency.username2).trim() : null,
      password2: agency.password2 ? String(agency.password2).trim() : null,
      shipId3: agency.shipId3,
      username3: agency.username3 ? String(agency.username3).trim() : null,
      password3: agency.password3 ? String(agency.password3).trim() : null,
      isActive: agency.isActive,
      createdAt: agency.createdAt,
      updatedAt: agency.updatedAt,
    })) as Agency[];
  }
  
  // User operations
  async getUserById(id: string): Promise<AgencyUser | undefined> {
    const [user] = await db.select().from(agencyUsers).where(eq(agencyUsers.id, id));
    return user;
  }

  async getAgencyUsers(agencyId: number): Promise<AgencyUser[]> {
    return await db.select().from(agencyUsers).where(eq(agencyUsers.agencyId, agencyId));
  }

  async createAgencyUser(user: InsertAgencyUser): Promise<AgencyUser> {
    // Χρήση camelCase όπως ορίζεται στο schema του Drizzle
    const userToInsert = {
      id: user.id,
      agencyId: user.agencyId,
      name: user.name,
      email: user.email,
      password: user.password,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
      role: user.role,
      status: user.status || "active"
    };
    
    const [newUser] = await db.insert(agencyUsers).values(userToInsert).returning();
    return newUser;
  }

  async updateAgencyUser(id: string, data: Partial<InsertAgencyUser>): Promise<AgencyUser> {
    // Ensure agencyId is a number if it's included in the data
    const updateData = { ...data };
    if (typeof updateData.agencyId === 'string' && updateData.agencyId) {
      updateData.agencyId = parseInt(updateData.agencyId, 10);
    }

    // Διατήρηση των camelCase ονομάτων όπως στο schema
    const updateSet: any = {
      updatedAt: new Date()
    };
    
    if (updateData.agencyId !== undefined) updateSet.agencyId = updateData.agencyId;
    if (updateData.name !== undefined) updateSet.name = updateData.name;
    if (updateData.email !== undefined) updateSet.email = updateData.email;
    if (updateData.firstName !== undefined) updateSet.firstName = updateData.firstName;
    if (updateData.lastName !== undefined) updateSet.lastName = updateData.lastName;
    if (updateData.profileImageUrl !== undefined) updateSet.profileImageUrl = updateData.profileImageUrl;
    if (updateData.role !== undefined) updateSet.role = updateData.role;
    if (updateData.status !== undefined) updateSet.status = updateData.status;

    const [updatedUser] = await db
      .update(agencyUsers)
      .set(updateSet)
      .where(eq(agencyUsers.id, id))
      .returning();
    return updatedUser;
  }
  
  async getAllUsers(): Promise<AgencyUser[]> {
    return await db.select().from(agencyUsers);
  }
  
  // Booking operations
  async getBookingById(id: number): Promise<Booking | undefined> {
    try {
      // Ασφαλής χρήση Drizzle ORM με parameterized queries
      const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
      
      if (!booking) {
        return undefined;
      }
      
      // Φόρτωση των επιβατών της κράτησης με ασφαλή τρόπο
      const bookingPassengers = await db.select().from(passengers).where(eq(passengers.bookingId, id));
      
      // Προσθήκη των επιβατών στην κράτηση
      (booking as any).passengers = bookingPassengers;
      
      return booking;
    } catch (error) {
      console.error(`Error fetching booking with id ${id}:`, error);
      throw error;
    }
  }

  async getBookingsByAgencyId(agencyId: number): Promise<Booking[]> {
    console.log(`📚 Fetching bookings for agency ${agencyId}`);
    
    try {
      // Πρώτα φέρνουμε τις κρατήσεις
      const agencyBookings = await db
        .select()
        .from(bookings)
        .where(eq(bookings.agencyId, agencyId))
        .orderBy(bookings.createdAt);

      // Για κάθε κράτηση, φέρνουμε τους επιβάτες της
      const result = [];
      for (const booking of agencyBookings) {
        const bookingPassengers = await db
          .select()
          .from(passengers)
          .where(eq(passengers.bookingId, booking.id));
        
        result.push({
          ...booking,
          passengers: bookingPassengers,
          passengerCount: bookingPassengers.length
        });
      }
      
      console.log(`📚 Found bookings for agency ${agencyId}: ${result.length}`);
      
      return result;
    } catch (error) {
      console.error(`Error fetching bookings for agency ${agencyId}:`, error);
      throw error;
    }
  }

  async getBookingsByShipownerId(shipownerId: number): Promise<Booking[]> {
    try {
      // Ασφαλής φόρτωση κρατήσεων με Drizzle ORM
      const joinResult = await db.select()
        .from(bookings)
        .innerJoin(agencies, eq(bookings.agencyId, agencies.id))
        .where(eq(agencies.shipownerId, shipownerId));
      
      if (!joinResult || joinResult.length === 0) {
        return [];
      }
      
      // Εξαγωγή των κρατήσεων από το join result
      const bookingsOnly = joinResult.map(item => item.bookings);
      
      // Για κάθε κράτηση, φόρτωση των επιβατών της με ασφαλή τρόπο
      const bookingsWithPassengers = await Promise.all(
        bookingsOnly.map(async (booking) => {
          const bookingPassengers = await db.select().from(passengers)
            .where(eq(passengers.bookingId, booking.id));
          
          return {
            ...booking,
            passengers: bookingPassengers,
            passengerCount: bookingPassengers.length
          };
        })
      );
      
      return bookingsWithPassengers;
    } catch (error) {
      console.error(`Error fetching bookings for shipowner ${shipownerId}:`, error);
      throw error;
    }
  }

  async getBookedSeatCount(destination: string, date: Date): Promise<number> {
    try {
      // Μετατροπή της ημερομηνίας σε κατάλληλη μορφή YYYY-MM-DD για SQL
      const formattedDate = date instanceof Date
        ? date.toISOString().split('T')[0]
        : new Date(date).toISOString().split('T')[0];
      
      console.log(`🔍 Counting booked seats for destination: ${destination}, date: ${formattedDate}`);
      
      // Ασφαλής μέτρηση επιβατών με Drizzle ORM
      const bookedSeatsResult = await db
        .select({ count: sql<number>`count(${passengers.id})` })
        .from(passengers)
        .innerJoin(bookings, eq(passengers.bookingId, bookings.id))
        .where(
          and(
            eq(bookings.destination, destination),
            eq(bookings.date, formattedDate),
            ne(bookings.status, 'cancelled')
          )
        );
      
      const count = bookedSeatsResult[0]?.count || 0;
      console.log(`🎫 Found ${count} booked seats for destination ${destination} on ${formattedDate}`);
      
      // Επιστροφή του αποτελέσματος ή 0 αν δεν υπάρχουν αποτελέσματα
      return count;
    } catch (error) {
      console.error(`Error counting booked seats for ${destination} on ${date}:`, error);
      throw error;
    }
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    try {
      // Generate a booking number
      const bookingNumber = `ARG-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      
      // Μετατροπή της ημερομηνίας σε κατάλληλη μορφή για PostgreSQL
      const formattedDate = booking.date instanceof Date
        ? booking.date.toISOString().split('T')[0] // YYYY-MM-DD
        : new Date(booking.date).toISOString().split('T')[0];
      
      // Ασφαλής εισαγωγή κράτησης με Drizzle ORM
      const [newBooking] = await db.insert(bookings).values({
        bookingNumber: bookingNumber,
        agencyId: booking.agencyId,
        userId: booking.userId,
        destination: booking.destination,
        date: formattedDate,
        status: booking.status,
        paymentStatus: booking.paymentStatus || "reserved",
        departureTime: booking.departureTime || null
      }).returning();
      
      // Το newBooking έχει ήδη επιστραφεί από το Drizzle ORM
    
      // Δημιουργία των επιβατών για αυτή την κράτηση
      const insertedPassengers = [];
      
      // Για κάθε επιβάτη, εκτελούμε το SQL απευθείας
      for (let i = 0; i < booking.passengers.length; i++) {
        const passenger = booking.passengers[i];
        // Δημιουργία μοναδικού αριθμού εισιτηρίου: ARG-658754-521-01, ARG-658754-521-02, κλπ
        const ticketNumber = `${bookingNumber}-${(i + 1).toString().padStart(2, '0')}`;
        
        // Ασφαλής εισαγωγή επιβάτη με Drizzle ORM
        const [newPassenger] = await db.insert(passengers).values({
          bookingId: newBooking.id,
          ticketNumber: ticketNumber,
          fullName: passenger.fullName,
          documentId: passenger.documentId,
          phone: passenger.phone,
          email: passenger.email || null,
          ticketType: passenger.ticketType,
          gender: passenger.gender || null,
          nationality: passenger.nationality || null,
          ticketJourneyType: passenger.ticketJourneyType || null,
          birthDate: passenger.birthDate || null
        }).returning();
        
        insertedPassengers.push(newPassenger);
      }
      
      // Προσθήκη των επιβατών στην κράτηση και επιστροφή του αποτελέσματος
      newBooking.passengers = insertedPassengers;
      return newBooking;
    } catch (error) {
      console.error("Error creating booking:", error);
      throw error;
    }
  }

  async updateBookingStatus(id: number, status: "confirmed" | "pending" | "cancelled"): Promise<Booking> {
    try {
      // Ασφαλής ενημέρωση κράτησης με Drizzle ORM
      const [updatedBooking] = await db
        .update(bookings)
        .set({ 
          status: status, 
          updatedAt: new Date() 
        })
        .where(eq(bookings.id, id))
        .returning();
      
      if (!updatedBooking) {
        throw new Error(`Booking with id ${id} not found`);
      }
      
      // Ασφαλής φόρτωση των επιβατών της κράτησης με Drizzle ORM
      const bookingPassengers = await db.select().from(passengers).where(eq(passengers.bookingId, id));
      
      // Προσθήκη των επιβατών στην κράτηση
      updatedBooking.passengers = bookingPassengers;
      
      return updatedBooking;
    } catch (error) {
      console.error(`Error updating booking status for id ${id}:`, error);
      throw error;
    }
  }
  
  async getAllBookings(): Promise<Booking[]> {
    try {
      // Ασφαλής φόρτωση ενεργών κρατήσεων με Drizzle ORM
      const bookingsList = await db
        .select()
        .from(bookings)
        .where(ne(bookings.status, 'cancelled'))
        .orderBy(bookings.date);
      
      // Για κάθε κράτηση, φόρτωση των επιβατών της
      const bookingsWithPassengers = await Promise.all(
        bookingsList.map(async (booking) => {
          // Ασφαλής φόρτωση επιβατών με Drizzle ORM
          const bookingPassengers = await db.select().from(passengers).where(eq(passengers.bookingId, booking.id));
          
          return {
            ...booking,
            passengers: bookingPassengers,
            passengerCount: bookingPassengers.length
          };
        })
      );
      
      return bookingsWithPassengers;
    } catch (error) {
      console.error("Error fetching all bookings:", error);
      throw error;
    }
  }

  // Shipowner User operations
  async getShipownerUserByEmail(email: string): Promise<ShipownerUser | undefined> {
    const [user] = await db.select().from(shipownerUsers).where(eq(shipownerUsers.email, email));
    return user || undefined;
  }

  async createShipownerUser(user: InsertShipownerUser): Promise<ShipownerUser> {
    const [newUser] = await db.insert(shipownerUsers).values(user).returning();
    return newUser;
  }

  async updateShipownerUserLastLogin(id: string): Promise<void> {
    await db.update(shipownerUsers)
      .set({ lastLogin: new Date() })
      .where(eq(shipownerUsers.id, id));
  }

  // Ticket type operations
  async getTicketTypesByShipownerId(shipownerId: number): Promise<TicketType[]> {
    try {
      // Ασφαλής φόρτωση τύπων εισιτηρίων με Drizzle ORM
      const ticketTypesList = await db
        .select()
        .from(ticketTypes)
        .innerJoin(shipRoutes, eq(ticketTypes.routeId, shipRoutes.id))
        .innerJoin(ships, eq(shipRoutes.shipId, ships.id))
        .where(eq(ships.shipownerId, shipownerId))
        .orderBy(ticketTypes.sortOrder, ticketTypes.id);
      
      // Επιστροφή των τύπων εισιτηρίων
      return ticketTypesList.map(({ ticket_types }) => ticket_types);
    } catch (error) {
      console.error('Error in getTicketTypesByShipownerId:', error);
      return [];
    }
  }

  async getTicketTypesByRouteId(routeId: number): Promise<TicketType[]> {
    return await db.select().from(ticketTypes)
      .where(eq(ticketTypes.routeId, routeId))
      .orderBy(ticketTypes.sortOrder, ticketTypes.id);
  }

  async createTicketType(ticketType: InsertTicketType): Promise<TicketType> {
    const [newTicketType] = await db.insert(ticketTypes).values(ticketType).returning();
    return newTicketType;
  }

  async updateTicketType(id: number, data: Partial<InsertTicketType>): Promise<TicketType> {
    console.log('Storage updateTicketType called with:', { id, data });
    
    const [updatedTicketType] = await db.update(ticketTypes)
      .set(data)
      .where(eq(ticketTypes.id, id))
      .returning();
    
    console.log('Database update result:', updatedTicketType);
    
    // Μετατρέπω τα snake_case πεδία σε camelCase για συμβατότητα με TypeScript
    return {
      id: updatedTicketType.id,
      routeId: updatedTicketType.routeId,
      name: updatedTicketType.name,
      description: updatedTicketType.description,
      price: updatedTicketType.price,
      ageMin: updatedTicketType.ageMin,
      ageMax: updatedTicketType.ageMax,
      requiresId: updatedTicketType.requiresId,
      isActive: updatedTicketType.isActive,
      sortOrder: updatedTicketType.sortOrder,
      createdAt: updatedTicketType.createdAt
    } as TicketType;
  }

  async deleteTicketType(id: number): Promise<void> {
    await db.delete(ticketTypes).where(eq(ticketTypes.id, id));
  }

  async deleteTicketsByRouteId(routeId: number): Promise<void> {
    console.log(`🎫 Storage: Deleting tickets for route ${routeId}`);
    const result = await db.delete(ticketTypes).where(eq(ticketTypes.routeId, routeId));
    console.log(`✅ Storage: Deleted tickets result:`, result);
  }

  // Security operations
  async getRegistrationAttempts(ipAddress: string, since: Date): Promise<number> {
    try {
      // Ασφαλής μέτρηση προσπαθειών εγγραφής με Drizzle ORM
      const [result] = await db
        .select({ count: sql<number>`count(*)` })
        .from(registrationAttempts)
        .where(
          and(
            eq(registrationAttempts.ipAddress, ipAddress),
            gte(registrationAttempts.lastAttempt, since)
          )
        );
      
      return result?.count || 0;
    } catch (error) {
      console.error('Error checking registration attempts:', error);
      return 0;
    }
  }

  async recordRegistrationAttempt(ipAddress: string, email?: string): Promise<void> {
    try {
      await db.insert(registrationAttempts).values({
        ipAddress,
        email,
        attemptCount: 1,
        lastAttempt: new Date()
      });
    } catch (error) {
      console.error('Error recording registration attempt:', error);
    }
  }

  async blockIP(ipAddress: string, until: Date): Promise<void> {
    try {
      // Ασφαλής αποκλεισμός IP με Drizzle ORM
      await db
        .update(registrationAttempts)
        .set({ 
          blocked: true, 
          blockedUntil: until 
        })
        .where(eq(registrationAttempts.ipAddress, ipAddress));
    } catch (error) {
      console.error('Error blocking IP:', error);
    }
  }

  async logEmailVerification(email: string, token: string, ipAddress: string): Promise<void> {
    try {
      await db.insert(emailVerificationLogs).values({
        email,
        verificationToken: token,
        sentAt: new Date(),
        ipAddress
      });
    } catch (error) {
      console.error('Error logging email verification:', error);
    }
  }

  async getEmailVerificationByToken(token: string): Promise<EmailVerificationLog | undefined> {
    try {
      const [verification] = await db.select()
        .from(emailVerificationLogs)
        .where(eq(emailVerificationLogs.verificationToken, token));
      return verification || undefined;
    } catch (error) {
      console.error('Error getting email verification by token:', error);
      return undefined;
    }
  }

  async markEmailVerificationExpired(token: string): Promise<void> {
    try {
      await db.update(emailVerificationLogs)
        .set({ expired: true })
        .where(eq(emailVerificationLogs.verificationToken, token));
    } catch (error) {
      console.error('Error marking email verification expired:', error);
    }
  }

  async markEmailVerified(email: string, token: string): Promise<void> {
    try {
      await db.update(emailVerificationLogs)
        .set({ verifiedAt: new Date() })
        .where(and(
          eq(emailVerificationLogs.email, email),
          eq(emailVerificationLogs.verificationToken, token)
        ));
    } catch (error) {
      console.error('Error marking email verified:', error);
    }
  }

  async getShipownerByEmail(email: string): Promise<Shipowner | undefined> {
    try {
      const [shipowner] = await db.select()
        .from(shipowners)
        .where(eq(shipowners.email, email));
      return shipowner || undefined;
    } catch (error) {
      console.error('Error getting shipowner by email:', error);
      return undefined;
    }
  }

  async updateShipownerStatus(id: number, status: string): Promise<void> {
    try {
      await db.update(shipowners)
        .set({ status: status as any })
        .where(eq(shipowners.id, id));
    } catch (error) {
      console.error('Error updating shipowner status:', error);
    }
  }

  async updateShipownerApproval(id: number, approved: boolean, approvedBy: string): Promise<void> {
    try {
      await db.update(shipowners)
        .set({ 
          isApproved: approved,
          approvedBy,
          approvedAt: new Date()
        })
        .where(eq(shipowners.id, id));
    } catch (error) {
      console.error('Error updating shipowner approval:', error);
    }
  }

  async updateShipownerRejection(id: number, reason: string, rejectedBy: string): Promise<void> {
    try {
      await db.update(shipowners)
        .set({ 
          rejectionReason: reason,
          approvedBy: rejectedBy
        })
        .where(eq(shipowners.id, id));
    } catch (error) {
      console.error('Error updating shipowner rejection:', error);
    }
  }

  async createAdminNotification(notification: any): Promise<void> {
    try {
      await db.insert(adminNotifications).values(notification);
    } catch (error) {
      console.error('Error creating admin notification:', error);
    }
  }

  // Λείπει η deleteBooking μέθοδος - θα την προσθέσω
  async deleteBooking(id: number): Promise<void> {
    try {
      // Πρώτα διαγράφω τους επιβάτες
      await db.delete(passengers).where(eq(passengers.bookingId, id));
      // Μετά διαγράφω την κράτηση
      await db.delete(bookings).where(eq(bookings.id, id));
    } catch (error) {
      console.error('Error deleting booking:', error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();