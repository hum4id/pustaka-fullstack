import { request, simpanToken, hapusToken, ambilToken } from './api'

// Lapisan auth: registrasi, login, logout, dan pemulihan sesi.
// Token JWT disimpan di localStorage dan otomatis dilampirkan oleh request().

export async function registrasi({ email, nama, password }) {
  const hasil = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, nama, password }),
  })
  simpanToken(hasil.access_token)
  return hasil.user
}

export async function login({ email, password }) {
  const hasil = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  simpanToken(hasil.access_token)
  return hasil.user
}

export function logout() {
  hapusToken()
}

export const adaToken = () => Boolean(ambilToken())

// Pulihkan sesi saat halaman dimuat ulang: ambil profil dari token tersimpan.
export async function ambilProfil() {
  if (!adaToken()) return null
  return request('/auth/profile') // 401 → request() membuang token & melempar error
}
