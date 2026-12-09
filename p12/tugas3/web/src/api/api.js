const BASE = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:8000'

async function panggil(path, opsi = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opsi,
  })
  if (!res.ok) {
    let pesan = `Permintaan gagal (status ${res.status})`
    try {
      const { detail } = await res.json()
      if (typeof detail === 'string') pesan = detail
      else if (Array.isArray(detail)) pesan = detail.map((d) => d.msg).join('; ')
    } catch {
      // badan respons bukan JSON, pakai pesan bawaan
    }
    throw new Error(pesan)
  }
  return res.status === 204 ? null : res.json()
}

export const ambilItem = () => panggil('/item')
export const ambilKategori = () => panggil('/kategori')
export const kirimItem = (data) => panggil('/item', { method: 'POST', body: JSON.stringify(data) })
export const ubahItem = (id, data) =>
  panggil(`/item/${id}`, { method: 'PUT', body: JSON.stringify(data) })
export const hapusItem = (id) => panggil(`/item/${id}`, { method: 'DELETE' })
