import { Router } from "express";
import { db, savedInternshipsTable, studentProfilesTable, internshipsTable, organizationsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireRole } from "../lib/auth";
import { SaveInternshipBody } from "@workspace/api-zod";

const router = Router();

router.get("/", requireRole("student"), async (req, res) => {
  try {
    const [student] = await db
      .select()
      .from(studentProfilesTable)
      .where(eq(studentProfilesTable.userId, req.session.userId!));
    if (!student) {
      res.json([]);
      return;
    }

    const saved = await db
      .select()
      .from(savedInternshipsTable)
      .where(eq(savedInternshipsTable.studentId, student.id));

    const internships = await Promise.all(
      saved.map(async (s) => {
        const [internship] = await db.select().from(internshipsTable).where(eq(internshipsTable.id, s.internshipId));
        if (!internship) return null;
        const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, internship.organizationId));
        return {
          ...internship,
          organizationName: org?.name || "Unknown",
          organizationLogoUrl: org?.logoUrl || null,
          applicationCount: 0,
        };
      })
    );

    res.json(internships.filter(Boolean));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", requireRole("student"), async (req, res) => {
  const parse = SaveInternshipBody.safeParse(req.body);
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
      res.status(404).json({ error: "Not found" });
      return;
    }

    const existing = await db
      .select()
      .from(savedInternshipsTable)
      .where(and(eq(savedInternshipsTable.studentId, student.id), eq(savedInternshipsTable.internshipId, parse.data.internshipId)));

    if (existing.length > 0) {
      res.status(400).json({ error: "Already saved" });
      return;
    }

    await db.insert(savedInternshipsTable).values({
      studentId: student.id,
      internshipId: parse.data.internshipId,
    });

    res.status(201).json({ message: "Saved" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:internshipId", requireRole("student"), async (req, res) => {
  const internshipId = parseInt(req.params.internshipId);
  try {
    const [student] = await db
      .select()
      .from(studentProfilesTable)
      .where(eq(studentProfilesTable.userId, req.session.userId!));
    if (!student) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    await db
      .delete(savedInternshipsTable)
      .where(and(eq(savedInternshipsTable.studentId, student.id), eq(savedInternshipsTable.internshipId, internshipId)));
    res.json({ message: "Removed" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
