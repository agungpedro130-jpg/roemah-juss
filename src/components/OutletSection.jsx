import { useEffect, useState } from 'react'

// PERIKSA: koordinat dan jam buka masih perkiraan. Salin yang asli dari Google Maps.
export const OUTLET = { lat: -5.3820, lng: 105.2580, open: 9, close: 21 }
const QUERY = encodeURIComponent('Roemah Jus, Jl. Untung Suropati No. 1, Bandar Lampung')

const isOpenNow = () => {
  const h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date()))
  return h >= OUTLET.open && h < OUTLET.close
}

export function OpenStatus() {
  const [open, setOpen] = useState(isOpenNow)
  useEffect(() => {
    const t = setInterval(() => setOpen(isOpenNow()), 30000)
    return () => clearInterval(t)
  }, [])
  return (
    <p className={`text-sm font-semibold ${open ? 'text-green-700' : 'text-red-700'}`}>
      {open ? 'Buka sekarang' : 'Sedang tutup'}, jam {OUTLET.open}.00–{OUTLET.close}.00 WIB
    </p>
  )
}

function distanceKm(a, b) {
  const r = Math.PI / 180
  const x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(x))
}

export function OutletSection() {
  const [info, setInfo] = useState('')
  const check = () => {
    const fail = () => setInfo('Lokasi tidak bisa dibaca. Gunakan tombol Petunjuk arah.')
    if (!navigator.geolocation) return fail()
    setInfo('Mencari lokasi Anda…')
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const km = distanceKm({ lat: coords.latitude, lng: coords.longitude }, OUTLET)
      // Perkiraan kasar: jalan 1,3x garis lurus, motor 25 km/jam
      setInfo(`Sekitar ${km.toFixed(1)} km (garis lurus), kira-kira ${Math.max(1, Math.round((km * 1.3 * 60) / 25))} menit naik motor.`)
    }, fail, { timeout: 10000 })
  }
  const btn = 'min-h-11 inline-flex items-center justify-center px-4 rounded-xl text-sm font-bold cursor-pointer'
  return (
    <section id="lokasi" className="border-t border-stone-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h2 className="text-xl font-bold">Lokasi outlet</h2>
          <p className="text-sm text-stone-600">Roemah Jus, Jl. Untung Suropati No. 1, Bandar Lampung</p>
          <OpenStatus />
          <p className="text-sm text-stone-600">Kisaran harga Rp 16.000 – Rp 40.000</p>
          <div className="flex flex-wrap gap-2">
            <a className={`${btn} bg-orange-700 text-white`} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${QUERY}`}>Petunjuk arah</a>
            <a className={`${btn} border border-stone-300`} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${QUERY}`}>Buka di Google Maps</a>
            <button type="button" className={`${btn} border border-stone-300`} onClick={check}>Cek jarak dari lokasi saya</button>
          </div>
          <p role="status" className="text-sm">{info}</p>
        </div>
        <iframe title="Peta Roemah Jus" loading="lazy" className="w-full h-72 rounded-2xl border border-stone-200" src={`https://www.google.com/maps?q=${QUERY}&output=embed`} />
      </div>
    </section>
  )
}
