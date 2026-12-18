import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import { api, tokenAl, tokenKaydet, tokenSil } from '../api/istemci'

export function AuthProvider({ children }) {
  const [kullanici, setKullanici] = useState(null)
  // Sayfa yenilendiğinde token varsa önce kullanıcıyı sunucudan doğrula
  const [yukleniyor, setYukleniyor] = useState(() => Boolean(tokenAl()))

  const cikis = useCallback(() => {
    tokenSil()
    setKullanici(null)
  }, [])

  useEffect(() => {
    if (!tokenAl()) return

    api.get('/auth/ben')
      .then(setKullanici)
      .catch(() => tokenSil())
      .finally(() => setYukleniyor(false))
  }, [])

  useEffect(() => {
    window.addEventListener('oturum-dustu', cikis)
    return () => window.removeEventListener('oturum-dustu', cikis)
  }, [cikis])

  const giris = useCallback(async (email, sifre) => {
    const { token, kullanici } = await api.post('/auth/giris', { email, sifre })
    tokenKaydet(token)
    setKullanici(kullanici)
    return kullanici
  }, [])

  const kayit = useCallback(async (bilgiler) => {
    const { token, kullanici } = await api.post('/auth/kayit', bilgiler)
    tokenKaydet(token)
    setKullanici(kullanici)
    return kullanici
  }, [])

  const deger = useMemo(() => ({
    kullanici,
    yukleniyor,
    yoneticiMi: kullanici?.rol === 'yonetici',
    giris,
    kayit,
    cikis,
  }), [kullanici, yukleniyor, giris, kayit, cikis])

  return <AuthContext.Provider value={deger}>{children}</AuthContext.Provider>
}