import { Router } from "express";
import * as ctrl from "../controllers/supportController.js";
import { requireAuth, requireRole } from "../middleware/authMiddleware.js";

const router = Router();
// Publik (tanpa login): info dasar usaha & nomor WA admin untuk halaman pelanggan
router.get("/public/config", ctrl.publicConfig);

// Terproteksi
router.get("/support-data", requireAuth, ctrl.supportData);

router.get("/bank-accounts", requireAuth, ctrl.listBankAccounts);
router.post("/bank-accounts", requireAuth, requireRole("Admin"), ctrl.createBankAccount);
router.patch("/bank-accounts/:id", requireAuth, requireRole("Admin"), ctrl.updateBankAccount);
router.put("/bank-accounts/:id", requireAuth, requireRole("Admin"), ctrl.updateBankAccount);
router.delete("/bank-accounts/:id", requireAuth, requireRole("Admin"), ctrl.deleteBankAccount);

router.get("/wa-templates", requireAuth, ctrl.listWaTemplates);
router.patch("/wa-templates/:key", requireAuth, requireRole("Admin"), ctrl.updateWaTemplate);
router.put("/wa-templates/:key", requireAuth, requireRole("Admin"), ctrl.updateWaTemplate);

router.get("/settings", requireAuth, ctrl.listSettings);
router.put("/settings/:key", requireAuth, requireRole("Admin"), ctrl.updateSetting);
router.patch("/settings/:key", requireAuth, requireRole("Admin"), ctrl.updateSetting);

export default router;
