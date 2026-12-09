import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = { judul: '', kategori: '', tanggal: '', durasi: '' }

export default function Tambah() {
    const navigate = useNavigate()
    const { tambah, kategori: daftarKategori } = useKoleksi()
    const [form, setForm] = useState(AWAL)
    const [ galat, setGalat ] = useState('')
    const [menyimpan, setMenyimpan] = useState(false)

    const kategoriDipilih = form.kategori || daftarKategori[0]?.nama || ''

    const durasi = parseFloat(form.durasi) || 0
    const kaloriPerMenit = daftarKategori.find((k) => k.nama === kategoriDipilih)?.kalori_per_menit ?? 0
    const hitungkalori = Math.round(durasi * kaloriPerMenit)

    const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const simpan = async (e) => {
        e.preventDefault()
        if (!form.judul.trim() || form.judul.trim().length < 3) {
            setGalat('Judul harus diisi dan minimal 3 karakter.')
            return
        }
        if (!form.tanggal) {
            setGalat('Tanggal harus diisi.')
            return
        }
        if (durasi <= 0) {
            setGalat('Durasi harus lebih dari 0 menit.')
            return
        }
        setGalat('')

        setMenyimpan(true)
        try {
            // kalori dihitung ulang oleh API, nilai di form hanya pratinjau
            await tambah({
                judul: form.judul.trim(),
                kategori: kategoriDipilih,
                tanggal: form.tanggal,
                durasi: Math.round(durasi),
            })
            navigate('/koleksi')
        } catch (err) {
            setGalat(err.message)
        } finally {
            setMenyimpan(false)
        }
    }

    return (
      <form className="formulir" id="form-tambah" onSubmit={simpan} noValidate>
        <h1>Tambah Latihan</h1>

        {galat && <p role="alert">{galat}</p>}

        <label htmlFor="judul">Judul</label>
        <input type="text" id="judul" name="judul" value={form.judul} onChange={ubah} />

        <label htmlFor="kategori">Kategori</label>
        <select id="kategori" name="kategori" value={kategoriDipilih} onChange={ubah} >
            {daftarKategori.map((k) => (
                <option key={k.id}>{k.nama}</option>
            ))}
        </select>

        <label htmlFor="tanggal">Tanggal</label>
        <input type="date" id="tanggal" name="tanggal" value={form.tanggal} onChange={ubah} />

        <label htmlFor="durasi">Durasi (menit)</label>
        <input type="number" id="durasi" name="durasi" value={form.durasi} onChange={ubah} />

        <label htmlFor="kalori">Kalori Terbakar</label>
        <input type="number" id="kalori" name="kalori" value={hitungkalori} readOnly />

        <button type="submit" disabled={menyimpan}>{menyimpan ? 'Menyimpan...' : 'Simpan'}</button>
    </form>
  )
}