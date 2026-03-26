import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import studentsRouter from "./students";
import organizationsRouter from "./organizations";
import internshipsRouter from "./internships";
import applicationsRouter from "./applications";
import milestonesRouter from "./milestones";
import certificatesRouter from "./certificates";
import recommendationsRouter from "./recommendations";
import savedInternshipsRouter from "./saved_internships";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/students", studentsRouter);
router.use("/organizations", organizationsRouter);
router.use("/internships", internshipsRouter);
router.use("/applications", applicationsRouter);
router.use("/milestones", milestonesRouter);
router.use("/certificates", certificatesRouter);
router.use("/recommendations", recommendationsRouter);
router.use("/saved-internships", savedInternshipsRouter);
router.use("/admin", adminRouter);

export default router;
