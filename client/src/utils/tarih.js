const gunSaat = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit', month: 'long', year: 'numeric', weekday: 'short',
  hour: '2-digit', minute: '2-digit',
})
const saat = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' })

// "18 Aralık 2026 Cum 10:00 – 11:00"
export function aralikYaz(baslangic, bitis) {
  const b = new Date(baslangic)
  const s = new Date(bitis)
  const ayniGun = b.toDateString() === s.toDateString()
  return `${gunSaat.format(b)} – ${ayniGun ? saat.format(s) : gunSaat.format(s)}`
}

// Date → <input type="datetime-local"> değeri (yerel saat, "2026-12-18T10:00")
export function inputDegeri(tarih) {
  const d = new Date(tarih)
  const yerel = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return yerel.toISOString().slice(0, 16)
}