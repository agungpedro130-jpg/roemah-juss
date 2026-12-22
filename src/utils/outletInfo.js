export const OUTLET_INFO = {
  name: "Roemah Jus",
  branch: "Jl. Untung Suropati No. 1",
  fullAddress: "Jl. Untung Suropati No. 1, Bandar Lampung",
  categories: "Minuman • Sweets • Cepat saji",
  rating: "4.9",
  priceRange: "Rp 16.000 – Rp 40.000",
  openHour: 9, // 09.00 WIB
  closeHour: 21, // 21.00 WIB
  // Titik pendekatan Jl. Untung Suropati No. 1, Bandar Lampung
  // (bisa kamu sesuaikan persis dengan koordinat pin di Google Maps jika perlu)
  coordinates: {
    lat: -5.3775,
    lng: 105.2673,
  },
  mapsEmbedUrl: "https://maps.google.com/maps?q=Roemah+Jus,+Jl.+Untung+Suropati+No.+1,+Bandar+Lampung&t=&z=16&ie=UTF8&iwloc=&output=embed",
  mapsDirectionUrl: "https://www.google.com/maps/dir/?api=1&destination=Roemah+Jus,+Jl.+Untung+Suropati+No.+1,+Bandar+Lampung",
  gofoodUrl: "https://gofood.co.id/bandar-lampung/restaurant/roemah-jus-jl-untung-suropati-no-1-cd114140-92ce-4c66-bb0f-b0273c4dc018",
};

/**
 * Cek status buka/tutup secara real-time berdasarkan waktu WIB (Asia/Jakarta).
 */
export function getOutletStatusWIB(now = new Date()) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  const timeFormatted = `${String(hour).padStart(2, "0")}.${String(minute).padStart(2, "0")} WIB`;

  const isOpen = hour >= OUTLET_INFO.openHour && hour < OUTLET_INFO.closeHour;
  const openStr = `${String(OUTLET_INFO.openHour).padStart(2, "0")}.00`;
  const closeStr = `${String(OUTLET_INFO.closeHour).padStart(2, "0")}.00`;

  return {
    isOpen,
    currentTimeWIB: timeFormatted,
    scheduleText: `${openStr} - ${closeStr} WIB`,
    label: isOpen ? "Sedang Buka" : "Sedang Tutup",
    detail: isOpen ? `Tutup pukul ${closeStr} WIB` : `Buka kembali pukul ${openStr} WIB`,
  };
}

/**
 * Hitung jarak garis lurus (Haversine) dalam kilometer.
 */
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Estimasi waktu tempuh realistis (motor/mobil dalam kota).
 */
export function estimateTravelMinutes(distanceKm) {
  // Faktor jalan berbelok (~1.25x garis lurus) dengan kecepatan rata-rata 22-30 km/jam
  const roadKm = distanceKm * 1.25;
  const minMinutes = Math.max(3, Math.round((roadKm / 30) * 60));
  const maxMinutes = Math.max(minMinutes + 4, Math.round((roadKm / 20) * 60));
  return { minMinutes, maxMinutes };
}
