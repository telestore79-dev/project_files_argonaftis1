// In-memory storage για πλοιοκτήτες και πλοία
interface Shipowner {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  taxId?: string;
  status: string;
  verificationToken: string;
  createdAt: Date;
}

interface Ship {
  id: number;
  shipownerId: number;
  name: string;
  shipType: string;
  capacity: number;
  imoNumber?: string;
  yearBuilt?: number;
  length?: string;
  width?: string;
  description?: string;
  isActive?: boolean;
  createdAt: Date;
}

interface Route {
  id: number;
  shipId: number;
  name: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  regularPrice: string;
  reducedPrice: string;
  description?: string;
  isActive: boolean;
  operatingDays: string;
  dailyCapacity: number;
  routeStops?: string;
  routeTimes?: string;
  createdAt: Date;
}

interface TicketType {
  id: number;
  name: string;
  description?: string;
  price: number;
  ageMin?: number;
  ageMax?: number;
  requiresId: boolean;
  shipId: number;
  routeId: number;
  createdAt: Date;
}

class MemoryStorage {
  private shipowners: Map<number, Shipowner> = new Map();
  private ships: Map<number, Ship> = new Map();
  public routes: Map<number, Route> = new Map();
  private ticketTypes: Map<number, TicketType> = new Map();
  private shipownerCounter = 1;
  private shipCounter = 1;
  private routeCounter = 1;
  private ticketTypeCounter = 1;

  constructor() {
    this.addTestData();
  }

  private addTestData() {
    // Add test shipowner with fixed ID 17
    const testShipowner: Shipowner = {
      id: 17,
      name: "Test Company", 
      email: "1@1.gr",
      phone: "1234567890",
      address: "Test Address",
      city: "Αθήνα",
      taxId: "123456789",
      status: "approved",
      verificationToken: "test-token",
      createdAt: new Date()
    };
    
    this.shipowners.set(testShipowner.id, testShipowner);
    this.shipownerCounter = Math.max(this.shipownerCounter, testShipowner.id + 1);
    console.log(`✅ Added test shipowner: ${testShipowner.email} (ID: ${testShipowner.id})`);

    // Add test ship
    const testShip: Ship = {
      id: 1,
      shipownerId: 17,
      name: "Πλοίο Τεστ",
      shipType: "Ferry",
      capacity: 300,
      imoNumber: null,
      yearBuilt: 2020,
      length: "150",
      width: "25", 
      description: "Τεστ πλοίο για επίδειξη",
      isActive: true,
      createdAt: new Date()
    };

    this.ships.set(testShip.id, testShip);
    this.shipCounter = Math.max(this.shipCounter, testShip.id + 1);
    console.log(`🚢 Added test ship: ${testShip.name} (ID: ${testShip.id})`);

    // Add test route
    const testRoute: Route = {
      id: 1,
      shipId: 1,
      name: "Πειραιάς - Μύκονος",
      origin: "Πειραιάς", 
      destination: "Μύκονος",
      departureTime: "08:00",
      arrivalTime: "12:30",
      duration: "270",
      regularPrice: "4500",
      reducedPrice: "3600",
      description: "Ημερήσιο δρομολόγιο προς Μύκονος",
      isActive: true,
      operatingDays: "[\"monday\",\"tuesday\",\"wednesday\",\"thursday\",\"friday\"]",
      dailyCapacity: 150,
      routeStops: "[\"Πειραιάς\",\"Σύρος\",\"Μύκονος\"]", 
      routeTimes: "[\"08:00\",\"10:15\",\"12:30\"]",
      createdAt: new Date()
    };

    this.routes.set(testRoute.id, testRoute);
    this.routeCounter = Math.max(this.routeCounter, testRoute.id + 1);
    console.log(`🗺️ Added test route: ${testRoute.name} (ID: ${testRoute.id})`);
  }

  // Shipowner methods
  async createShipowner(data: Omit<Shipowner, 'id' | 'createdAt'>): Promise<Shipowner> {
    const shipowner: Shipowner = {
      ...data,
      id: this.shipownerCounter++,
      createdAt: new Date()
    };
    
    this.shipowners.set(shipowner.id, shipowner);
    console.log(`✅ Created shipowner: ${shipowner.name} (ID: ${shipowner.id})`);
    return shipowner;
  }

  async getShipownerByEmail(email: string): Promise<Shipowner | null> {
    const shipownerArray = Array.from(this.shipowners.values());
    for (const shipowner of shipownerArray) {
      if (shipowner.email === email) {
        return shipowner;
      }
    }
    return null;
  }

  async getShipownerById(id: number): Promise<Shipowner | null> {
    return this.shipowners.get(id) || null;
  }

  // Ship methods
  async createShip(data: Omit<Ship, 'id' | 'createdAt'>): Promise<Ship> {
    const ship: Ship = {
      ...data,
      id: this.shipCounter++,
      isActive: data.isActive !== undefined ? data.isActive : true,
      createdAt: new Date()
    };
    
    this.ships.set(ship.id, ship);
    console.log(`🚢 Created ship: ${ship.name} (ID: ${ship.id})`);
    return ship;
  }

  async getShipsByShipownerId(shipownerId: number): Promise<Ship[]> {
    const ships: Ship[] = [];
    const shipArray = Array.from(this.ships.values());
    for (const ship of shipArray) {
      if (ship.shipownerId === shipownerId) {
        ships.push(ship);
      }
    }
    return ships;
  }

  async updateShip(shipId: number, updates: Partial<Ship>): Promise<Ship> {
    const existingShip = this.ships.get(shipId);
    if (!existingShip) {
      throw new Error(`Ship with ID ${shipId} not found`);
    }

    const updatedShip = {
      ...existingShip,
      ...updates,
      id: shipId, // Ensure ID doesn't change
      createdAt: existingShip.createdAt // Preserve creation date
    };

    this.ships.set(shipId, updatedShip);
    console.log(`🚢 Updated ship: ${updatedShip.name} (ID: ${shipId})`);
    return updatedShip;
  }

  async getShipById(shipId: number): Promise<Ship | null> {
    return this.ships.get(shipId) || null;
  }

  // Route methods
  async createRoute(data: Omit<Route, 'id' | 'createdAt'>): Promise<Route> {
    const route: Route = {
      ...data,
      id: this.routeCounter++,
      createdAt: new Date()
    };
    
    this.routes.set(route.id, route);
    console.log(`🗺️ Created route: ${route.name} (ID: ${route.id})`);
    return route;
  }

  async getRoutesByShipId(shipId: number): Promise<Route[]> {
    const routes: Route[] = [];
    const routeArray = Array.from(this.routes.values());
    for (const route of routeArray) {
      if (route.shipId === shipId) {
        routes.push(route);
      }
    }
    return routes;
  }

  async getRouteById(routeId: number): Promise<Route | null> {
    return this.routes.get(routeId) || null;
  }

  async getAllRoutes(): Promise<Route[]> {
    return Array.from(this.routes.values());
  }

  async getRoutesByShipownerId(shipownerId: number): Promise<Route[]> {
    const routes: Route[] = [];
    const ships = await this.getShipsByShipownerId(shipownerId);
    const shipIds = ships.map(ship => ship.id);
    
    const routeArray = Array.from(this.routes.values());
    for (const route of routeArray) {
      if (shipIds.includes(route.shipId)) {
        routes.push(route);
      }
    }
    return routes;
  }

  async deleteRoute(routeId: number): Promise<boolean> {
    const exists = this.routes.has(routeId);
    if (exists) {
      this.routes.delete(routeId);
      console.log(`🗑️ Deleted route with ID: ${routeId}`);
      return true;
    }
    console.log(`❌ Route with ID ${routeId} not found for deletion`);
    return false;
  }

  async deleteShip(shipId: number): Promise<boolean> {
    const exists = this.ships.has(shipId);
    if (exists) {
      // Πρώτα διαγράφουμε όλα τα δρομολόγια του πλοίου
      const routes = Array.from(this.routes.values()).filter(route => route.shipId === shipId);
      for (const route of routes) {
        this.routes.delete(route.id);
      }
      
      // Διαγράφουμε και τους τύπους εισιτηρίων του πλοίου
      const ticketTypes = Array.from(this.ticketTypes.values()).filter(tt => tt.shipId === shipId);
      for (const ticketType of ticketTypes) {
        this.ticketTypes.delete(ticketType.id);
      }
      
      // Μετά διαγράφουμε το πλοίο
      this.ships.delete(shipId);
      console.log(`🗑️ Deleted ship with ID: ${shipId} and its ${routes.length} routes and ${ticketTypes.length} ticket types`);
      return true;
    }
    console.log(`❌ Ship with ID ${shipId} not found for deletion`);
    return false;
  }

  // Ticket Type methods
  async createTicketType(data: Omit<TicketType, 'id' | 'createdAt'>): Promise<TicketType> {
    const ticketType: TicketType = {
      id: this.ticketTypeCounter++,
      ...data,
      createdAt: new Date()
    };
    this.ticketTypes.set(ticketType.id, ticketType);
    console.log(`🎫 Created ticket type: ${ticketType.name} (ID: ${ticketType.id})`);
    return ticketType;
  }

  async getTicketTypesByShipownerId(shipownerId: number): Promise<TicketType[]> {
    // Βρίσκουμε τα πλοία του πλοιοκτήτη
    const shipownerShips = Array.from(this.ships.values()).filter(ship => ship.shipownerId === shipownerId);
    const shipIds = shipownerShips.map(ship => ship.id);
    
    // Βρίσκουμε τους τύπους εισιτηρίων για αυτά τα πλοία
    const ticketTypes = Array.from(this.ticketTypes.values()).filter(tt => shipIds.includes(tt.shipId));
    
    console.log(`🎫 Found ${ticketTypes.length} ticket types for shipowner ${shipownerId}`);
    return ticketTypes;
  }

  async getTicketTypesByRouteId(routeId: number): Promise<TicketType[]> {
    return Array.from(this.ticketTypes.values()).filter(tt => tt.routeId === routeId);
  }

  async deleteTicketType(ticketTypeId: number): Promise<boolean> {
    const exists = this.ticketTypes.has(ticketTypeId);
    if (exists) {
      this.ticketTypes.delete(ticketTypeId);
      console.log(`🗑️ Deleted ticket type with ID: ${ticketTypeId}`);
      return true;
    }
    console.log(`❌ Ticket type with ID ${ticketTypeId} not found for deletion`);
    return false;
  }

  // Debug methods
  getAllShipowners(): Shipowner[] {
    return Array.from(this.shipowners.values());
  }

  getAllShips(): Ship[] {
    return Array.from(this.ships.values());
  }
}

export const memoryStorage = new MemoryStorage();