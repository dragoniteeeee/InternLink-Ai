import { Router } from "express";
import { db, usersTable, organizationsTable, internshipsTable, applicationsTable, studentProfilesTable, certificatesTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { requireRole } from "../lib/auth";
import { AdminVerifyOrganizationBody } from "@workspace/api-zod";

const router = Router();

router.get("/users", requireRole("admin"), async (req, res) => {
  try {
    const users = await db.select({
      id: usersTable.id,
      email: usersTable.email,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    }).from(usersTable);
    res.json(users);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/organizations", requireRole("admin"), async (req, res) => {
  try {
    const orgs = await db.select().from(organizationsTable);
    res.json(orgs);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/organizations/:id/verify", requireRole("admin"), async (req, res) => {
  const id = parseInt(req.params.id);
  const parse = AdminVerifyOrganizationBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation error" });
    return;
  }
  try {
    const [org] = await db
      .update(organizationsTable)
      .set({ verificationStatus: parse.data.status })
      .where(eq(organizationsTable.id, id))
      .returning();
    if (!org) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(org);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/internships", requireRole("admin"), async (req, res) => {
  try {
    const internships = await db.select().from(internshipsTable);
    const enriched = await Promise.all(internships.map(async (i) => {
      const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, i.organizationId));
      return { ...i, organizationName: org?.name, organizationLogoUrl: org?.logoUrl, applicationCount: 0 };
    }));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/stats", requireRole("admin"), async (req, res) => {
  try {
    const [studentCount] = await db.select({ count: sql<number>`count(*)` }).from(studentProfilesTable);
    const [orgCount] = await db.select({ count: sql<number>`count(*)` }).from(organizationsTable);
    const [internshipCount] = await db.select({ count: sql<number>`count(*)` }).from(internshipsTable);
    const [appCount] = await db.select({ count: sql<number>`count(*)` }).from(applicationsTable);
    const [completedCount] = await db.select({ count: sql<number>`count(*)` }).from(applicationsTable).where(eq(applicationsTable.status, "completed"));
    const [certCount] = await db.select({ count: sql<number>`count(*)` }).from(certificatesTable);

    const sectorRows = await db
      .select({ sector: internshipsTable.sector, count: sql<number>`count(*)` })
      .from(internshipsTable)
      .groupBy(internshipsTable.sector);

    res.json({
      totalStudents: Number(studentCount?.count || 0),
      totalOrganizations: Number(orgCount?.count || 0),
      totalInternships: Number(internshipCount?.count || 0),
      totalApplications: Number(appCount?.count || 0),
      totalCompleted: Number(completedCount?.count || 0),
      totalCertificates: Number(certCount?.count || 0),
      popularSectors: sectorRows.map((r) => ({ sector: r.sector, count: Number(r.count) })),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
