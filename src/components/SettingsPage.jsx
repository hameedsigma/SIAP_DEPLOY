// ============================================================
//  SettingsPage.jsx — M1: Pengaturan Sistem & Keamanan Akun
// ============================================================
import React, { useEffect, useState } from "react";
import { Settings, ChefHat, ShieldCheck, Bell, Check, Send, KeyRound, AlertCircle } from "lucide-react";
import { Card, SectionTitle, Button, Badge } from "./ui";
import { getAdminWa, setAdminWa, formatWaDisplay, waAdminLink } from "../whatsapp";
import { useAppContext } from "../AppContext";
import { api } from "../api";

export default function SettingsPage() {
  const { settings, saveAppSetting, authUser, apiConnected } = useAppContext();
  const [notifications, setNotifications] = useState(true);
  const [businessName, setBusinessName] = useState(settings.business_name || "Dapur Pejabat");
  const [businessTagline, setBusinessTagline] = useState(
    settings.business_tagline || "Solusi konsumsi acara profesional"
  );
  const [saved, setSaved] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [waInput, setWaInput] = useState(formatWaDisplay(settings.admin_whatsapp || getAdminWa()));
  const [waSaved, setWaSaved] = useState(false);

  // Ubah password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwMsg, setPwMsg] = useState(null); // { ok, text }
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    setBusinessName(settings.business_name || "Dapur Pejabat");
    setBusinessTagline(settings.business_tagline || "Solusi konsumsi acara profesional");
    if (settings.admin_whatsapp) setWaInput(formatWaDisplay(settings.admin_whatsapp));
  }, [settings]);

  const saveWa = async () => {
    const digits = setAdminWa(waInput);
    setWaInput(formatWaDisplay(digits));
    try {
      await saveAppSetting("admin_whatsapp", digits);
      setWaSaved(true);
      setTimeout(() => setWaSaved(false), 2000);
    } catch (err) {
      alert(`Gagal menyimpan nomor WA: ${err.message}`);
    }
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      await Promise.all([
        saveAppSetting("business_name", businessName.trim() || "Dapur Pejabat"),
        saveAppSetting("business_tagline", businessTagline.trim()),
      ]);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      alert(`Gagal menyimpan profil: ${err.message}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 8) {
      setPwMsg({ ok: false, text: "Password baru minimal 8 karakter." });
      return;
    }
    setPwSaving(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setPwMsg({ ok: true, text: "Password berhasil diperbarui." });
    } catch (err) {
      setPwMsg({ ok: false, text: err.message || "Gagal memperbarui password." });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <>
      <SectionTitle
        eyebrow="PREFERENCES · M1"
        title="Pengaturan Sistem"
        subtitle="Profil usaha, nomor WhatsApp admin, sesi aktif, dan keamanan akun."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Profil workspace */}
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-gold-soft p-3 text-amber-700"><ChefHat /></div>
            <div>
              <h3 className="font-bold">Profil workspace</h3>
              <p className="text-xs text-zinc-500">
                {apiConnected ? "Tersimpan langsung di database MySQL" : "Tersimpan lokal di browser"}
              </p>
            </div>
          </div>
          <div className="space-y-4">
            <label className="block text-xs font-semibold text-zinc-600">
              Nama usaha
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400"
              />
            </label>
            <label className="block text-xs font-semibold text-zinc-600">
              Tagline
              <input
                value={businessTagline}
                onChange={(e) => setBusinessTagline(e.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400"
              />
            </label>
            <div>
              <label className="block text-xs font-semibold text-zinc-600">
                Nomor WhatsApp admin
                <input
                  value={waInput}
                  onChange={(e) => setWaInput(e.target.value)}
                  placeholder="08xxxxxxxxxx atau +628xx"
                  className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400"
                />
              </label>
              <div className="mt-2 flex gap-2">
                <Button variant="light" onClick={saveWa}>
                  {waSaved ? <><Check size={13} className="text-emerald-600" /> Tersimpan</> : "Simpan nomor WA"}
                </Button>
                <a
                  href={waAdminLink("Halo, tes nomor WhatsApp admin Dapur Pejabat.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                >
                  <Send size={12} /> Tes buka WA
                </a>
              </div>
              <p className="mt-1 text-[10px] text-zinc-400">
                Nomor ini dipakai di halaman pelanggan publik dan seluruh tombol WhatsApp.
              </p>
            </div>
            <Button variant="yellow" onClick={handleSaveProfile} disabled={savingProfile}>
              {saved ? <><Check size={15} /> Profil tersimpan</> : savingProfile ? "Menyimpan..." : "Simpan profil usaha"}
            </Button>
          </div>
        </Card>

        {/* Ubah password */}
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-rose-50 p-3 text-rose-700"><KeyRound /></div>
            <div>
              <h3 className="font-bold">Ubah password</h3>
              <p className="text-xs text-zinc-500">Wajib ganti password default sebelum dipakai publik</p>
            </div>
          </div>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <label className="block text-xs font-semibold text-zinc-600">
              Password saat ini
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400"
              />
            </label>
            <label className="block text-xs font-semibold text-zinc-600">
              Password baru (minimal 8 karakter)
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400"
              />
            </label>
            {pwMsg && (
              <p
                className={`flex items-start gap-1.5 rounded-xl px-3 py-2 text-xs font-medium ${
                  pwMsg.ok
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {pwMsg.ok ? <Check size={14} className="mt-0.5 shrink-0" /> : <AlertCircle size={14} className="mt-0.5 shrink-0" />}
                <span>{pwMsg.text}</span>
              </p>
            )}
            <Button type="submit" variant="dark" disabled={pwSaving || !apiConnected}>
              {pwSaving ? "Memperbarui..." : "Perbarui password"}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-between rounded-xl border border-zinc-100 p-3">
            <span className="flex items-center gap-2 text-sm">
              <Bell size={15} className="text-zinc-500" /> Notifikasi pesanan baru
            </span>
            <button
              type="button"
              onClick={() => setNotifications(!notifications)}
              className={`relative h-6 w-11 rounded-full transition ${notifications ? "bg-gold" : "bg-zinc-200"}`}
            >
              <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${notifications ? "left-6" : "left-1"}`} />
            </button>
          </div>
        </Card>

        {/* Sesi aktif */}
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><ShieldCheck /></div>
            <div>
              <h3 className="font-bold">Sesi & autentikasi aktif</h3>
              <p className="text-xs text-zinc-500">Halaman admin dilindungi JWT; halaman pelanggan tetap publik tanpa login.</p>
            </div>
          </div>
          <div className="rounded-xl bg-zinc-50 p-4">
            <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
              <div>
                <p className="text-xs text-zinc-400">Pengguna aktif</p>
                <p className="mt-0.5 font-semibold">{authUser?.name || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Email</p>
                <p className="mt-0.5 truncate font-semibold">{authUser?.email || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Peran</p>
                <p className="mt-0.5 font-semibold">{authUser?.role || "—"}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Status API</p>
                <div className="mt-0.5">
                  <Badge tone={apiConnected ? "green" : "neutral"}>
                    {apiConnected ? "JWT + MySQL aktif" : "Offline"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
