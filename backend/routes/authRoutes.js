import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as ctrl from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak percobaan login. Silakan coba lagi dalam 1 menit.",
    data: null,
    meta: null,
  },
});

const router = Router();
router.post("/login", loginLimiter, ctrl.login);
router.get("/me", requireAuth, ctrl.me);
router.post("/logout", requireAuth, ctrl.logout);
router.post("/change-password", requireAuth, ctrl.changePassword);

export default router;
