import { request } from './api'

// Memanggil endpoint AI backend (bukan Groq langsung — API key hanya ada di server).
// Token JWT otomatis dilampirkan oleh request().
export async function ekstrakBukuDariTeks(teks) {
  // Mengembalikan { draf, catatan }. Draf hanya untuk mengisi form (human-in-the-loop).
  return request('/ai/ekstrak-buku', {
    method: 'POST',
    body: JSON.stringify({ teks }),
  })
}
