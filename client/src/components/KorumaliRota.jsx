import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

// rol verilirse yalnızca o roldeki kullanıcı girebilir
export default function KorumaliRota({ rol }) {
  const { kullanici, yukleniyor } = useAuth()
  const konum = useLocation()

  if (yukleniyor) {
    return <p className="durum" role="status">Yükleniyor…</p>
  }

  if (!kullanici) {
    return <Navigate to="/giris" replace state={{ geldigiYer: konum.pathname }} />
  }

  if (rol && kullanici.rol !== rol) {
    return (
      <section className="durum">
        <h1>Erişim engellendi</h1>
        <p>Bu sayfayı görüntüleme yetkiniz yok.</p>
      </section>
    )
  }

  return <Outlet />
}