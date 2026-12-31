import { Router } from "express";
import * as ctrl from "../controllers/menuController.js";
import { optionalAuth, requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
// Publik (tanpa login): estimator pelanggan hanya menerima item aktif
router.get("/", optionalAuth, ctrl.list);

// Terproteksi: hanya Admin yang bisa ubah template harga
router.post("/", requireAuth, requireRole("Admin"), ctrl.create);
router.patch("/:id", requireAuth, requireRole("Admin"), ctrl.update);
router.put("/:id", requireAuth, requireRole("Admin"), ctrl.update);
router.delete("/:id", requireAuth, requireRole("Admin"), ctrl.remove);

export default router;
