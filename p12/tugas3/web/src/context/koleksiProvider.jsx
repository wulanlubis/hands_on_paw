import { useCallback, useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'
import { ambilItem, ambilKategori, hapusItem, kirimItem, ubahItem } from '../api/api.js'

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [kategori, setKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muat() {
      try {
        const [daftarItem, daftarKategori] = await Promise.all([ambilItem(), ambilKategori()])
        setItems(daftarItem)
        setKategori(daftarKategori)
      } catch (err) {
        setError(err.message === 'Failed to fetch' ? 'API tidak dapat dihubungi. Pastikan server FastAPI menyala.' : err.message)
      } finally {
        setLoading(false)
      }
    }
    muat()
  }, [])

  // Semua fungsi di bawah melempar error bila API menolak; pemanggil yang menampilkannya.
  const tambah = useCallback(async (data) => {
    const baru = await kirimItem(data)
    setItems((lama) => [...lama, baru])
    return baru
  }, [])

  const ubah = useCallback(async (id, data) => {
    const baru = await ubahItem(id, data)
    setItems((lama) => lama.map((i) => (i.id === baru.id ? baru : i)))
    return baru
  }, [])

  const hapus = useCallback(async (id) => {
    await hapusItem(id)
    setItems((lama) => lama.filter((i) => i.id !== id))
  }, [])

  return (
    <KoleksiContext.Provider value={{ items, kategori, loading, error, tambah, ubah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}
