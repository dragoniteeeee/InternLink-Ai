import { Router } from "express";
import { db, milestonesTable, applicationsTable, studentProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireRole } from "../lib/auth";
import { CreateMilestoneBody } from "@workspace/api-zod";

const router = Router();

router.post("/", requireRole("student"), async (req, res) => {
  const parse = CreateMilestoneBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation error" });
    return;
  }
  try {
    const [student] = await db
      .select()
      .from(studentProfilesTable)
      .where(eq(studentProfilesTable.userId, req.session.userId!));
    if (!student) {
      res.status(404).json({ error: "Student not found" });
      return;
    }

    const [application] = await db
      .select()
      .from(applicationsTable)
      .where(eq(applicationsTable.id, parse.data.applicationId));
    if (!application || application.studentId !== student.id) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    if (application.status !== "accepted") {
      res.status(400).json({ error: "Can only log milestones for accepted internships" });
      return;
    }

    const [milestone] = await db
      .insert(milestonesTable)
      .values({
        applicationId: parse.data.applicationId,
        title: parse.data.title,
        description: parse.data.description,
        hoursLogged: parse.data.hoursLogged,
        skills: parse.data.skills || [],
        date: parse.data.date ? new Date(parse.data.date) : new Date(),
      })
      .returning();

    res.status(201).json(milestone);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/application/:applicationId", requireRole("student"), async (req, res) => {
  const applicationId = parseInt(req.params.applicationId);
  try {
    const [student] = await db
      .select()
      .from(studentProfilesTable)
      .where(eq(studentProfilesTable.userId, req.session.userId!));
    if (!student) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const milestones = await db
      .select()
      .from(milestonesTable)
      .where(eq(milestonesTable.applicationId, applicationId));
    res.json(milestones);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
