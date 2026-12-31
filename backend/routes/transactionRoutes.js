import { Router } from "express";
import * as ctrl from "../controllers/transactionController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
router.use(requireAuth);
router.get("/", ctrl.list);
router.post("/", requireRole("Admin", "Kasir"), ctrl.create);

export default router;
