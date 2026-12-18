const TOKEN_ANAHTARI = 'token'

export const tokenAl = () => localStorage.getItem(TOKEN_ANAHTARI)
export const tokenKaydet = (token) => localStorage.setItem(TOKEN_ANAHTARI, token)
export const tokenSil = () => localStorage.removeItem(TOKEN_ANAHTARI)

export class ApiHatasi extends Error {
  constructor(durum, mesaj, hatalar = []) {
    super(mesaj)
    this.durum = durum
    this.hatalar = hatalar
  }
}

// Tüm API çağrıları buradan geçer: token ekler, JSON çevirir, hataları ApiHatasi'na dönüştürür
export async function apiIstek(yol, { method = 'GET', govde, sorgu } = {}) {
  let url = `/api${yol}`
  if (sorgu) {
    const temiz = Object.fromEntries(
      Object.entries(sorgu).filter(([, v]) => v !== undefined && v !== null && v !== '')
    )
    const qs = new URLSearchParams(temiz).toString()
    if (qs) url += `?${qs}`
  }

  const basliklar = {}
  const token = tokenAl()
  if (token) basliklar.Authorization = `Bearer ${token}`
  if (govde !== undefined) basliklar['Content-Type'] = 'application/json'

  let yanit
  try {
    yanit = await fetch(url, {
      method,
      headers: basliklar,
      body: govde !== undefined ? JSON.stringify(govde) : undefined,
    })
  } catch {
    throw new ApiHatasi(0, 'Sunucuya ulaşılamıyor')
  }

  if (yanit.status === 204) return null

  const veri = await yanit.json().catch(() => null)

  if (!yanit.ok) {
    if (yanit.status === 401 && token) {
      // Oturum süresi dolmuş: AuthProvider dinleyip çıkış yapar
      window.dispatchEvent(new Event('oturum-dustu'))
    }
    throw new ApiHatasi(yanit.status, veri?.mesaj || 'Bir hata oluştu', veri?.hatalar)
  }

  return veri
}

export const api = {
  get: (yol, sorgu) => apiIstek(yol, { sorgu }),
  post: (yol, govde) => apiIstek(yol, { method: 'POST', govde }),
  put: (yol, govde) => apiIstek(yol, { method: 'PUT', govde }),
  patch: (yol, govde) => apiIstek(yol, { method: 'PATCH', govde }),
  delete: (yol) => apiIstek(yol, { method: 'DELETE' }),
}