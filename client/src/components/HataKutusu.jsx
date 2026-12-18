// API'den gelen genel mesajı ve alan hatalarını gösterir
export default function HataKutusu({ hata }) {
  if (!hata) return null

  return (
    <div className="hata-kutusu" role="alert">
      <p>{hata.message}</p>
      {hata.hatalar?.length > 0 && (
        <ul>
          {hata.hatalar.map((h, i) => (
            <li key={`${h.alan}-${i}`}>{h.mesaj}</li>
          ))}
        </ul>
      )}
    </div>
  )
}