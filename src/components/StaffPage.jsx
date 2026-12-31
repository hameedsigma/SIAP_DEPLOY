// ============================================================
//  StaffPage.jsx — M2: Pengguna & Staf
// ============================================================
import React, { useState } from "react";
import { Plus, UserRound, ShieldCheck, X, ChevronDown } from "lucide-react";
import { Card, SectionTitle, Button, Badge, SimBanner, EmptyState } from "./ui";

const ROLES = ["Admin", "Kasir", "Staf Operasional"];

function roleBadge(role) {
  if (role === "Admin") return { tone: "yellow", label: "Admin" };
  if (role === "Kasir") return { tone: "blue", label: "Kasir" };
  return { tone: "neutral", label: "Staf Operasional" };
}

export default function StaffPage({ staff, setStaff }) {
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [added, setAdded] = useState(false);

  const filtered = staff.filter(s =>
    (s.name + s.email + s.role).toLowerCase().includes(query.toLowerCase())
  );

  const toggleStatus = id => {
    setStaff(prev =>
      prev.map(s =>
        s.id === id ? { ...s, status: s.status === "Aktif" ? "Nonaktif" : "Aktif" } : s
      )
    );
  };

  const removeStaff = id => {
    if (!confirm("Hapus pengguna ini? (aksi simulasi, data lokal)")) return;
    setStaff(prev => prev.filter(s => s.id !== id));
  };

  const handleAdd = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const entry = Object.fromEntries(f.entries());
    const newId = `USR-${String(staff.length + 1).padStart(3, "0")}`;
    setStaff(prev => [
      ...prev,
      {
        id: newId,
        name: entry.name,
        email: entry.email,
        phone: entry.phone || "-",
        role: entry.role,
        status: "Aktif",
        joined: "12 Nov 2026",
      },
    ]);
    setShowAdd(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
    e.target.reset?.();
  };

  return (
    <>
      <SectionTitle
        eyebrow="TEAM MANAGEMENT · M2"
        title="Pengguna & Staf"
        subtitle="Kelola akun admin, kasir, dan staf operasional beserta perannya."
        action={
          <Button variant="yellow" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Tambah pengguna
          </Button>
        }
      />
      <SimBanner message="Pengelolaan pengguna bersifat lokal. Autentikasi server, hak akses nyata, dan penyimpanan data belum tersedia di tahap ini." />

      {added && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Pengguna dummy berhasil ditambahkan ke state lokal.
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4">
          <div>
            <h3 className="font-bold">Daftar pengguna</h3>
            <p className="mt-0.5 text-xs text-zinc-500">{filtered.length} pengguna terdaftar · data dummy</p>
          </div>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Cari nama, email, peran..."
            className="w-56 rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-amber-400"
          />
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="Tidak ada pengguna" desc="Coba ubah kata kunci pencarian." icon={UserRound} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Nama</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Telepon</th>
                  <th className="px-5 py-3 font-semibold">Peran</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map(s => {
                  const rb = roleBadge(s.role);
                  return (
                    <tr key={s.id} className="hover:bg-zinc-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold">{s.name}</p>
                        <p className="text-xs text-zinc-400">{s.id} · gabung {s.joined}</p>
                      </td>
                      <td className="px-5 py-4 text-zinc-500">{s.email}</td>
                      <td className="px-5 py-4 text-zinc-500">{s.phone}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5">
                          {s.role === "Admin" && <ShieldCheck size={13} className="text-amber-600" />}
                          <Badge tone={rb.tone}>{rb.label}</Badge>
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <Badge tone={s.status === "Aktif" ? "green" : "neutral"}>{s.status}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-3 text-xs font-semibold">
                          <button
                            onClick={() => toggleStatus(s.id)}
                            className="text-amber-700 hover:underline"
                          >
                            {s.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                          <button
                            onClick={() => removeStaff(s.id)}
                            className="text-rose-600 hover:underline"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <form onSubmit={handleAdd} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Tambah pengguna (simulasi)</h3>
              <button type="button" onClick={() => setShowAdd(false)} className="rounded-xl p-2 hover:bg-zinc-100">
                <X size={18} />
              </button>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Data hanya tersimpan di state lokal prototype. Tidak ada akun nyata yang dibuat.
            </p>
            <div className="mt-4 space-y-4">
              <label className="block text-xs font-semibold text-zinc-600">
                Nama lengkap *
                <input required name="name" placeholder="Nama pengguna" className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400" />
              </label>
              <label className="block text-xs font-semibold text-zinc-600">
                Email *
                <input required name="email" type="email" placeholder="nama@dapurpejabat.id" className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400" />
              </label>
              <label className="block text-xs font-semibold text-zinc-600">
                Nomor telepon
                <input name="phone" placeholder="08xxxxxxxxxx" className="mt-2 w-full rounded-xl border border-zinc-200 p-3 text-sm font-normal outline-none focus:border-amber-400" />
              </label>
              <label className="block text-xs font-semibold text-zinc-600">
                Peran *
                <div className="relative mt-2">
                  <select name="role" defaultValue="Kasir" className="w-full appearance-none rounded-xl border border-zinc-200 bg-white p-3 pr-8 text-sm outline-none focus:border-amber-400">
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                  <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                </div>
              </label>
            </div>
            <Button variant="yellow" className="mt-5 w-full" type="submit">
              Simpan pengguna
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
