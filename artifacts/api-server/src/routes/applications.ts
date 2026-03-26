import { Router } from "express";
import { db, applicationsTable, studentProfilesTable, internshipsTable, organizationsTable, milestonesTable, certificatesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth";
import { ApplyToInternshipBody, UpdateApplicationStatusBody } from "@workspace/api-zod";

const router = Router();

router.post("/", requireRole("student"), async (req, res) => {
  const parse = ApplyToInternshipBody.safeParse(req.body);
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
      res.status(404).json({ error: "Student profile not found" });
      return;
    }

    const existing = await db
      .select()
      .from(applicationsTable)
      .where(and(eq(applicationsTable.studentId, student.id), eq(applicationsTable.internshipId, parse.data.internshipId)));
    if (existing.length > 0) {
      res.status(400).json({ error: "Already applied to this internship" });
      return;
    }

    const [application] = await db
      .insert(applicationsTable)
      .values({
        studentId: student.id,
        internshipId: parse.data.internshipId,
        coverLetter: parse.data.coverLetter,
      })
      .returning();

    const [internship] = await db.select().from(internshipsTable).where(eq(internshipsTable.id, application.internshipId));
    const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, internship?.organizationId!));

    res.status(201).json({
      ...application,
      internshipTitle: internship?.title,
      organizationName: org?.name,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/my", requireRole("student"), async (req, res) => {
  try {
    const [student] = await db
      .select()
      .from(studentProfilesTable)
      .where(eq(studentProfilesTable.userId, req.session.userId!));
    if (!student) {
      res.json([]);
      return;
    }

    const applications = await db
      .select()
      .from(applicationsTable)
      .where(eq(applicationsTable.studentId, student.id));

    const enriched = await Promise.all(
      applications.map(async (app) => {
        const [internship] = await db.select().from(internshipsTable).where(eq(internshipsTable.id, app.internshipId));
        const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, internship?.organizationId!));
        return {
          ...app,
          internshipTitle: internship?.title,
          organizationName: org?.name,
        };
      })
    );
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/internship/:internshipId", requireRole("organization"), async (req, res) => {
  const internshipId = parseInt(req.params.internshipId);
  try {
    const [org] = await db
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.userId, req.session.userId!));
    if (!org) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    const applications = await db
      .select()
      .from(applicationsTable)
      .where(eq(applicationsTable.internshipId, internshipId));

    const enriched = await Promise.all(
      applications.map(async (app) => {
        const [student] = await db.select().from(studentProfilesTable).where(eq(studentProfilesTable.id, app.studentId));
        return { ...app, student };
      })
    );
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id/status", requireRole("organization"), async (req, res) => {
  const id = parseInt(req.params.id);
  const parse = UpdateApplicationStatusBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation error" });
    return;
  }
  try {
    const [application] = await db
      .update(applicationsTable)
      .set({ status: parse.data.status, updatedAt: new Date() })
      .where(eq(applicationsTable.id, id))
      .returning();

    if (!application) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    if (parse.data.status === "completed") {
      const milestones = await db
        .select()
        .from(milestonesTable)
        .where(eq(milestonesTable.applicationId, id));

      const totalHours = milestones.reduce((sum, m) => sum + m.hoursLogged, 0);
      const allSkills = [...new Set(milestones.flatMap((m) => m.skills || []))];

      await db
        .update(applicationsTable)
        .set({ totalHours })
        .where(eq(applicationsTable.id, id));

      const [internship] = await db.select().from(internshipsTable).where(eq(internshipsTable.id, application.internshipId));
      if (internship) {
        const existing = await db
          .select()
          .from(certificatesTable)
          .where(and(eq(certificatesTable.studentId, application.studentId), eq(certificatesTable.internshipId, application.internshipId)));

        if (existing.length === 0) {
          await db.insert(certificatesTable).values({
            studentId: application.studentId,
            internshipId: application.internshipId,
            organizationId: internship.organizationId,
            totalHours,
            skills: allSkills,
          });
        }
      }
    }

    const [internship] = await db.select().from(internshipsTable).where(eq(internshipsTable.id, application.internshipId));
    const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, internship?.organizationId!));

    res.json({
      ...application,
      internshipTitle: internship?.title,
      organizationName: org?.name,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
