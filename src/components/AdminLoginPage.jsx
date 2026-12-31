// ============================================================
//  AdminLoginPage.jsx — Halaman login khusus workspace /admin
//  Halaman pelanggan ("/") TIDAK memerlukan login.
// ============================================================
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChefHat, Lock, Mail, Eye, EyeOff, AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "./ui";
import { useAppContext } from "../AppContext";

export default function AdminLoginPage() {
  const { login } = useAppContext();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message || "Gagal login. Periksa kembali email dan password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-[#f6f6f3] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gold text-ink shadow-lg shadow-amber-900/10">
            <ChefHat size={28} />
          </div>
          <h1 className="text-xl font-extrabold tracking-wide text-ink">DAPUR PEJABAT</h1>
          <p className="mt-1 text-xs font-semibold tracking-[.2em] text-zinc-400">
            WORKSPACE ADMIN & STAF
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-zinc-200/80 bg-white p-7 shadow-soft"
        >
          <div className="mb-5">
            <h2 className="text-lg font-bold text-ink">Masuk ke panel admin</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Gunakan akun admin, kasir, atau staf operasional yang terdaftar.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <label className="block text-xs font-semibold text-zinc-600">
              Email
              <div className="relative mt-2">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@dapurpejabat.id"
                  className="w-full rounded-xl border border-zinc-200 py-3 pl-10 pr-3 text-sm font-normal outline-none focus:border-amber-400"
                />
              </div>
            </label>

            <label className="block text-xs font-semibold text-zinc-600">
              Password
              <div className="relative mt-2">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                <input
                  type={showPass ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full rounded-xl border border-zinc-200 py-3 pl-10 pr-10 text-sm font-normal outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Sembunyikan password" : "Lihat password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
          </div>

          <Button type="submit" variant="yellow" className="mt-6 w-full" disabled={loading}>
            {loading ? "Memverifikasi..." : "Masuk ke Admin"}
          </Button>
        </form>

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-ink"
          >
            <ArrowLeft size={14} /> Kembali ke halaman pelanggan (tanpa login)
          </Link>
        </div>
      </div>
    </div>
  );
}
