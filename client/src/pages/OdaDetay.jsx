import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/istemci'
import { useAuth } from '../context/useAuth'
import HataKutusu from '../components/HataKutusu'
import { aralikYaz } from '../utils/tarih'

export default function OdaDetay() {
  const { id } = useParams()
  const { yoneticiMi } = useAuth()
  const navigate = useNavigate()

  const [oda, setOda] = useState(null)
  const [toplantilar, setToplantilar] = useState([])
  const [hata, setHata] = useState(null)
  const [siliniyor, setSiliniyor] = useState(false)

  useEffect(() => {
    let iptal = false
    Promise.all([
      api.get(`/odalar/${id}`),
      api.get('/toplantilar', { oda_id: id, limit: 20 }),
    ])
      .then(([odaVeri, toplantiVeri]) => {
        if (iptal) return
        setOda(odaVeri)
        setToplantilar(toplantiVeri.veriler)
      })
      .catch((err) => { if (!iptal) setHata(err) })
    return () => { iptal = true }
  }, [id])

  async function sil() {
    if (!window.confirm(`${oda.ad} odası silinsin mi?`)) return
    setSiliniyor(true)
    try {
      await api.delete(`/odalar/${id}`)
      navigate('/odalar', { replace: true })
    } catch (err) {
      setHata(err)
      setSiliniyor(false)
    }
  }

  if (hata && !oda) {
    return (
      <section>
        <HataKutusu hata={hata} />
        <Link to="/odalar">← Odalara dön</Link>
      </section>
    )
  }

  if (!oda) return <p role="status">Yükleniyor…</p>

  return (
    <article>
      <Link to="/odalar">← Odalar</Link>

      <div className="baslik-satiri">
        <h1>{oda.ad}</h1>
        <div className="eylemler">
          <Link className="buton" to={`/toplantilar/yeni?oda_id=${oda.id}`}>Bu odada toplantı oluştur</Link>
          {yoneticiMi && (
            <>
              <Link className="buton ikincil" to={`/odalar/${oda.id}/duzenle`}>Düzenle</Link>
              <button type="button" className="tehlike" onClick={sil} disabled={siliniyor}>
                {siliniyor ? 'Siliniyor…' : 'Sil'}
              </button>
            </>
          )}
        </div>
      </div>

      <HataKutusu hata={hata} />

      <dl className="ozellikler kart">
        <div><dt>Kapasite</dt><dd>{oda.kapasite} kişi</dd></div>
        <div><dt>Kat</dt><dd>{oda.kat}</dd></div>
      </dl>

      <section>
        <h2>Yaklaşan toplantılar</h2>
        {toplantilar.length === 0 ? (
          <p className="bos">Bu odada planlanmış toplantı yok.</p>
        ) : (
          <ul className="liste">
            {toplantilar.map((t) => (
              <li key={t.id}>
                <Link to={`/toplantilar/${t.id}`}>{t.baslik}</Link>
                <span className="ikincil-metin">
                  <time dateTime={t.baslangic}>{aralikYaz(t.baslangic, t.bitis)}</time>
                  {' · '}{t.duzenleyen.ad} {t.duzenleyen.soyad}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}