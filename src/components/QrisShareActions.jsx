// ============================================================
//  QrisShareActions.jsx — Helper salin & unduh gambar QRIS
//  Membantu admin melampirkan foto QRIS ke chat WhatsApp
//  (karena link wa.me hanya mendukung teks, bukan file gambar).
// ============================================================
import React, { useState } from "react";
import { Copy, Download, Check, AlertCircle } from "lucide-react";

/** Konversi data URL gambar apa pun (PNG/JPG/WEBP) ke Blob PNG via canvas */
function dataUrlToPngBlob(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas tidak tersedia"));
        return;
      }
      // Latar putih agar QR tetap kontras jika PNG transparan
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Gagal konversi PNG"))),
        "image/png"
      );
    };
    img.onerror = () => reject(new Error("Gagal memuat gambar"));
    img.src = dataUrl;
  });
}

export async function copyQrisToClipboard(dataUrl) {
  if (!dataUrl) return { ok: false, message: "Belum ada gambar QRIS." };
  if (!navigator.clipboard?.write || typeof window.ClipboardItem === "undefined") {
    return {
      ok: false,
      message: "Browser ini tidak mendukung salin gambar. Gunakan tombol Unduh lalu lampirkan di WA.",
    };
  }
  try {
    const blob = await dataUrlToPngBlob(dataUrl);
    await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
    return { ok: true, message: "Disalin! Tempel (Ctrl+V) di chat WA." };
  } catch {
    return {
      ok: false,
      message: "Gagal menyalin gambar. Gunakan tombol Unduh lalu lampirkan di WA.",
    };
  }
}

export function downloadQrisImage(dataUrl, filename = "qris-dapur-pejabat.png") {
  if (!dataUrl) return;
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function QrisShareActions({ qrisImage, className = "" }) {
  const [feedback, setFeedback] = useState(null); // { ok, message }

  if (!qrisImage) return null;

  const handleCopy = async () => {
    const res = await copyQrisToClipboard(qrisImage);
    setFeedback(res);
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className={className}>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-violet-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-violet-700 transition hover:bg-violet-100"
        >
          {feedback?.ok ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
          {feedback?.ok ? "Gambar disalin" : "Salin gambar"}
        </button>
        <button
          type="button"
          onClick={() => downloadQrisImage(qrisImage)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-zinc-700 transition hover:bg-zinc-100"
        >
          <Download size={12} /> Unduh QRIS
        </button>
      </div>
      {feedback && (
        <p
          className={`mt-1.5 flex items-start gap-1 text-[11px] font-medium ${
            feedback.ok ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {feedback.ok ? (
            <Check size={12} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={12} className="mt-0.5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </p>
      )}
    </div>
  );
}
