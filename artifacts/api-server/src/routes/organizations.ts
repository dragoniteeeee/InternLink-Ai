import { Router } from "express";
import { db, organizationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../lib/auth";
import { UpdateOrgProfileBody } from "@workspace/api-zod";

const router = Router();

router.get("/profile", requireRole("organization"), async (req, res) => {
  try {
    const [org] = await db
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.userId, req.session.userId!));
    if (!org) {
      res.status(404).json({ error: "Organization not found" });
      return;
    }
    res.json(org);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.put("/profile", requireRole("organization"), async (req, res) => {
  const parse = UpdateOrgProfileBody.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({ error: "Validation error" });
    return;
  }
  try {
    const [org] = await db
      .update(organizationsTable)
      .set(parse.data)
      .where(eq(organizationsTable.userId, req.session.userId!))
      .returning();
    res.json(org);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  try {
    const orgs = await db
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.verificationStatus, "approved"));
    res.json(orgs);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const [org] = await db
      .select()
      .from(organizationsTable)
      .where(eq(organizationsTable.id, id));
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

export default router;
