import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthProvider'
import Yerlesim from './components/Yerlesim'
import KorumaliRota from './components/KorumaliRota'
import GirisSayfasi from './pages/GirisSayfasi'
import KayitSayfasi from './pages/KayitSayfasi'
import OdaListesi from './pages/OdaListesi'
import OdaDetay from './pages/OdaDetay'
import OdaForm from './pages/OdaForm'
import ToplantiListesi from './pages/ToplantiListesi'
import ToplantiDetay from './pages/ToplantiDetay'
import ToplantiForm from './pages/ToplantiForm'
import BulunamadiSayfasi from './pages/BulunamadiSayfasi'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Yerlesim />}>
            <Route path="/giris" element={<GirisSayfasi />} />
            <Route path="/kayit" element={<KayitSayfasi />} />

            {/* Giriş yapmış herkes */}
            <Route element={<KorumaliRota />}>
              <Route path="/" element={<Navigate to="/odalar" replace />} />
              <Route path="/odalar" element={<OdaListesi />} />
              <Route path="/odalar/:id" element={<OdaDetay />} />
              <Route path="/toplantilar" element={<ToplantiListesi />} />
              <Route path="/toplantilar/yeni" element={<ToplantiForm />} />
              <Route path="/toplantilar/:id" element={<ToplantiDetay />} />
              <Route path="/toplantilar/:id/duzenle" element={<ToplantiForm />} />
            </Route>

            {/* Yalnızca yönetici */}
            <Route element={<KorumaliRota rol="yonetici" />}>
              <Route path="/odalar/yeni" element={<OdaForm />} />
              <Route path="/odalar/:id/duzenle" element={<OdaForm />} />
            </Route>

            <Route path="*" element={<BulunamadiSayfasi />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}