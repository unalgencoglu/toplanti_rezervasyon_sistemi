export default function Sayfalama({ sayfa, toplamSayfa, degistir }) {
  if (!toplamSayfa || toplamSayfa <= 1) return null

  return (
    <nav className="sayfalama" aria-label="Sayfalama">
      <button type="button" onClick={() => degistir(sayfa - 1)} disabled={sayfa <= 1}>
        ‹ Önceki
      </button>
      <span aria-current="page">Sayfa {sayfa} / {toplamSayfa}</span>
      <button type="button" onClick={() => degistir(sayfa + 1)} disabled={sayfa >= toplamSayfa}>
        Sonraki ›
      </button>
    </nav>
  )
}