"use client";
import { useState, useRef, useEffect } from "react";

const API = "http://localhost:8000";
const PERKIRAAN_DETIK = 15;

// TODO 3: halaman Ringkas
export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [loading, setLoading] = useState(false);
  const [detik, setDetik] = useState(0);
  const [poin, setPoin] = useState("");
  const [kategori, setKategori] = useState("");
  const [galat, setGalat] = useState("");
  const [info, setInfo] = useState("");
  const ctrl = useRef(null);

  useEffect(() => {
    if (!loading) return;
    setDetik(0);
    const t = setInterval(() => setDetik((d) => d + 1), 1000);
    return () => clearInterval(t);
  }, [loading]);

  async function ringkas() {
    ctrl.current = new AbortController();
    setLoading(true);
    setGalat("");
    setInfo("");
    setPoin("");
    setKategori("");
    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: ctrl.current.signal,
      });
      if (r.status === 502) throw new Error("Layanan AI sedang bermasalah atau keluarannya tidak valid. Coba lagi.");
      if (r.status === 422) throw new Error("Teks tidak memenuhi syarat panjang (minimal 50 karakter).");
      if (!r.ok) throw new Error(`Terjadi kesalahan (${r.status}).`);
      const data = await r.json();
      setPoin(data.poin.join("\n"));
      setKategori(data.kategori);
    } catch (e) {
      if (e.name === "AbortError") setInfo("Permintaan dibatalkan.");
      else if (e instanceof TypeError) setGalat("Server tidak dapat dihubungi. Pastikan FastAPI menyala.");
      else setGalat(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Ringkas pengumuman</h1>
      <textarea
        rows={8}
        style={{ width: "100%" }}
        placeholder="Tempel teks pengumuman (minimal 50 karakter)"
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
      />
      <div style={{ marginTop: 8 }}>
        <button onClick={ringkas} disabled={loading || teks.trim().length < 50}>
          {loading ? "Memproses…" : "Ringkas"}
        </button>
        {loading && (
          <button onClick={() => ctrl.current.abort()} style={{ marginLeft: 8 }}>
            Batalkan
          </button>
        )}
      </div>
      {loading && (
        <p role="status">
          Sedang meringkas… {detik} detik (perkiraan sekitar {PERKIRAAN_DETIK} detik)
        </p>
      )}
      {info && <p role="status">{info}</p>}
      {galat && (
        <p role="alert" style={{ color: "crimson" }}>
          {galat}
        </p>
      )}
      {poin && (
        <section style={{ marginTop: 16 }}>
          <span style={{ background: "#eef", padding: "2px 8px", borderRadius: 4 }}>Dibuat AI</span>
          <span style={{ marginLeft: 8 }}>Kategori: {kategori}</span>
          <p style={{ fontSize: 13 }}>AI bisa keliru. Periksa dan edit sebelum dipakai.</p>
          <textarea rows={5} style={{ width: "100%" }} value={poin} onChange={(e) => setPoin(e.target.value)} />
        </section>
      )}
    </main>
  );
}
