import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/istemci'
import HataKutusu from '../components/HataKutusu'

// /odalar/yeni → ekleme, /odalar/:id/duzenle → düzenleme
export default function OdaForm() {
  const { id } = useParams()
  const duzenleme = Boolean(id)
  const navigate = useNavigate()

  const [form, setForm] = useState({ ad: '', kapasite: '', kat: '' })
  const [yukleniyor, setYukleniyor] = useState(duzenleme)
  const [hata, setHata] = useState(null)
  const [gonderiliyor, setGonderiliyor] = useState(false)

  useEffect(() => {
    if (!duzenleme) return
    api.get(`/odalar/${id}`)
      .then((oda) => setForm({ ad: oda.ad, kapasite: String(oda.kapasite), kat: String(oda.kat) }))
      .catch(setHata)
      .finally(() => setYukleniyor(false))
  }, [id, duzenleme])

  function degistir(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function gonder(e) {
    e.preventDefault()
    setHata(null)

    const govde = {
      ad: form.ad.trim(),
      kapasite: Number(form.kapasite),
      kat: Number(form.kat),
    }

    const hatalar = []
    if (!govde.ad) hatalar.push({ alan: 'ad', mesaj: 'Ad zorunlu' })
    if (!Number.isInteger(govde.kapasite) || govde.kapasite < 1) hatalar.push({ alan: 'kapasite', mesaj: 'Kapasite pozitif tam sayı olmalı' })
    if (form.kat === '' || !Number.isInteger(govde.kat)) hatalar.push({ alan: 'kat', mesaj: 'Kat tam sayı olmalı' })
    if (hatalar.length > 0) {
      setHata({ message: 'Lütfen formu kontrol edin', hatalar })
      return
    }

    setGonderiliyor(true)
    try {
      const oda = duzenleme
        ? await api.put(`/odalar/${id}`, govde)
        : await api.post('/odalar', govde)
      navigate(`/odalar/${oda.id}`, { replace: true })
    } catch (err) {
      setHata(err)
      setGonderiliyor(false)
    }
  }

  if (yukleniyor) return <p role="status">Yükleniyor…</p>

  return (
    <section className="kart dar">
      <h1>{duzenleme ? 'Odayı düzenle' : 'Yeni oda'}</h1>

      <form onSubmit={gonder} noValidate>
        <HataKutusu hata={hata} />

        <label htmlFor="ad">Oda adı</label>
        <input id="ad" name="ad" maxLength={50} value={form.ad} onChange={degistir} required />

        <div className="satir">
          <div>
            <label htmlFor="kapasite">Kapasite</label>
            <input id="kapasite" name="kapasite" type="number" min="1" max="500"
              value={form.kapasite} onChange={degistir} required />
          </div>
          <div>
            <label htmlFor="kat">Kat</label>
            <input id="kat" name="kat" type="number" min="-5" max="100"
              value={form.kat} onChange={degistir} required />
          </div>
        </div>

        <div className="eylemler">
          <button type="submit" disabled={gonderiliyor}>
            {gonderiliyor ? 'Kaydediliyor…' : 'Kaydet'}
          </button>
          <Link className="buton ikincil" to={duzenleme ? `/odalar/${id}` : '/odalar'}>Vazgeç</Link>
        </div>
      </form>
    </section>
  )
}