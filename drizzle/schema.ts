import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Video generation requests and results
 */
export const videos = mysqlTable("videos", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Generation type and parameters
  generationType: mysqlEnum("generationType", ["text-to-video", "image-to-video"]).notNull(),
  prompt: text("prompt").notNull(),
  negativePrompt: text("negativePrompt"),
  
  // Video settings
  aspectRatio: varchar("aspectRatio", { length: 10 }),
  duration: varchar("duration", { length: 10 }).notNull(),
  resolution: varchar("resolution", { length: 10 }).notNull().default("720p"),
  generateAudio: boolean("generateAudio").notNull().default(true),
  
  // Advanced settings
  seed: int("seed"),
  enhancePrompt: boolean("enhancePrompt").default(true),
  autoFix: boolean("autoFix").default(true),
  
  // Reference images (for image-to-video)
  referenceImages: text("referenceImages"), // JSON array of URLs
  
  // Generation status and results
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).notNull().default("pending"),
  falRequestId: varchar("falRequestId", { length: 255 }),
  videoUrl: text("videoUrl"),
  errorMessage: text("errorMessage"),
  
  // Metadata
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type Video = typeof videos.$inferSelect;
export type InsertVideo = typeof videos.$inferInsert;

