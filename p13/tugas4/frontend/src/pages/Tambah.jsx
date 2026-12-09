import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const KaloriPerMenit = { Kardio: 7, Permainan: 6.5, Kekuatan: 5, Kelenturan: 3.5 }
const AWAL = { judul: '', kategori: 'Kardio', tanggal: '', durasi: '' }
const API_URL = 'http://127.0.0.1:8000/saran-olahraga'

export default function Tambah() {
    const navigate = useNavigate()
    const { tambah } = useKoleksi()
    const [form, setForm] = useState(AWAL)
    const [galat, setGalat] = useState('')

    // State untuk fitur Asisten AI
    const [deskripsiAI, setDeskripsiAI] = useState('')
    const [memuatAI, setMemuatAI] = useState(false)
    const [galatAI, setGalatAI] = useState('')
    const [dariAI, setDariAI] = useState(false)
    const abortRef = useRef(null)

    const durasi = parseFloat(form.durasi) || 0
    const hitungkalori = Math.round(durasi * (KaloriPerMenit[form.kategori] || 0))

    const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const mintaSaranAI = async () => {
        if (deskripsiAI.trim().length < 10) {
            setGalatAI('Tuliskan cerita aktivitas minimal 10 karakter.')
            return
        }

        if (abortRef.current) abortRef.current.abort()
        const controller = new AbortController()
        abortRef.current = controller

        setMemuatAI(true)
        setGalatAI('')

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ deskripsi: deskripsiAI.trim() }),
                signal: controller.signal,
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({}))
                throw new Error(err.detail || `Server mengembalikan status ${res.status}`)
            }

            const data = await res.json()
            setForm((prev) => ({
                ...prev,
                judul: data.judul,
                kategori: data.kategori,
                durasi: String(data.durasi),
            }))
            setDariAI(true)
        } catch (err) {
            if (err.name === 'AbortError') {
                setGalatAI('Permintaan saran AI dibatalkan.')
            } else if (err instanceof TypeError) {
                setGalatAI('Server AI tidak dapat dihubungi. Pastikan FastAPI menyala.')
            } else {
                setGalatAI(err.message)
            }
        } finally {
            setMemuatAI(false)
            abortRef.current = null
        }
    }

    const batalAI = () => {
        if (abortRef.current) abortRef.current.abort()
    }

    const simpan = (e) => {
        e.preventDefault()
        if (!form.judul.trim() || form.judul.trim().length < 3) {
            setGalat('Judul harus diisi dan minimal 3 karakter.')
            return
        }
        setGalat('')

        tambah({ ...form, judul: form.judul.trim(), durasi: durasi, kalori: hitungkalori })
        navigate('/koleksi')
    }

    return (
      <form className="formulir" id="form-tambah" onSubmit={simpan} noValidate>
        <h1>Tambah Latihan</h1>

        {/* Bagian Asisten AI */}
        <div
          style={{
            border: '1px solid #cbd5e1',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '16px',
            backgroundColor: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label htmlFor="deskripsi-ai" style={{ fontWeight: 'bold', margin: 0 }}>
              Asisten Isi Otomatis (AI)
            </label>
            {dariAI && (
              <span
                style={{
                  fontSize: '12px',
                  backgroundColor: '#dbeafe',
                  color: '#1e40af',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  fontWeight: '600',
                }}
              >
                Saran AI (dapat diedit)
              </span>
            )}
          </div>

          <textarea
            id="deskripsi-ai"
            rows={2}
            placeholder="Contoh: Main futsal bareng teman selama 45 menit di lapangan kampus"
            value={deskripsiAI}
            onChange={(e) => setDeskripsiAI(e.target.value)}
            disabled={memuatAI}
            style={{ width: '100%', padding: '8px', marginBottom: '8px', borderRadius: '4px' }}
          />

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button type="button" onClick={mintaSaranAI} disabled={memuatAI}>
              {memuatAI ? 'Menganalisis aktivitas…' : 'Minta Saran AI'}
            </button>
            {memuatAI && (
              <button type="button" onClick={batalAI}>
                Batal
              </button>
            )}
          </div>

          {galatAI && (
            <p role="alert" style={{ color: '#b91c1c', marginTop: '8px', marginBottom: 0 }}>
              {galatAI}
            </p>
          )}
        </div>

        {galat && <p role="alert">{galat}</p>}

        <label htmlFor="judul">Judul</label>
        <input type="text" id="judul" name="judul" value={form.judul} onChange={ubah} />

        <label htmlFor="kategori">Kategori</label>
        <select id="kategori" name="kategori" value={form.kategori} onChange={ubah} >
            <option>Kardio</option>
            <option>Permainan</option>
            <option>Kekuatan</option>
            <option>Kelenturan</option>
        </select>

        <label htmlFor="tanggal">Tanggal</label>
        <input type="date" id="tanggal" name="tanggal" value={form.tanggal} onChange={ubah} />

        <label htmlFor="durasi">Durasi (menit)</label>
        <input type="number" id="durasi" name="durasi" value={form.durasi} onChange={ubah} />

        <label htmlFor="kalori">Kalori Terbakar</label>
        <input type="number" id="kalori" name="kalori" value={hitungkalori} readOnly />

        <button type="submit">Simpan</button>
    </form>
  )
}