import { db } from "./db";
import { sql } from "drizzle-orm";

export async function initializeDatabase() {
  try {
    console.log("🚀 Initializing database tables...");

    // Create shipowners table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS shipowners (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20),
        address VARCHAR(255),
        city VARCHAR(100),
        tax_id VARCHAR(20),
        logo_url VARCHAR(1024),
        description TEXT,
        email_verified BOOLEAN DEFAULT false,
        verification_token VARCHAR(255),
        verification_token_expiry TIMESTAMP,
        is_approved BOOLEAN DEFAULT false,
        approved_by VARCHAR(255),
        approved_at TIMESTAMP,
        status VARCHAR(20) DEFAULT 'pending' NOT NULL,
        rejection_reason TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create ships table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS ships (
        id SERIAL PRIMARY KEY,
        shipowner_id INTEGER NOT NULL REFERENCES shipowners(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        capacity INTEGER NOT NULL DEFAULT 255,
        description TEXT,
        image_url VARCHAR(1024),
        is_active BOOLEAN DEFAULT true,
        ship_type VARCHAR(50) DEFAULT 'ferry',
        year_built INTEGER,
        imo_number VARCHAR(50),
        length VARCHAR(10),
        width VARCHAR(10),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create ship routes table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS ship_routes (
        id SERIAL PRIMARY KEY,
        ship_id INTEGER NOT NULL REFERENCES ships(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        route_stops TEXT NOT NULL,
        route_times TEXT,
        departure_time VARCHAR(10) NOT NULL,
        arrival_time VARCHAR(10),
        duration VARCHAR(50),
        operating_days TEXT NOT NULL,
        daily_capacity INTEGER DEFAULT 100,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("✅ Database tables initialized successfully");
    return true;
  } catch (error) {
    console.error("❌ Error initializing database:", error);
    return false;
  }
}