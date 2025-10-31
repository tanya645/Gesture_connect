// Reference: javascript_database integration blueprint
import {
  profiles,
  gestures,
  templates,
  communicationLogs,
  type Profile,
  type InsertProfile,
  type Gesture,
  type InsertGesture,
  type Template,
  type InsertTemplate,
  type CommunicationLog,
  type InsertCommunicationLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Profiles
  getProfile(id: string): Promise<Profile | undefined>;
  getAllProfiles(): Promise<Profile[]>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(id: string, updates: Partial<InsertProfile>): Promise<Profile | undefined>;
  deleteProfile(id: string): Promise<void>;

  // Gestures
  getGesture(id: string): Promise<Gesture | undefined>;
  getGesturesByProfile(profileId: string): Promise<Gesture[]>;
  createGesture(gesture: InsertGesture): Promise<Gesture>;
  deleteGesture(id: string): Promise<void>;

  // Templates
  getAllTemplates(): Promise<Template[]>;
  createTemplate(template: InsertTemplate): Promise<Template>;

  // Communication Logs
  getCommunicationLogs(profileId?: string): Promise<CommunicationLog[]>;
  createCommunicationLog(log: InsertCommunicationLog): Promise<CommunicationLog>;
}

export class DatabaseStorage implements IStorage {
  // Profiles
  async getProfile(id: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, id));
    return profile || undefined;
  }

  async getAllProfiles(): Promise<Profile[]> {
    return await db.select().from(profiles).orderBy(profiles.createdAt);
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const [profile] = await db
      .insert(profiles)
      .values(insertProfile)
      .returning();
    return profile;
  }

  async updateProfile(id: string, updates: Partial<InsertProfile>): Promise<Profile | undefined> {
    const [profile] = await db
      .update(profiles)
      .set(updates)
      .where(eq(profiles.id, id))
      .returning();
    return profile || undefined;
  }

  async deleteProfile(id: string): Promise<void> {
    await db.delete(profiles).where(eq(profiles.id, id));
  }

  // Gestures
  async getGesture(id: string): Promise<Gesture | undefined> {
    const [gesture] = await db.select().from(gestures).where(eq(gestures.id, id));
    return gesture || undefined;
  }

  async getGesturesByProfile(profileId: string): Promise<Gesture[]> {
    return await db
      .select()
      .from(gestures)
      .where(eq(gestures.profileId, profileId))
      .orderBy(gestures.createdAt);
  }

  async createGesture(insertGesture: InsertGesture): Promise<Gesture> {
    const [gesture] = await db
      .insert(gestures)
      .values(insertGesture)
      .returning();
    return gesture;
  }

  async deleteGesture(id: string): Promise<void> {
    await db.delete(gestures).where(eq(gestures.id, id));
  }

  // Templates
  async getAllTemplates(): Promise<Template[]> {
    return await db.select().from(templates).orderBy(templates.sortOrder);
  }

  async createTemplate(insertTemplate: InsertTemplate): Promise<Template> {
    const [template] = await db
      .insert(templates)
      .values(insertTemplate)
      .returning();
    return template;
  }

  // Communication Logs
  async getCommunicationLogs(profileId?: string): Promise<CommunicationLog[]> {
    if (profileId) {
      return await db
        .select()
        .from(communicationLogs)
        .where(eq(communicationLogs.profileId, profileId))
        .orderBy(desc(communicationLogs.createdAt));
    }
    return await db
      .select()
      .from(communicationLogs)
      .orderBy(desc(communicationLogs.createdAt));
  }

  async createCommunicationLog(insertLog: InsertCommunicationLog): Promise<CommunicationLog> {
    const [log] = await db
      .insert(communicationLogs)
      .values(insertLog)
      .returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
