import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api/istemci'
import { useAuth } from '../context/useAuth'
import HataKutusu from '../components/HataKutusu'
import Sayfalama from '../components/Sayfalama'

const LIMIT = 8

export default function OdaListesi() {
  const { yoneticiMi } = useAuth()
  // Filtreler URL'de tutulur: sayfa yenilenince veya geri gelince kaybolmaz
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const kat = params.get('kat') || ''
  const minKapasite = params.get('minKapasite') || ''
  const sayfa = Number(params.get('sayfa')) || 1

  const [form, setForm] = useState({ q, kat, minKapasite })
  const [sonuc, setSonuc] = useState(null)
  const [hata, setHata] = useState(null)

  useEffect(() => {
    let iptal = false
    api.get('/odalar', { q, kat, minKapasite, sayfa, limit: LIMIT })
      .then((veri) => { if (!iptal) { setSonuc(veri); setHata(null) } })
      .catch((err) => { if (!iptal) setHata(err) })
    return () => { iptal = true }
  }, [q, kat, minKapasite, sayfa])

  function paramGuncelle(yeni) {
    const birlesik = { q, kat, minKapasite, sayfa, ...yeni }
    setParams(Object.fromEntries(
      Object.entries(birlesik).filter(([k, v]) => v !== '' && !(k === 'sayfa' && Number(v) === 1))
    ))
  }

  function ara(e) {
    e.preventDefault()
    paramGuncelle({ ...form, sayfa: 1 })
  }

  function temizle() {
    setForm({ q: '', kat: '', minKapasite: '' })
    setParams({})
  }

  return (
    <section>
      <div className="baslik-satiri">
        <h1>Odalar</h1>
        {yoneticiMi && <Link className="buton" to="/odalar/yeni">+ Oda ekle</Link>}
      </div>

      <form className="filtre" onSubmit={ara} role="search">
        <div>
          <label htmlFor="q">Oda adı</label>
          <input id="q" type="search" placeholder="ör. T100" value={form.q}
            onChange={(e) => setForm({ ...form, q: e.target.value })} />
        </div>
        <div>
          <label htmlFor="kat">Kat</label>
          <input id="kat" type="number" value={form.kat}
            onChange={(e) => setForm({ ...form, kat: e.target.value })} />
        </div>
        <div>
          <label htmlFor="minKapasite">En az kapasite</label>
          <input id="minKapasite" type="number" min="1" value={form.minKapasite}
            onChange={(e) => setForm({ ...form, minKapasite: e.target.value })} />
        </div>
        <div className="filtre-butonlar">
          <button type="submit">Ara</button>
          <button type="button" className="ikincil" onClick={temizle}>Temizle</button>
        </div>
      </form>

      <HataKutusu hata={hata} />

      {!sonuc && !hata && <p role="status">Yükleniyor…</p>}

      {sonuc && sonuc.veriler.length === 0 && (
        <p className="bos">Aramanıza uygun oda bulunamadı.</p>
      )}

      {sonuc && sonuc.veriler.length > 0 && (
        <>
          <p className="sonuc-sayisi">{sonuc.toplam} oda bulundu</p>
          <ul className="kart-listesi">
            {sonuc.veriler.map((oda) => (
              <li key={oda.id}>
                <article className="kart">
                  <h2><Link to={`/odalar/${oda.id}`}>{oda.ad}</Link></h2>
                  <dl className="ozellikler">
                    <div><dt>Kapasite</dt><dd>{oda.kapasite} kişi</dd></div>
                    <div><dt>Kat</dt><dd>{oda.kat}</dd></div>
                  </dl>
                  <Link to={`/odalar/${oda.id}`}>Detay ve toplantılar →</Link>
                </article>
              </li>
            ))}
          </ul>
          <Sayfalama
            sayfa={sonuc.sayfa}
            toplamSayfa={sonuc.toplamSayfa}
            degistir={(s) => paramGuncelle({ sayfa: s })}
          />
        </>
      )}
    </section>
  )
}