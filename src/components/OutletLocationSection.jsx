import { useEffect, useState } from "react";
import { OUTLET_INFO, calculateDistanceKm, estimateTravelMinutes, getOutletStatusWIB } from "../utils/outletInfo";

export default function OutletLocationSection() {
  const [status, setStatus] = useState(() => getOutletStatusWIB());
  const [geoState, setGeoState] = useState({
    loading: false,
    distanceKm: null,
    eta: null,
    error: "",
  });
  const [copied, setCopied] = useState(false);

  // Perbarui status Buka/Tutup otomatis tiap 1 menit
  useEffect(() => {
    const timer = setInterval(() => {
      setStatus(getOutletStatusWIB());
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  const handleCheckDistance = () => {
    if (!("geolocation" in navigator)) {
      setGeoState({
        loading: false,
        distanceKm: null,
        eta: null,
        error: "Browser ini belum mendukung deteksi lokasi otomatis. Kamu tetap bisa cek rute lewat tombol Google Maps.",
      });
      return;
    }

    setGeoState((prev) => ({ ...prev, loading: true, error: "" }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const km = calculateDistanceKm(latitude, longitude, OUTLET_INFO.coordinates.lat, OUTLET_INFO.coordinates.lng);
        const eta = estimateTravelMinutes(km);
        setGeoState({
          loading: false,
          distanceKm: km,
          eta,
          error: "",
        });
      },
      (err) => {
        let message = "Lokasi belum bisa dideteksi saat ini. Kamu tetap bisa buka rute langsung di Google Maps.";
        if (err.code === err.PERMISSION_DENIED) {
          message = "Izin lokasi tidak diaktifkan. Aktifkan izin lokasi di browser kalau mau melihat estimasi jarak otomatis.";
        } else if (err.code === err.TIMEOUT) {
          message = "Sinyal GPS sedang lambat. Coba lagi sebentar atau langsung klik Petunjuk Arah.";
        }
        setGeoState({
          loading: false,
          distanceKm: null,
          eta: null,
          error: message,
        });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${OUTLET_INFO.name}, ${OUTLET_INFO.fullAddress}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="lokasi-outlet" aria-labelledby="lokasi-outlet-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Kolom Informasi Outlet */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    status.isOpen ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200" : "bg-zinc-100 text-zinc-700 ring-1 ring-inset ring-zinc-200"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${status.isOpen ? "bg-emerald-500" : "bg-zinc-400"}`} />
                  {status.label}
                </span>
                <span className="text-xs font-medium text-zinc-500">
                  {status.detail} • Sekarang {status.currentTimeWIB}
                </span>
              </div>

              <h2 id="lokasi-outlet-heading" className="mt-4 text-2xl font-bold tracking-tight text-zinc-900">
                Lokasi Outlet {OUTLET_INFO.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{OUTLET_INFO.fullAddress}</p>

              {/* Ringkasan Info Outlet sesuai GoFood */}
              <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-zinc-50 p-4 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500">Jam Operasional</dt>
                  <dd className="mt-0.5 font-semibold text-zinc-900">{status.scheduleText}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Kisaran Harga</dt>
                  <dd className="mt-0.5 font-semibold text-zinc-900">{OUTLET_INFO.priceRange}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Rating Pelanggan</dt>
                  <dd className="mt-0.5 flex items-center gap-1 font-semibold text-zinc-900">
                    <svg className="h-4 w-4 text-amber-500" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.955a1 1 0 00.95.69h4.158c.969 0 1.371 1.24.588 1.81l-3.364 2.444a1 1 0 00-.364 1.118l1.286 3.955c.3.921-.755 1.688-1.54 1.118l-3.364-2.444a1 1 0 00-1.176 0l-3.364 2.444c-.784.57-1.838-.197-1.539-1.118l1.286-3.955a1 1 0 00-.364-1.118L2.067 9.382c-.783-.57-.38-1.81.588-1.81h4.158a1 1 0 00.95-.69l1.286-3.955z" />
                    </svg>
                    {OUTLET_INFO.rating} / 5.0
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Kategori</dt>
                  <dd className="mt-0.5 font-medium text-zinc-800">{OUTLET_INFO.categories}</dd>
                </div>
              </dl>

              {/* Cek Jarak Real-Time */}
              <div className="mt-5 rounded-xl border border-zinc-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">Jarak dari lokasimu</p>
                    <p className="text-xs text-zinc-500">Hitung estimasi jarak & waktu ambil pesanan secara real-time.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCheckDistance}
                    disabled={geoState.loading}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 transition hover:bg-zinc-50 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {geoState.loading ? "Mendeteksi..." : "Cek Jarak Saya"}
                  </button>
                </div>

                {geoState.distanceKm !== null && geoState.eta && (
                  <div className="mt-3 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900">
                    <span className="font-semibold">± {geoState.distanceKm.toFixed(1)} km</span> dari posisimu • estimasi{" "}
                    <span className="font-semibold">
                      {geoState.eta.minMinutes}–{geoState.eta.maxMinutes} menit
                    </span>{" "}
                    perjalanan.
                  </div>
                )}

                {geoState.error && <p className="mt-3 rounded-lg bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">{geoState.error}</p>}
              </div>
            </div>

            {/* Tombol Aksi */}
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={OUTLET_INFO.mapsDirectionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 21s-6-5.33-6-10a6 6 0 1112 0c0 4.67-6 10-6 10z" />
                  <circle cx="12" cy="11" r="2.5" />
                </svg>
                Petunjuk Arah (Google Maps)
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                {copied ? "Alamat Tersalin" : "Salin Alamat"}
              </button>
            </div>
          </div>

          {/* Kolom Embed Peta Google Maps */}
          <div className="relative min-h-[300px] border-t border-zinc-200 bg-zinc-100 lg:col-span-7 lg:min-h-[420px] lg:border-l lg:border-t-0">
            <iframe
              title="Peta Lokasi Roemah Jus Jl. Untung Suropati No. 1 Bandar Lampung"
              src={OUTLET_INFO.mapsEmbedUrl}
              className="h-full min-h-[300px] w-full border-0 lg:min-h-[420px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
