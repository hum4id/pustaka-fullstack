import { useEffect, useState } from 'react'
import Header from './components/Header'
import StatistikRingkas from './components/StatistikRingkas'
import FormBuku from './components/FormBuku'
import AuthPanel from './components/AuthPanel'
import PencarianBuku from './components/PencarianBuku'
import DaftarBuku from './components/DaftarBuku'
import Footer from './components/Footer'
import { KATEGORI } from './data/bukuAwal'
import { ambilSemuaBuku, simpanBuku, ubahBuku, hapusBukuById } from './services/bukuService'
import { ambilProfil, logout } from './services/authService'
import './App.css'

function App() {
  const [daftarBuku, setDaftarBuku] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [galat, setGalat] = useState('')
  const [kataKunci, setKataKunci] = useState('')
  const [kategoriAktif, setKategoriAktif] = useState('Semua')
  const [bukuDiedit, setBukuDiedit] = useState(null)
  const [user, setUser] = useState(null) // null = belum login
  const masuk = Boolean(user)

  // Ambil katalog (publik) saat aplikasi dibuka.
  useEffect(() => {
    ambilSemuaBuku()
      .then(setDaftarBuku)
      .catch((error) => setGalat(error.message))
      .finally(() => setMemuat(false))
  }, [])

  // Pulihkan sesi login dari token tersimpan (bila ada).
  useEffect(() => {
    ambilProfil()
      .then((profil) => profil && setUser(profil))
      .catch(() => setUser(null))
  }, [])

  // Bila sebuah aksi gagal karena 401, anggap sesi berakhir.
  const tanganiGalat = (error) => {
    if (error.status === 401) {
      setUser(null)
      setBukuDiedit(null)
    }
    setGalat(error.message)
  }

  const keluar = () => {
    logout()
    setUser(null)
    setBukuDiedit(null)
  }

  const tambahBuku = async (bukuBaru) => {
    try {
      const tersimpan = await simpanBuku(bukuBaru)
      setDaftarBuku((sebelumnya) => [tersimpan, ...sebelumnya])
    } catch (error) {
      tanganiGalat(error)
    }
  }

  const ubahBukuTersimpan = async (id, perubahan) => {
    try {
      const terbaru = await ubahBuku(id, perubahan)
      setDaftarBuku((sebelumnya) =>
        sebelumnya.map((buku) => (buku.id === id ? { ...buku, ...terbaru } : buku)),
      )
      setBukuDiedit(null)
    } catch (error) {
      tanganiGalat(error)
    }
  }

  const hapusBuku = async (id) => {
    try {
      await hapusBukuById(id)
      setDaftarBuku((sebelumnya) => sebelumnya.filter((buku) => buku.id !== id))
    } catch (error) {
      tanganiGalat(error)
    }
  }

  // Data turunan: daftar yang ditampilkan setelah pencarian dan filter kategori
  const kunci = kataKunci.trim().toLowerCase()
  const bukuTampil = daftarBuku.filter((buku) => {
    const cocokKategori = kategoriAktif === 'Semua' || buku.kategori === kategoriAktif
    const cocokKunci = !kunci || `${buku.judul} ${buku.penulis}`.toLowerCase().includes(kunci)
    return cocokKategori && cocokKunci
  })

  return (
    <>
      <Header namaAplikasi="Pustaka" institusi="Perpustakaan Abu" user={user} onKeluar={keluar} />

      <main className="container main">
        <StatistikRingkas daftarBuku={daftarBuku} />

        {galat && <p className="galat-global" role="alert">{galat}</p>}

        <div className="layout">
          <aside className="layout__samping">
            {masuk ? (
              <FormBuku
                daftarKategori={KATEGORI}
                onTambah={tambahBuku}
                bukuDiedit={bukuDiedit}
                onUbah={ubahBukuTersimpan}
                onBatalEdit={() => setBukuDiedit(null)}
              />
            ) : (
              <AuthPanel onMasuk={setUser} />
            )}
          </aside>

          <div className="layout__utama">
            <PencarianBuku
              kataKunci={kataKunci}
              onKataKunciChange={setKataKunci}
              daftarKategori={KATEGORI}
              kategoriAktif={kategoriAktif}
              onKategoriChange={setKategoriAktif}
            />
            {memuat ? (
              <p className="memuat">Memuat katalog…</p>
            ) : (
              <DaftarBuku
                daftarBuku={bukuTampil}
                totalData={daftarBuku.length}
                bisaUbah={masuk}
                onHapus={hapusBuku}
                onEdit={setBukuDiedit}
              />
            )}
          </div>
        </div>
      </main>

      <Footer namaAplikasi="Pustaka" tahun={new Date().getFullYear()} />
    </>
  )
}

export default App
