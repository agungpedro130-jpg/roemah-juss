import { useEffect, useState } from 'react'
import { INITIAL_PRODUCTS, SEED_VERSION, STAFF_ACCOUNTS, createInitialOrders } from '../data/seedData'

const KEYS = {
  PRODUCTS: 'roemah_juss_products_v2',
  ORDERS: 'roemah_juss_orders_v2',
  AUTH: 'roemah_juss_auth_v1',
  CART: 'roemah_juss_cart_v2',
  SEED_VERSION: 'roemah_juss_seed_version',
}

const listeners = new Set()

function notifyListeners() {
  listeners.forEach((cb) => {
    try {
      cb()
    } catch {
      // ignore listener errors
    }
  })
}

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    notifyListeners()
  } catch (err) {
    console.error('Failed to persist store key:', key, err)
  }
}

function syncSeedProducts() {
  const storedRaw = localStorage.getItem(KEYS.PRODUCTS)
  if (!storedRaw) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS))
    localStorage.setItem(KEYS.SEED_VERSION, SEED_VERSION)
    return
  }

  const storedProducts = safeRead(KEYS.PRODUCTS, null)
  if (!Array.isArray(storedProducts) || storedProducts.length === 0) {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS))
    localStorage.setItem(KEYS.SEED_VERSION, SEED_VERSION)
    return
  }

  const savedVersion = localStorage.getItem(KEYS.SEED_VERSION)
  const hasLegacyPath = storedProducts.some(
    (p) => typeof p?.image === 'string' && p.image.startsWith('assets/menu/')
  )

  // Jika versi seed belum sama atau masih ada path lama (assets/menu/...), sinkronkan otomatis
  // tanpa menghapus menu kustom Admin maupun statistik totalSold.
  if (savedVersion !== SEED_VERSION || hasLegacyPath) {
    const seedById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]))
    const storedById = new Map(storedProducts.map((p) => [p.id, p]))

    // Susun mengikuti urutan terbaru seedData agar foto asli mitra langsung tampil di atas
    const mergedSeed = INITIAL_PRODUCTS.map((seedItem) => {
      const existing = storedById.get(seedItem.id)
      if (!existing) return seedItem
      return {
        ...existing,
        ...seedItem,
        // Pertahankan statistik penjualan & status ketersediaan yang sudah berjalan di toko
        totalSold: Number(existing.totalSold) || 0,
        isAvailable: existing.isAvailable ?? seedItem.isAvailable,
      }
    })

    // Pertahankan hanya menu tambahan yang dibuat Admin secara manual (ID diawali 'prod-')
    // agar item seed lama yang sudah dihapus (seperti Smoothies) tidak tertinggal di cache.
    const customAdminProducts = storedProducts.filter(
      (p) => p && typeof p.id === 'string' && p.id.startsWith('prod-') && !seedById.has(p.id)
    )
    const nextProducts = [...mergedSeed, ...customAdminProducts]

    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(nextProducts))
    localStorage.setItem(KEYS.SEED_VERSION, SEED_VERSION)

    // Ikut sinkronkan path gambar pada item keranjang agar foto baru langsung muncul tanpa clear cache
    const storedCart = safeRead(KEYS.CART, null)
    if (Array.isArray(storedCart) && storedCart.length > 0) {
      const nextById = new Map(nextProducts.map((p) => [p.id, p]))
      const syncedCart = storedCart.map((item) => {
        const match = nextById.get(item.productId)
        if (!match) return item
        return {
          ...item,
          image: match.image,
          name: match.name,
          price: match.price,
        }
      })
      localStorage.setItem(KEYS.CART, JSON.stringify(syncedCart))
    }
  }
}

function ensureInitialized() {
  syncSeedProducts()
  if (!localStorage.getItem(KEYS.ORDERS)) {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(createInitialOrders()))
  }
}

// Listen for cross-tab real-time updates (Customer tab <-> Cashier tab <-> Admin tab)
if (typeof window !== 'undefined') {
  ensureInitialized()
  window.addEventListener('storage', (event) => {
    if (Object.values(KEYS).includes(event.key)) {
      notifyListeners()
    }
  })
}

function generateNextOrderId(orders) {
  const year = new Date().getFullYear()
  let maxSeq = 0
  for (const ord of orders) {
    const match = /^RJ-\d{4}-(\d+)$/.exec(ord.id || '')
    if (match) {
      const seq = parseInt(match[1], 10)
      if (seq > maxSeq) maxSeq = seq
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(3, '0')
  return `RJ-${year}-${nextSeq}`
}

/**
 * Centralized Data Store Abstraction
 * Ready to be swapped to REST API / Supabase / MySQL without changing UI components.
 */
export const store = {
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },

  // --- PRODUCTS ---
  getProducts() {
    ensureInitialized()
    return safeRead(KEYS.PRODUCTS, INITIAL_PRODUCTS)
  },

  addProduct(productData) {
    const products = this.getProducts()
    const newProduct = {
      id: `prod-${Date.now()}`,
      name: productData.name.trim(),
      category: productData.category,
      price: Number(productData.price) || 0,
      description: productData.description?.trim() || 'Jus buah segar pilihan dibuat langsung saat dipesan.',
      image: productData.image?.trim() || '',
      fallbackGradient: productData.fallbackGradient || 'from-orange-400 to-amber-600',
      isAvailable: productData.isAvailable ?? true,
      totalSold: 0,
    }
    const updated = [newProduct, ...products]
    safeWrite(KEYS.PRODUCTS, updated)
    return newProduct
  },

  updateProduct(id, patch) {
    const products = this.getProducts()
    const updated = products.map((p) =>
      p.id === id
        ? {
            ...p,
            ...patch,
            price: patch.price !== undefined ? Number(patch.price) : p.price,
          }
        : p
    )
    safeWrite(KEYS.PRODUCTS, updated)
    return updated.find((p) => p.id === id)
  },

  toggleProductAvailability(id) {
    const products = this.getProducts()
    const target = products.find((p) => p.id === id)
    if (!target) return null
    return this.updateProduct(id, { isAvailable: !target.isAvailable })
  },

  deleteProduct(id) {
    const products = this.getProducts()
    const updated = products.filter((p) => p.id !== id)
    safeWrite(KEYS.PRODUCTS, updated)
  },

  // --- ORDERS ---
  getOrders() {
    ensureInitialized()
    const orders = safeRead(KEYS.ORDERS, [])
    return [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  },

  getOrderById(orderId) {
    const normalized = String(orderId || '').trim().toUpperCase()
    if (!normalized) return null
    return this.getOrders().find((o) => o.id.toUpperCase() === normalized) || null
  },

  createOrder(orderInput) {
    const orders = this.getOrders()
    const id = generateNextOrderId(orders)
    const items = orderInput.items || []
    const totalAmount = items.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0)

    const isOffline = orderInput.channel === 'OFFLINE'
    const newOrder = {
      id,
      channel: isOffline ? 'OFFLINE' : 'ONLINE',
      customerName: orderInput.customerName?.trim() || (isOffline ? 'Pelanggan Toko' : 'Pelanggan Online'),
      customerPhone: orderInput.customerPhone?.trim() || '',
      pickupTime: orderInput.pickupTime || (isOffline ? 'Langsung di Toko' : 'Segera (15 menit)'),
      items,
      totalAmount,
      paymentMethod: orderInput.paymentMethod || (isOffline ? 'TUNAI' : 'TRANSFER_QRIS'),
      paymentProofUrl: orderInput.paymentProofUrl || null,
      cashReceived: isOffline ? Number(orderInput.cashReceived ?? totalAmount) : null,
      changeAmount: isOffline ? Number(orderInput.changeAmount ?? 0) : null,
      status: orderInput.status || (isOffline ? 'Selesai' : 'Menunggu Pembayaran'),
      createdAt: new Date().toISOString(),
      handledBy: orderInput.handledBy || (isOffline ? 'Kasir' : 'Self-Order'),
    }

    safeWrite(KEYS.ORDERS, [newOrder, ...orders])

    // Update product totalSold counts
    const products = this.getProducts()
    const qtyByProduct = {}
    for (const item of items) {
      qtyByProduct[item.productId] = (qtyByProduct[item.productId] || 0) + Number(item.qty)
    }
    const updatedProducts = products.map((p) =>
      qtyByProduct[p.id] ? { ...p, totalSold: (p.totalSold || 0) + qtyByProduct[p.id] } : p
    )
    safeWrite(KEYS.PRODUCTS, updatedProducts)

    return newOrder
  },

  updateOrderStatus(orderId, nextStatus, handledBy) {
    const orders = this.getOrders()
    const updated = orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status: nextStatus,
            handledBy: handledBy || order.handledBy,
          }
        : order
    )
    safeWrite(KEYS.ORDERS, updated)
    return updated.find((o) => o.id === orderId)
  },

  // --- AUTH ---
  getCurrentUser() {
    return safeRead(KEYS.AUTH, null)
  },

  login(email, password) {
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const account = STAFF_ACCOUNTS.find(
      (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === password
    )
    if (!account) {
      return { ok: false, error: 'Email atau kata sandi tidak cocok.' }
    }
    const session = {
      email: account.email,
      role: account.role,
      name: account.name,
      shortName: account.shortName,
      loggedInAt: new Date().toISOString(),
    }
    safeWrite(KEYS.AUTH, session)
    return { ok: true, user: session }
  },

  logout() {
    localStorage.removeItem(KEYS.AUTH)
    notifyListeners()
  },

  // --- CUSTOMER CART ---
  getCart() {
    return safeRead(KEYS.CART, [])
  },

  saveCart(cartItems) {
    safeWrite(KEYS.CART, cartItems)
  },

  clearCart() {
    safeWrite(KEYS.CART, [])
  },

  // --- DEMO RESET ---
  resetDemoData() {
    localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS))
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(createInitialOrders()))
    localStorage.setItem(KEYS.CART, JSON.stringify([]))
    notifyListeners()
  },
}

export function useStore() {
  const [snapshot, setSnapshot] = useState(() => ({
    products: store.getProducts(),
    orders: store.getOrders(),
    user: store.getCurrentUser(),
    cart: store.getCart(),
  }))

  useEffect(() => {
    const refresh = () => {
      setSnapshot({
        products: store.getProducts(),
        orders: store.getOrders(),
        user: store.getCurrentUser(),
        cart: store.getCart(),
      })
    }
    return store.subscribe(refresh)
  }, [])

  return snapshot
}
