import { pgTable, serial, integer, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { studentProfilesTable } from "./students";
import { internshipsTable } from "./internships";
import { organizationsTable } from "./organizations";

export const certificatesTable = pgTable("certificates", {
  id: uuid("id").primaryKey().defaultRandom(),
  studentId: integer("student_id").notNull().references(() => studentProfilesTable.id),
  internshipId: integer("internship_id").notNull().references(() => internshipsTable.id),
  organizationId: integer("organization_id").notNull().references(() => organizationsTable.id),
  totalHours: integer("total_hours").default(0),
  skills: text("skills").array().default([]),
  issuedAt: timestamp("issued_at").defaultNow().notNull(),
});

export const insertCertificateSchema = createInsertSchema(certificatesTable).omit({ id: true, issuedAt: true });
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;
export type Certificate = typeof certificatesTable.$inferSelect;
