import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import HataKutusu from '../components/HataKutusu'

const BOS_FORM = { ad: '', soyad: '', email: '', sifre: '', sifreTekrar: '' }

export default function KayitSayfasi() {
  const { kullanici, kayit } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState(BOS_FORM)
  const [hata, setHata] = useState(null)
  const [gonderiliyor, setGonderiliyor] = useState(false)

  if (kullanici) return <Navigate to="/odalar" replace />

  function degistir(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Sunucu da kontrol ediyor; burada kullanıcıya hızlı geri bildirim veriyoruz
  function istemciKontrolu() {
    const hatalar = []
    if (!form.ad.trim()) hatalar.push({ alan: 'ad', mesaj: 'Ad zorunlu' })
    if (!form.soyad.trim()) hatalar.push({ alan: 'soyad', mesaj: 'Soyad zorunlu' })
    if (!/^\S+@\S+\.\S+$/.test(form.email)) hatalar.push({ alan: 'email', mesaj: 'Geçerli bir e-posta girin' })
    if (form.sifre.length < 8) hatalar.push({ alan: 'sifre', mesaj: 'Şifre en az 8 karakter olmalı' })
    if (form.sifre !== form.sifreTekrar) hatalar.push({ alan: 'sifreTekrar', mesaj: 'Şifreler eşleşmiyor' })
    return hatalar
  }

  async function gonder(e) {
    e.preventDefault()
    setHata(null)

    const hatalar = istemciKontrolu()
    if (hatalar.length > 0) {
      setHata({ message: 'Lütfen formu kontrol edin', hatalar })
      return
    }

    setGonderiliyor(true)
    try {
      const { ad, soyad, email, sifre } = form
      await kayit({ ad, soyad, email, sifre })
      navigate('/odalar', { replace: true })
    } catch (err) {
      setHata(err)
    } finally {
      setGonderiliyor(false)
    }
  }

  return (
    <section className="kart dar">
      <h1>Kayıt ol</h1>

      <form onSubmit={gonder} noValidate>
        <HataKutusu hata={hata} />

        <div className="satir">
          <div>
            <label htmlFor="ad">Ad</label>
            <input id="ad" name="ad" autoComplete="given-name" maxLength={50}
              value={form.ad} onChange={degistir} required />
          </div>
          <div>
            <label htmlFor="soyad">Soyad</label>
            <input id="soyad" name="soyad" autoComplete="family-name" maxLength={50}
              value={form.soyad} onChange={degistir} required />
          </div>
        </div>

        <label htmlFor="email">E-posta</label>
        <input id="email" name="email" type="email" autoComplete="email"
          value={form.email} onChange={degistir} required />

        <label htmlFor="sifre">Şifre</label>
        <input id="sifre" name="sifre" type="password" autoComplete="new-password"
          minLength={8} maxLength={72} value={form.sifre} onChange={degistir} required />

        <label htmlFor="sifreTekrar">Şifre (tekrar)</label>
        <input id="sifreTekrar" name="sifreTekrar" type="password" autoComplete="new-password"
          value={form.sifreTekrar} onChange={degistir} required />

        <button type="submit" disabled={gonderiliyor}>
          {gonderiliyor ? 'Kaydediliyor…' : 'Kayıt ol'}
        </button>
      </form>

      <p>Zaten hesabın var mı? <Link to="/giris">Giriş yap</Link></p>
    </section>
  )
}