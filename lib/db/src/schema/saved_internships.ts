import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentProfilesTable } from "./students";
import { internshipsTable } from "./internships";

export const savedInternshipsTable = pgTable("saved_internships", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentProfilesTable.id, { onDelete: "cascade" }),
  internshipId: integer("internship_id").notNull().references(() => internshipsTable.id, { onDelete: "cascade" }),
  savedAt: timestamp("saved_at").defaultNow().notNull(),
});

export const insertSavedInternshipSchema = createInsertSchema(savedInternshipsTable).omit({ id: true, savedAt: true });
export type InsertSavedInternship = z.infer<typeof insertSavedInternshipSchema>;
export type SavedInternship = typeof savedInternshipsTable.$inferSelect;
