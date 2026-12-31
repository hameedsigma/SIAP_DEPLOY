import * as authService from "../services/authService.js";
import { ok } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body || {});
  return ok(res, 200, "Login berhasil", data);
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getProfile(req.user.sub);
  return ok(res, 200, "Sesi aktif", { user });
});

export const logout = asyncHandler(async (_req, res) => {
  return ok(res, 200, "Logout berhasil", { loggedOut: true });
});

export const changePassword = asyncHandler(async (req, res) => {
  const data = await authService.changePassword(req.user.sub, req.body || {});
  return ok(res, 200, "Password berhasil diperbarui", data);
});
