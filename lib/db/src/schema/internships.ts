import { pgTable, serial, integer, text, timestamp, boolean, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { organizationsTable } from "./organizations";

export const internshipModeEnum = pgEnum("internship_mode", ["onsite", "remote", "hybrid"]);

export const internshipsTable = pgTable("internships", {
  id: serial("id").primaryKey(),
  organizationId: integer("organization_id").notNull().references(() => organizationsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  requiredSkills: text("required_skills").array().default([]),
  sector: text("sector").notNull(),
  mode: internshipModeEnum("mode").notNull(),
  location: text("location"),
  durationWeeks: integer("duration_weeks"),
  workingHours: text("working_hours"),
  eligibilityCriteria: text("eligibility_criteria"),
  applicationDeadline: timestamp("application_deadline"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInternshipSchema = createInsertSchema(internshipsTable).omit({ id: true, createdAt: true });
export type InsertInternship = z.infer<typeof insertInternshipSchema>;
export type Internship = typeof internshipsTable.$inferSelect;
