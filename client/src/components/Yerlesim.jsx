import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export default function Yerlesim() {
  const { kullanici, yoneticiMi, cikis } = useAuth()
  const navigate = useNavigate()

  function cikisYap() {
    cikis()
    navigate('/giris')
  }

  return (
    <div className="sayfa">
      <header className="ust-bar">
        <NavLink to="/" className="logo">Oda Rezervasyon</NavLink>

        {kullanici && (
          <nav aria-label="Ana menü">
            <ul className="menu">
              <li><NavLink to="/odalar">Odalar</NavLink></li>
              <li><NavLink to="/toplantilar" end>Toplantılarım</NavLink></li>
              <li><NavLink to="/toplantilar/yeni">Yeni toplantı</NavLink></li>
              {yoneticiMi && <li><NavLink to="/odalar/yeni">Oda ekle</NavLink></li>}
            </ul>
          </nav>
        )}

        {kullanici && (
          <div className="kullanici-alani">
            <span>
              {kullanici.ad} {kullanici.soyad}
              {yoneticiMi && <small className="rozet">Yönetici</small>}
            </span>
            <button type="button" onClick={cikisYap}>Çıkış</button>
          </div>
        )}
      </header>

      <main className="icerik">
        <Outlet />
      </main>

      <footer className="alt-bar">
        <small>Toplantı Odası Rezervasyon Sistemi</small>
      </footer>
    </div>
  )
}