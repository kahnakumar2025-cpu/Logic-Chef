import { db } from "./db";
import {
  projects, accessKeys,
  type Project, type InsertProject,
  type AccessKey, type InsertAccessKey
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Projects
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  createProject(project: InsertProject): Promise<Project>;
  updateProject(id: number, project: Partial<InsertProject>): Promise<Project | undefined>;
  deleteProject(id: number): Promise<void>;

  // Access Keys
  validateAccessKey(key: string): Promise<boolean>;
  createAccessKey(key: InsertAccessKey): Promise<AccessKey>;
}

export class DatabaseStorage implements IStorage {
  // Projects
  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects);
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async createProject(insertProject: InsertProject): Promise<Project> {
    const [project] = await db.insert(projects).values(insertProject).returning();
    return project;
  }

  async updateProject(id: number, updates: Partial<InsertProject>): Promise<Project | undefined> {
    const [project] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Access Keys
  async validateAccessKey(key: string): Promise<boolean> {
    // Check if key exists and is active
    const [accessKey] = await db
      .select()
      .from(accessKeys)
      .where(eq(accessKeys.key, key));
    
    return !!accessKey && (accessKey.isActive ?? false);
  }

  async createAccessKey(insertKey: InsertAccessKey): Promise<AccessKey> {
    const [key] = await db.insert(accessKeys).values(insertKey).returning();
    return key;
  }
}

export const storage = new DatabaseStorage();
