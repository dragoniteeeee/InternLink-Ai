import { Router } from "express";
import { db, internshipsTable, organizationsTable, studentProfilesTable } from "@workspace/db";
import { eq, and, ilike, gte, lte, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth";
import { CreateInternshipBody, UpdateInternshipBody, ListInternshipsQueryParams } from "@workspace/api-zod";

const router = Router();

async function enrichInternship(internship: any) {
  const [org] = await db
    .select({ name: organizationsTable.name, logoUrl: organizationsTable.logoUrl })
    .from(organizationsTable)
    .where(eq(organizationsTable.id, internship.organizationId));

  const [countResult] = await db
    .select({ count: sql<number>`count(*)` })
    .from(internshipsTable)
    .where(eq(internshipsTable.id, internship.id));

  return {
    ...internship,
    organizationName: org?.name || "Unknown",
    organizationLogoUrl: org?.logoUrl || null,
    applicationCount: 0,
  };
}

router.get("/my/posted", requireRole("organization"), async (req, res) => {
  try {
    const [org] = await db
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.userId, req.session.userId!));
    if (!org) {
      res.json([]);
      return;
    }
    const internships = await db
      .select()
      .from(internshipsTable)
      .where(eq(internshipsTable.organizationId, org.id));

    const enriched = await Promise.all(internships.map(enrichInternship));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const query = ListInternshipsQueryParams.safeParse(req.query);
    const filters = query.success ? query.data : {};

    let baseQuery = db.select().from(internshipsTable).$dynamic();
    const conditions: any[] = [eq(internshipsTable.isActive, true)];

    if (filters.sector) {
      conditions.push(ilike(internshipsTable.sector, `%${filters.sector}%`));
    }
    if (filters.mode) {
      conditions.push(eq(internshipsTable.mode, filters.mode as any));
    }
    if (filters.location) {
      conditions.push(ilike(internshipsTable.location as any, `%${filters.location}%`));
    }
    if (filters.search) {
      conditions.push(ilike(internshipsTable.title, `%${filters.search}%`));
    }

    if (conditions.length > 0) {
      baseQuery = baseQuery.where(and(...conditions));
    }

    const internships = await baseQuery;
    const enriched = await Promise.all(internships.map(enrichInternship));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/", requireRole("organization"), async (req, res) => {
  const parse = CreateInternshipBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation error", message: parse.error.message });
    return;
  }
  try {
    const [org] = await db
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.userId, req.session.userId!));
    if (!org) {
      res.status(404).json({ error: "Organization not found" });
      return;
    }
    if (org.verificationStatus !== "approved") {
      res.status(403).json({ error: "Organization not verified yet" });
      return;
    }

    const [internship] = await db
      .insert(internshipsTable)
      .values({ ...parse.data, organizationId: org.id })
      .returning();

    const enriched = await enrichInternship(internship);
    res.status(201).json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const [internship] = await db
      .select()
      .from(internshipsTable)
      .where(eq(internshipsTable.id, id));
    if (!internship) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    const enriched = await enrichInternship(internship);
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/:id", requireRole("organization"), async (req, res) => {
  const id = parseInt(req.params.id);
  const parse = UpdateInternshipBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation error" });
    return;
  }
  try {
    const [org] = await db
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.userId, req.session.userId!));
    if (!org) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    const [internship] = await db
      .update(internshipsTable)
      .set(parse.data)
      .where(and(eq(internshipsTable.id, id), eq(internshipsTable.organizationId, org.id)))
      .returning();
    if (!internship) {
      res.status(404).json({ error: "Not found or not authorized" });
      return;
    }
    const enriched = await enrichInternship(internship);
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    if (req.session.role === "admin") {
      await db.delete(internshipsTable).where(eq(internshipsTable.id, id));
    } else if (req.session.role === "organization") {
      const [org] = await db
        .select()
        .from(organizationsTable)
        .where(eq(organizationsTable.userId, req.session.userId!));
      if (!org) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }
      await db
        .delete(internshipsTable)
        .where(and(eq(internshipsTable.id, id), eq(internshipsTable.organizationId, org.id)));
    } else {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    res.json({ message: "Deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
