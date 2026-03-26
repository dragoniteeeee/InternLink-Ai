import { Router } from "express";
import { db, internshipsTable, studentProfilesTable, organizationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireRole } from "../lib/auth";

const router = Router();

function computeScore(student: any, internship: any): { score: number; matchReasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  const studentSkills: string[] = (student.skills || []).map((s: string) => s.toLowerCase());
  const requiredSkills: string[] = (internship.requiredSkills || []).map((s: string) => s.toLowerCase());
  const matchedSkills = studentSkills.filter((s) => requiredSkills.includes(s));
  if (matchedSkills.length > 0) {
    const skillScore = (matchedSkills.length / Math.max(requiredSkills.length, 1)) * 40;
    score += skillScore;
    reasons.push(`Skills match: ${matchedSkills.slice(0, 3).join(", ")}`);
  }

  const preferredSectors: string[] = (student.preferredSectors || []).map((s: string) => s.toLowerCase());
  if (preferredSectors.includes((internship.sector || "").toLowerCase())) {
    score += 30;
    reasons.push(`Sector match: ${internship.sector}`);
  }

  if (student.city && internship.location) {
    if (internship.location.toLowerCase().includes(student.city.toLowerCase()) ||
        student.city.toLowerCase().includes(internship.location.toLowerCase())) {
      score += 20;
      reasons.push(`Location match: ${internship.location}`);
    }
  }

  if (internship.mode === "remote") {
    score += 5;
    reasons.push("Remote position available");
  }

  const interests: string[] = (student.interests || []).map((i: string) => i.toLowerCase());
  if (interests.some((i) => internship.description?.toLowerCase().includes(i))) {
    score += 5;
    reasons.push("Matches your interests");
  }

  return { score: Math.min(Math.round(score), 100), matchReasons: reasons };
}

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

    const internships = await db
      .select()
      .from(internshipsTable)
      .where(eq(internshipsTable.isActive, true));

    const scored = await Promise.all(
      internships.map(async (internship) => {
        const [org] = await db
          .select({ name: organizationsTable.name, logoUrl: organizationsTable.logoUrl })
          .from(organizationsTable)
          .where(eq(organizationsTable.id, internship.organizationId));

        const { score, matchReasons } = computeScore(student, internship);
        return {
          internship: {
            ...internship,
            organizationName: org?.name || "Unknown",
            organizationLogoUrl: org?.logoUrl || null,
            applicationCount: 0,
          },
          score,
          matchReasons,
        };
      })
    );

    const sorted = scored.sort((a, b) => b.score - a.score).slice(0, 10);
    res.json(sorted);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
