import { Router } from "express";
import { db, studentProfilesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth";
import { UpdateStudentProfileBody } from "@workspace/api-zod";

const router = Router();

function profileCompleteness(profile: any): number {
  const fields = ["name", "school", "gradeLevel", "city", "bio", "availability", "linkedinUrl"];
  const arrayFields = ["skills", "interests", "preferredSectors"];
  let filled = 0;
  const total = fields.length + arrayFields.length;
  for (const f of fields) {
    if (profile[f]) filled++;
  }
  for (const f of arrayFields) {
    if (profile[f] && profile[f].length > 0) filled++;
  }
  return Math.round((filled / total) * 100);
}

router.get("/profile", requireRole("student"), async (req, res) => {
  try {
    const [profile] = await db
      .select()
      .from(studentProfilesTable)
      .where(eq(studentProfilesTable.userId, req.session.userId!));
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }
    res.json({ ...profile, profileCompleteness: profileCompleteness(profile) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/profile", requireRole("student"), async (req, res) => {
  const parse = UpdateStudentProfileBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation error" });
    return;
  }
  try {
    const [profile] = await db
      .update(studentProfilesTable)
      .set(parse.data)
      .where(eq(studentProfilesTable.userId, req.session.userId!))
      .returning();
    res.json({ ...profile, profileCompleteness: profileCompleteness(profile) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const [profile] = await db
      .select()
      .from(studentProfilesTable)
      .where(eq(studentProfilesTable.id, id));
    if (!profile) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json({ ...profile, profileCompleteness: profileCompleteness(profile) });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
