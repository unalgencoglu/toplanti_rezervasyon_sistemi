import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import HataKutusu from '../components/HataKutusu'

export default function GirisSayfasi() {
  const { kullanici, giris } = useAuth()
  const navigate = useNavigate()
  const konum = useLocation()
  const hedef = konum.state?.geldigiYer || '/odalar'

  const [form, setForm] = useState({ email: '', sifre: '' })
  const [hata, setHata] = useState(null)
  const [gonderiliyor, setGonderiliyor] = useState(false)

  if (kullanici) return <Navigate to={hedef} replace />

  function degistir(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function gonder(e) {
    e.preventDefault()
    setHata(null)
    setGonderiliyor(true)
    try {
      await giris(form.email, form.sifre)
      navigate(hedef, { replace: true })
    } catch (err) {
      setHata(err)
    } finally {
      setGonderiliyor(false)
    }
  }

  return (
    <section className="kart dar">
      <h1>Giriş yap</h1>

      <form onSubmit={gonder} noValidate>
        <HataKutusu hata={hata} />

        <label htmlFor="email">E-posta</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={degistir}
          required
        />

        <label htmlFor="sifre">Şifre</label>
        <input
          id="sifre"
          name="sifre"
          type="password"
          autoComplete="current-password"
          value={form.sifre}
          onChange={degistir}
          required
        />

        <button type="submit" disabled={gonderiliyor}>
          {gonderiliyor ? 'Giriş yapılıyor…' : 'Giriş yap'}
        </button>
      </form>

      <p>Hesabın yok mu? <Link to="/kayit">Kayıt ol</Link></p>
    </section>
  )
}