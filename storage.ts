import { type User, type InsertUser, type UserLocation, type InsertUserLocation, users, userLocations } from "@shared/schema";
import { db } from "../db/index";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getUserLocation(userId: string): Promise<UserLocation | undefined>;
  saveUserLocation(location: InsertUserLocation): Promise<UserLocation>;
  updateUserLocation(id: string, latitude: string, longitude: string, address?: string): Promise<UserLocation | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async getUserLocation(userId: string): Promise<UserLocation | undefined> {
    const result = await db.select()
      .from(userLocations)
      .where(eq(userLocations.userId, userId))
      .limit(1);
    return result[0];
  }

  async saveUserLocation(location: InsertUserLocation): Promise<UserLocation> {
    const result = await db.insert(userLocations).values(location).returning();
    return result[0];
  }

  async updateUserLocation(id: string, latitude: string, longitude: string, address?: string): Promise<UserLocation | undefined> {
    const updateData: any = { latitude, longitude };
    if (address) {
      updateData.address = address;
    }
    
    const result = await db.update(userLocations)
      .set(updateData)
      .where(eq(userLocations.id, id))
      .returning();
    return result[0];
  }
}

export const storage = new DatabaseStorage();
