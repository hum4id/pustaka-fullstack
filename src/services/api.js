// Konfigurasi dasar untuk komunikasi dengan backend.
// Isi VITE_API_URL di file .env, contoh: VITE_API_URL=http://localhost:3001/api
export const API_URL = import.meta.env.VITE_API_URL || ''
export const pakaiBackend = Boolean(API_URL)

// Kunci penyimpanan token JWT di localStorage.
export const TOKEN_KEY = 'pustaka_token'
export const ambilToken = () => localStorage.getItem(TOKEN_KEY)
export const simpanToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const hapusToken = () => localStorage.removeItem(TOKEN_KEY)

export async function request(path, options = {}) {
  const token = ambilToken()
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      // Lampirkan JWT ke header Authorization untuk endpoint privat.
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })
  if (!response.ok) {
    // Token kedaluwarsa/ditolak → bersihkan agar UI kembali ke keadaan belum login.
    if (response.status === 401) hapusToken()
    // Ambil pesan error dari body backend (mis. NotFound/Conflict/Validation) bila ada.
    let pesan = `Permintaan ${options.method || 'GET'} ${path} gagal (${response.status})`
    try {
      const body = await response.json()
      if (body?.message) pesan = Array.isArray(body.message) ? body.message.join(', ') : body.message
    } catch {
      // body kosong / bukan JSON — pakai pesan default
    }
    const error = new Error(pesan)
    error.status = response.status
    throw error
  }
  return response.status === 204 ? null : response.json()
}
