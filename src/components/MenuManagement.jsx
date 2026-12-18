import { useMemo, useRef, useState } from 'react'
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  AlertTriangle,
  Sparkles,
} from 'lucide-react'
import { CATEGORIES } from '../data/seedData'
import { store, useStore } from '../services/store'
import { formatRupiah } from '../utils/format'
import { JuiceImage } from './JuiceImage'
import { useToast } from './ToastProvider'

const GRADIENT_THEMES = [
  { label: 'Citrus Orange', value: 'from-orange-400 to-amber-600' },
  { label: 'Alpukat Green', value: 'from-lime-500 to-emerald-700' },
  { label: 'Berry Pink', value: 'from-rose-400 to-pink-600' },
  { label: 'Dragonfruit', value: 'from-fuchsia-500 to-rose-700' },
  { label: 'Detox Emerald', value: 'from-emerald-400 to-green-700' },
]

const EMPTY_FORM = {
  name: '',
  category: 'Single Fruit',
  price: '15000',
  description: '',
  image: '',
  fallbackGradient: 'from-orange-400 to-amber-600',
  isAvailable: true,
}

export function MenuManagement() {
  const { products } = useStore()
  const { showToast } = useToast()
  const fileRef = useRef(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Semua')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      const matchesCat = categoryFilter === 'Semua' || p.category === categoryFilter
      const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      return matchesCat && matchesSearch
    })
  }, [products, searchQuery, categoryFilter])

  const openAddModal = () => {
    setEditingProduct(null)
    setFormData(EMPTY_FORM)
    setIsFormOpen(true)
  }

  const openEditModal = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      category: product.category,
      price: String(product.price),
      description: product.description,
      image: product.image || '',
      fallbackGradient: product.fallbackGradient || 'from-orange-400 to-amber-600',
      isAvailable: product.isAvailable,
    })
    setIsFormOpen(true)
  }

  const handleImageUpload = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setFormData((prev) => ({ ...prev, image: ev.target.result }))
    }
    reader.readAsDataURL(file)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!formData.name.trim()) return

    if (editingProduct) {
      store.updateProduct(editingProduct.id, {
        ...formData,
        price: Number(formData.price) || 0,
      })
      showToast({
        title: 'Menu jus diperbarui',
        description: `${formData.name} berhasil disimpan.`,
        type: 'success',
      })
    } else {
      store.addProduct({
        ...formData,
        price: Number(formData.price) || 0,
      })
      showToast({
        title: 'Varian jus baru ditambahkan',
        description: `${formData.name} langsung tampil di Storefront & POS Kasir.`,
        type: 'success',
      })
    }
    setIsFormOpen(false)
  }

  const handleToggleStock = (product) => {
    const updated = store.toggleProductAvailability(product.id)
    showToast({
      title: updated?.isAvailable ? `${product.name} kini Tersedia` : `${product.name} ditandai Habis`,
      description: 'Status stok langsung tersinkron ke Storefront & POS Kasir.',
      type: updated?.isAvailable ? 'success' : 'warning',
    })
  }

  const handleConfirmDelete = () => {
    if (!deleteTarget) return
    store.deleteProduct(deleteTarget.id)
    showToast({
      title: `${deleteTarget.name} dihapus`,
      type: 'info',
    })
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari varian jus..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-sm"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#18181B] outline-none focus:border-[#F97316]"
          >
            <option value="Semua">Semua Kategori</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-sm shadow-sm shadow-orange-500/20 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Tambah Varian Jus Baru
        </button>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="py-3 px-3.5">Produk Jus</th>
                <th className="py-3 px-3">Kategori</th>
                <th className="py-3 px-3">Harga</th>
                <th className="py-3 px-3 text-center">Terjual</th>
                <th className="py-3 px-3 text-center">Status Stok</th>
                <th className="py-3 px-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-[#FFFBF7] transition-colors">
                  <td className="py-3 px-3.5">
                    <div className="flex items-center gap-3">
                      <JuiceImage
                        src={product.image}
                        alt={product.name}
                        fallbackGradient={product.fallbackGradient}
                        className="w-12 h-11 rounded-xl shrink-0"
                      />
                      <div className="min-w-0 max-w-[220px] xl:max-w-[280px]">
                        <p className="font-bold text-sm text-[#18181B] line-clamp-1">{product.name}</p>
                        <p className="text-xs text-[#64748B] line-clamp-1 mt-0.5">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#EA580C]">
                      {product.category === 'Best Seller' && <Sparkles className="w-3 h-3" />}
                      {product.category}
                    </span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap font-mono font-bold text-xs sm:text-sm text-[#18181B] tabular-nums">
                    {formatRupiah(product.price)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-center text-xs font-bold text-[#64748B] tabular-nums">
                    {product.totalSold || 0} cup
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap text-center">
                    <button
                      type="button"
                      onClick={() => handleToggleStock(product)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        product.isAvailable
                          ? 'bg-[#DCFCE7] text-[#15803D] hover:bg-emerald-200'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          product.isAvailable ? 'bg-[#16A34A]' : 'bg-slate-500'
                        }`}
                      />
                      {product.isAvailable ? 'Tersedia' : 'Habis'}
                    </button>
                  </td>
                  <td className="py-3 px-3.5 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-100 text-[#18181B] hover:text-[#EA580C] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsFormOpen(false)
          }}
        >
          <div className="animate-fade-scale bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-extrabold text-base text-[#18181B]">
                {editingProduct ? 'Edit Varian Jus' : 'Tambah Varian Jus Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                  Nama Menu Jus <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Jus Melon Mint Segar"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#18181B] mb-1.5">Kategori</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-sm bg-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                    Harga (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1000"
                    step="500"
                    value={formData.price}
                    onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Deskripsi menggugah selera tentang rasa dan kesegaran buah..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-sm resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#18181B] mb-1.5">
                  Foto Produk (URL atau Upload Gambar)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.image}
                    onChange={(e) => setFormData((p) => ({ ...p, image: e.target.value }))}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:border-[#F97316] outline-none text-xs"
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e.target.files?.[0])}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#18181B] shrink-0 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                  </button>
                </div>

                {/* Live Preview */}
                <div className="mt-3 flex items-center gap-3">
                  <JuiceImage
                    src={formData.image}
                    alt={formData.name || 'Preview Jus'}
                    fallbackGradient={formData.fallbackGradient}
                    className="w-24 h-18 rounded-xl border border-slate-200 shrink-0"
                  />
                  <div className="flex-1">
                    <p className="text-[11px] font-bold text-[#64748B] mb-1.5">
                      Warna Gradien Fallback
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {GRADIENT_THEMES.map((g) => (
                        <button
                          key={g.value}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, fallbackGradient: g.value }))}
                          className={`w-6 h-6 rounded-full bg-gradient-to-br ${g.value} border-2 cursor-pointer ${
                            formData.fallbackGradient === g.value
                              ? 'border-[#18181B] scale-110'
                              : 'border-white'
                          }`}
                          title={g.label}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#18181B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isAvailable}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, isAvailable: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#16A34A] rounded"
                  />
                  Tersedia untuk dipesan sekarang
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#18181B] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold shadow-xs cursor-pointer"
                  >
                    {editingProduct ? 'Simpan Perubahan' : 'Tambah Menu'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Safe Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteTarget(null)
          }}
        >
          <div className="animate-fade-scale bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-slate-100 p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-[#18181B]">Hapus Varian Jus?</h3>
              <p className="text-xs text-[#64748B] mt-1">
                Menu <strong className="text-[#18181B]">{deleteTarget.name}</strong> akan dihapus dari katalog pelanggan dan mesin kasir.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#18181B] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
