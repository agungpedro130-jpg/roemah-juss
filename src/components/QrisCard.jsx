import { Copy, Check, Building2, QrCode } from 'lucide-react'
import { useState } from 'react'
import { formatRupiah } from '../utils/format'

const BANK_ACCOUNTS = [
  { bank: 'BCA', number: '8820459102', holder: 'ROEMAH JUSS OFFICIAL' },
  { bank: 'Mandiri', number: '1310089452104', holder: 'ROEMAH JUSS OFFICIAL' },
]

export function QrisCard({ totalAmount }) {
  const [copiedKey, setCopiedKey] = useState('')

  const handleCopy = (text, key) => {
    navigator.clipboard?.writeText(text)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(''), 1800)
  }

  return (
    <div className="rounded-2xl border border-orange-200/80 bg-[#FFF7ED] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#F97316] text-white flex items-center justify-center">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[#18181B]">Instruksi Pembayaran QRIS / Transfer</h4>
            <p className="text-xs text-[#64748B]">Scan QRIS atau transfer sesuai nominal tepat</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-[#64748B]">Total Bayar</p>
          <p className="font-extrabold text-base text-[#EA580C] tabular-nums">{formatRupiah(totalAmount)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        {/* Stylized QRIS Illustration */}
        <div className="bg-white rounded-2xl p-4 border border-orange-100 flex flex-col items-center text-center shadow-xs">
          <div className="flex items-center justify-between w-full mb-2">
            <span className="text-[11px] font-extrabold tracking-wider text-[#18181B]">QRIS</span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C]">
              NMID: ID10260988412
            </span>
          </div>
          <svg
            viewBox="0 0 180 180"
            className="w-36 h-36 rounded-xl border border-slate-100 p-2 bg-white"
            aria-label="QRIS Roemah Juss"
          >
            {/* Corner finder squares */}
            <rect x="8" y="8" width="44" height="44" rx="6" fill="none" stroke="#18181B" strokeWidth="7" />
            <rect x="20" y="20" width="20" height="20" rx="3" fill="#F97316" />

            <rect x="128" y="8" width="44" height="44" rx="6" fill="none" stroke="#18181B" strokeWidth="7" />
            <rect x="140" y="20" width="20" height="20" rx="3" fill="#18181B" />

            <rect x="8" y="128" width="44" height="44" rx="6" fill="none" stroke="#18181B" strokeWidth="7" />
            <rect x="20" y="140" width="20" height="20" rx="3" fill="#16A34A" />

            {/* Clean deterministic QR dot modules */}
            <g fill="#18181B">
              <rect x="64" y="12" width="10" height="10" rx="2" />
              <rect x="80" y="12" width="10" height="10" rx="2" />
              <rect x="104" y="12" width="10" height="10" rx="2" />
              <rect x="64" y="28" width="10" height="10" rx="2" />
              <rect x="92" y="28" width="10" height="10" rx="2" />
              <rect x="108" y="28" width="10" height="10" rx="2" />
              <rect x="76" y="44" width="10" height="10" rx="2" />
              <rect x="96" y="44" width="10" height="10" rx="2" />

              <rect x="12" y="66" width="10" height="10" rx="2" />
              <rect x="28" y="66" width="10" height="10" rx="2" />
              <rect x="44" y="66" width="10" height="10" rx="2" />
              <rect x="12" y="82" width="10" height="10" rx="2" />
              <rect x="36" y="82" width="10" height="10" rx="2" />
              <rect x="20" y="98" width="10" height="10" rx="2" />
              <rect x="44" y="98" width="10" height="10" rx="2" />

              <rect x="128" y="66" width="10" height="10" rx="2" />
              <rect x="148" y="66" width="10" height="10" rx="2" />
              <rect x="160" y="82" width="10" height="10" rx="2" />
              <rect x="136" y="82" width="10" height="10" rx="2" />
              <rect x="128" y="98" width="10" height="10" rx="2" />
              <rect x="152" y="98" width="10" height="10" rx="2" />

              <rect x="64" y="124" width="10" height="10" rx="2" />
              <rect x="84" y="124" width="10" height="10" rx="2" />
              <rect x="104" y="124" width="10" height="10" rx="2" />
              <rect x="128" y="128" width="10" height="10" rx="2" />
              <rect x="144" y="128" width="10" height="10" rx="2" />
              <rect x="160" y="128" width="10" height="10" rx="2" />

              <rect x="72" y="144" width="10" height="10" rx="2" />
              <rect x="96" y="144" width="10" height="10" rx="2" />
              <rect x="120" y="144" width="10" height="10" rx="2" />
              <rect x="148" y="144" width="10" height="10" rx="2" />
              <rect x="64" y="160" width="10" height="10" rx="2" />
              <rect x="88" y="160" width="10" height="10" rx="2" />
              <rect x="112" y="160" width="10" height="10" rx="2" />
              <rect x="136" y="160" width="10" height="10" rx="2" />
              <rect x="160" y="160" width="10" height="10" rx="2" />
            </g>

            {/* Center Brand Badge */}
            <rect x="68" y="68" width="44" height="44" rx="10" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5" />
            <circle cx="90" cy="92" r="11" fill="#F97316" />
            <path d="M90 80 C93 75, 100 75, 100 80 C96 82, 93 82, 90 80 Z" fill="#16A34A" />
          </svg>
          <p className="text-xs font-bold text-[#18181B] mt-2">ROEMAH JUSS OFFICIAL</p>
          <p className="text-[11px] text-[#64748B]">GoPay • OVO • DANA • ShopeePay • m-Banking</p>
        </div>

        {/* Bank Transfer Details */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B]">
            <Building2 className="w-3.5 h-3.5 text-[#F97316]" />
            <span>Atau Transfer Rekening Bank:</span>
          </div>
          {BANK_ACCOUNTS.map((acc) => {
            const isCopied = copiedKey === acc.bank
            return (
              <div
                key={acc.bank}
                className="bg-white rounded-xl p-3 border border-orange-100 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 mb-1">
                    Bank {acc.bank}
                  </span>
                  <p className="font-mono font-bold text-sm text-[#18181B] tracking-wide">{acc.number}</p>
                  <p className="text-[11px] text-[#64748B] truncate">a.n. {acc.holder}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(acc.number, acc.bank)}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    isCopied
                      ? 'bg-[#DCFCE7] text-[#15803D]'
                      : 'bg-orange-50 hover:bg-orange-100 text-[#EA580C]'
                  }`}
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {isCopied ? 'Tersalin' : 'Salin'}
                </button>
              </div>
            )
          })}
          <p className="text-[11px] text-[#64748B] leading-relaxed">
            Setelah transfer, unggah foto/screenshot bukti pembayaran di bawah ini agar kasir dapat segera memproses jus Anda.
          </p>
        </div>
      </div>
    </div>
  )
}
