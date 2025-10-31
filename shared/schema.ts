import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, real, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Child Profiles
export const profiles = pgTable("profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  avatarColor: text("avatar_color").notNull().default("purple"),
  sensitivity: real("sensitivity").notNull().default(0.7),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const profilesRelations = relations(profiles, ({ many }) => ({
  gestures: many(gestures),
  communicationLogs: many(communicationLogs),
}));

// Custom Gestures
export const gestures = pgTable("gestures", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  profileId: varchar("profile_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  label: text("label").notNull(),
  emoji: text("emoji").notNull(),
  trainingData: jsonb("training_data").notNull(),
  confidenceThreshold: real("confidence_threshold").notNull().default(0.8),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const gesturesRelations = relations(gestures, ({ one }) => ({
  profile: one(profiles, {
    fields: [gestures.profileId],
    references: [profiles.id],
  }),
}));

// Communication Templates (predefined phrases)
export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emoji: text("emoji").notNull(),
  label: text("label").notNull(),
  category: text("category").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Communication Logs
export const communicationLogs = pgTable("communication_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  profileId: varchar("profile_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  emoji: text("emoji"),
  type: text("type").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const communicationLogsRelations = relations(communicationLogs, ({ one }) => ({
  profile: one(profiles, {
    fields: [communicationLogs.profileId],
    references: [profiles.id],
  }),
}));

// Insert Schemas
export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  createdAt: true,
});

export const insertGestureSchema = createInsertSchema(gestures).omit({
  id: true,
  createdAt: true,
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
});

export const insertCommunicationLogSchema = createInsertSchema(communicationLogs).omit({
  id: true,
  createdAt: true,
});

// Types
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type Gesture = typeof gestures.$inferSelect;
export type InsertGesture = z.infer<typeof insertGestureSchema>;

export type Template = typeof templates.$inferSelect;
export type InsertTemplate = z.infer<typeof insertTemplateSchema>;

export type CommunicationLog = typeof communicationLogs.$inferSelect;
export type InsertCommunicationLog = z.infer<typeof insertCommunicationLogSchema>;
