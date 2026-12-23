import { useState } from 'react'
import { login, registrasi } from '../services/authService'

const kosong = { email: '', nama: '', password: '' }

// Panel login/daftar. Saat berhasil, memanggil onMasuk(user) dengan data user.
function AuthPanel({ onMasuk }) {
  const [mode, setMode] = useState('login') // 'login' | 'daftar'
  const [form, setForm] = useState(kosong)
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)
  const modeLogin = mode === 'login'

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((s) => ({ ...s, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setGalat('')
    setProses(true)
    try {
      const user = modeLogin
        ? await login({ email: form.email, password: form.password })
        : await registrasi(form)
      onMasuk(user)
    } catch (err) {
      setGalat(err.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <h2 className="form__judul">{modeLogin ? 'Masuk' : 'Daftar akun'}</h2>
      <p className="form__lead">
        {modeLogin
          ? 'Masuk untuk menambah, mengubah, atau menghapus buku.'
          : 'Buat akun untuk mengelola katalog.'}
      </p>

      {!modeLogin && (
        <label className="field">
          <span>Nama</span>
          <input name="nama" value={form.nama} onChange={handleChange} placeholder="cth. Abu" autoComplete="name" />
        </label>
      )}

      <label className="field">
        <span>Email</span>
        <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="nama@contoh.com" autoComplete="email" />
      </label>

      <label className="field">
        <span>Password</span>
        <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="minimal 6 karakter" autoComplete={modeLogin ? 'current-password' : 'new-password'} />
      </label>

      {galat && <p className="form__galat" role="alert">{galat}</p>}

      <button type="submit" className="tombol" disabled={proses}>
        {proses ? 'Memproses…' : modeLogin ? 'Masuk' : 'Daftar'}
      </button>

      <p className="form__alih">
        {modeLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
        <button
          type="button"
          className="tautan"
          onClick={() => {
            setMode(modeLogin ? 'daftar' : 'login')
            setGalat('')
          }}
        >
          {modeLogin ? 'Daftar' : 'Masuk'}
        </button>
      </p>
    </form>
  )
}

export default AuthPanel
