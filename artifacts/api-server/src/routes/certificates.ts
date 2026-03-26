import { Router } from "express";
import { db, certificatesTable, studentProfilesTable, internshipsTable, organizationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireRole } from "../lib/auth";

const router = Router();

async function enrichCertificate(cert: any) {
  const [student] = await db.select().from(studentProfilesTable).where(eq(studentProfilesTable.id, cert.studentId));
  const [internship] = await db.select().from(internshipsTable).where(eq(internshipsTable.id, cert.internshipId));
  const [org] = await db.select().from(organizationsTable).where(eq(organizationsTable.id, cert.organizationId));

  return {
    ...cert,
    studentName: student?.name,
    internshipTitle: internship?.title,
    organizationName: org?.name,
    verificationUrl: `/api/certificates/${cert.id}`,
  };
}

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
    const certs = await db
      .select()
      .from(certificatesTable)
      .where(eq(certificatesTable.studentId, student.id));

    const enriched = await Promise.all(certs.map(enrichCertificate));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [cert] = await db
      .select()
      .from(certificatesTable)
      .where(eq(certificatesTable.id, req.params.id));
    if (!cert) {
      res.status(404).json({ error: "Certificate not found" });
      return;
    }
    const enriched = await enrichCertificate(cert);
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
