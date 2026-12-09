"use client";
import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API = "http://localhost:8000/matkul";

export default function Beranda() {
  const [daftar, setDaftar] = useState([]);
  const [status, setStatus] = useState("memuat");
  const [form, setForm] = useState({ kode: "", nama: "", sks: "" });
  const [errors, setErrors] = useState({});
  const [pesan, setPesan] = useState("");

  async function muat() {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("status " + res.status);
      setDaftar(await res.json());
      setStatus("ok");
    } catch (e) {
      setStatus("gagal");
    }
  }

  useEffect(() => {
    muat();
  }, []);

  function ubah(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function kirim(e) {
    e.preventDefault();
    setErrors({});
    setPesan("");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: form.kode,
          nama: form.nama,
          sks: form.sks === "" ? null : Number(form.sks),
        }),
      });
      if (res.status === 201) {
        setPesan("Mata kuliah berhasil ditambahkan");
        setForm({ kode: "", nama: "", sks: "" });
        muat();
      } else if (res.status === 422) {
        const { detail } = await res.json();
        const errs = {};
        detail.forEach((d) => {
          errs[d.loc[d.loc.length - 1]] = d.msg;
        });
        setErrors(errs);
      } else if (res.status === 409) {
        const { detail } = await res.json();
        setErrors({ kode: detail });
      }
    } catch (e) {
      setPesan("Gagal terhubung ke server");
    }
  }

  const merah = { color: "crimson", margin: "2px 0" };

  return (
    <main style={{ padding: 24 }}>
      <h1>Mata kuliah</h1>

      {status === "memuat" && <p>Memuat...</p>}
      {status === "gagal" && <p style={merah}>Gagal memuat data dari server</p>}
      {daftar.map((m) => (
        <KartuMatkul key={m.kode} kode={m.kode} nama={m.nama} sks={m.sks} />
      ))}

      <h2>Tambah mata kuliah</h2>
      <form onSubmit={kirim}>
        <div>
          <input name="kode" placeholder="Kode (IF25-22014)" value={form.kode} onChange={ubah} />
          {errors.kode && <p style={merah}>{errors.kode}</p>}
        </div>
        <div>
          <input name="nama" placeholder="Nama" value={form.nama} onChange={ubah} />
          {errors.nama && <p style={merah}>{errors.nama}</p>}
        </div>
        <div>
          <input name="sks" placeholder="SKS" value={form.sks} onChange={ubah} />
          {errors.sks && <p style={merah}>{errors.sks}</p>}
        </div>
        <button type="submit">Tambah</button>
      </form>
      {pesan && <p style={{ color: "green" }}>{pesan}</p>}
    </main>
  );
}
