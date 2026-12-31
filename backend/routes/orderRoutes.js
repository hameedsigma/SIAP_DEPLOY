import { Router } from "express";
import * as ctrl from "../controllers/orderController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
// Publik (tanpa login): pelanggan mengirim form permintaan
router.post("/", ctrl.create);

// Terproteksi: hanya pengguna admin/kasir/staf yang sudah login
router.get("/", requireAuth, ctrl.list);
router.get("/:id", requireAuth, ctrl.getById);
router.patch("/:id", requireAuth, ctrl.update);
router.put("/:id", requireAuth, ctrl.update);
router.delete("/:id", requireAuth, requireRole("Admin"), ctrl.remove);

export default router;
