import { pgTable, text, serial, jsonb, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Projects Table
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  downloadUrl: text("download_url").notNull(),
  tutorialUrl: text("tutorial_url"), // YouTube link
  optionalInputs: jsonb("optional_inputs").$type<string[]>(), // Array of field labels e.g. ["Name", "GF Name"]
  createdAt: timestamp("created_at").defaultNow(),
});

// Access Keys Table
export const accessKeys = pgTable("access_keys", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertProjectSchema = createInsertSchema(projects).omit({ 
  id: true, 
  createdAt: true 
});

export const insertAccessKeySchema = createInsertSchema(accessKeys).omit({ 
  id: true, 
  createdAt: true 
});

// Types
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type AccessKey = typeof accessKeys.$inferSelect;
export type InsertAccessKey = z.infer<typeof insertAccessKeySchema>;
