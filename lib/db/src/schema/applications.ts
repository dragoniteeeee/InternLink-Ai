import { pgTable, serial, integer, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentProfilesTable } from "./students";
import { internshipsTable } from "./internships";

export const applicationStatusEnum = pgEnum("application_status", ["applied", "shortlisted", "accepted", "rejected", "completed"]);

export const applicationsTable = pgTable("applications", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentProfilesTable.id, { onDelete: "cascade" }),
  internshipId: integer("internship_id").notNull().references(() => internshipsTable.id, { onDelete: "cascade" }),
  status: applicationStatusEnum("status").default("applied").notNull(),
  coverLetter: text("cover_letter"),
  totalHours: integer("total_hours").default(0),
  appliedAt: timestamp("applied_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertApplicationSchema = createInsertSchema(applicationsTable).omit({ id: true, appliedAt: true, updatedAt: true });
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applicationsTable.$inferSelect;
