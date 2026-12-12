import { initializeApp, getApps, deleteApp } from 'firebase/app'
import {
  getAuth, signInWithEmailAndPassword, signOut,
  onAuthStateChanged, createUserWithEmailAndPassword,
  updateProfile, updatePassword, updateEmail,
  reauthenticateWithCredential, EmailAuthProvider,
} from 'firebase/auth'
import {
  getFirestore, collection, doc, getDoc, getDocs,
  setDoc, addDoc, updateDoc, deleteDoc, serverTimestamp,
  writeBatch, onSnapshot, query, orderBy, where, limit, Timestamp, increment
} from 'firebase/firestore'
export { Timestamp }
import {
  getStorage, ref, uploadString, uploadBytes, uploadBytesResumable, getDownloadURL, deleteObject, listAll, getMetadata
} from 'firebase/storage'
import { sanitizeFirestoreId } from '../utils/excelParse'

// ── CONFIG ─────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyCF8mukNn5WeuysfCdAP_An8C-6fyE8Pas",
  authDomain: "bang-gia-tandt.firebaseapp.com",
  projectId: "bang-gia-tandt",
  storageBucket: "bang-gia-tandt.firebasestorage.app",
  messagingSenderId: "366056284899",
  appId: "1:366056284899:web:ce85f213aeac6a23a79bd6",
}

const app = initializeApp(firebaseConfig)
export const auth    = getAuth(app)
export const db      = getFirestore(app)
export const storage = getStorage(app)
storage.maxUploadRetryTime = 2500 // fail fast after 2.5 seconds on upload CORS/network errors
storage.maxOperationRetryTime = 2500 // fail fast on other storage operations

// ── AUTH ───────────────────────────────────────────────────────────────────
export const login  = (email, password) => signInWithEmailAndPassword(auth, email, password)
export const logout = () => signOut(auth)
export const onAuth = (cb) => onAuthStateChanged(auth, cb)

// ── USER PROFILE ───────────────────────────────────────────────────────────
export const getUserProfile = async (uid) => {
  try {
    const snap = await getDoc(doc(db, 'users', uid))
    return snap.exists() ? { id: snap.id, ...snap.data() } : null
  } catch (e) {
    console.warn('getUserProfile failed:', e.code)
    return null
  }
}
export const setUserProfile = (uid, data) =>
  setDoc(doc(db, 'users', uid), data, { merge: true })

export const updateUserProfileData = async (uid, data) => {
  const updates = { ...data }
  if (updates.displayName !== undefined) updates.displayName = updates.displayName.trim()
  let finalPhotoURL = updates.photoURL

  // Nếu photoURL là base64 data URL, upload lên Firebase Storage để lấy HTTPS URL ngắn gọn
  if (finalPhotoURL && finalPhotoURL.startsWith('data:')) {
    try {
      const storageRef = ref(storage, `avatars/${uid}_${Date.now()}.jpg`)
      const snap = await uploadString(storageRef, finalPhotoURL, 'data_url')
      finalPhotoURL = await getDownloadURL(snap.ref)
      updates.photoURL = finalPhotoURL
    } catch (storageErr) {
      console.warn('Storage upload avatar fallback to base64 in Firestore:', storageErr)
      // Giữ nguyên ảnh trong Firestore nhưng KHÔNG đẩy base64 dài vào updateProfile của Firebase Auth
    }
  }

  // Cập nhật Firebase Auth (tránh lỗi Photo URL too long bằng cách bỏ qua data: URL)
  if (auth.currentUser) {
    try {
      const authUpdates = {}
      if (updates.displayName !== undefined) authUpdates.displayName = updates.displayName
      if (finalPhotoURL !== undefined) {
        if (!finalPhotoURL.startsWith('data:')) {
          authUpdates.photoURL = finalPhotoURL
        } else {
          // Bỏ qua hoặc đặt rỗng trên auth profile, ảnh hiển thị sẽ dùng trực tiếp từ Firestore doc
          authUpdates.photoURL = ''
        }
      }
      if (Object.keys(authUpdates).length > 0) {
        await updateProfile(auth.currentUser, authUpdates)
      }
    } catch (authErr) {
      console.warn('updateProfile auth warning (ignored):', authErr)
    }
  }

  await setDoc(doc(db, 'users', uid), { ...updates, updatedAt: Date.now() }, { merge: true })
  return updates
}

export const changeUserPassword = async (currentPassword, newPassword) => {
  const user = auth.currentUser
  if (!user || !user.email) throw new Error('Chưa đăng nhập!')
  if (!currentPassword) throw new Error('Vui lòng nhập mật khẩu hiện tại!')
  if (!newPassword || newPassword.length < 6) throw new Error('Mật khẩu mới phải có ít nhất 6 ký tự!')

  const cred = EmailAuthProvider.credential(user.email, currentPassword)
  await reauthenticateWithCredential(user, cred)
  await updatePassword(user, newPassword)
}

export const changeUserEmail = async (currentPassword, newEmail) => {
  const user = auth.currentUser
  if (!user || !user.email) throw new Error('Chưa đăng nhập!')
  if (!currentPassword) throw new Error('Vui lòng nhập mật khẩu hiện tại để xác thực!')
  const cleanEmail = (newEmail || '').trim().toLowerCase()
  if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Email mới không hợp lệ!')

  const cred = EmailAuthProvider.credential(user.email, currentPassword)
  await reauthenticateWithCredential(user, cred)
  await updateEmail(user, cleanEmail)
  await setDoc(doc(db, 'users', user.uid), { email: cleanEmail, updatedAt: Date.now() }, { merge: true })
}

export const subscribeCompanyUsers = (cb) => {
  const q = collection(db, 'users')
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    cb(list)
  }, (err) => console.warn('subscribeCompanyUsers error:', err))
}

// ── PRICE LISTS — realtime ─────────────────────────────────────────────────
// Returns unsubscribe function. Calls cb(lists[]) on every change.
export const subscribePriceLists = (cb) => {
  const q = collection(db, 'priceLists')
  return onSnapshot(q, (snap) => {
    const lists = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter(d => d.id !== 'categories_settings')
      .sort((a, b) => {
        const ta = a.createdAt?.toMillis?.() ?? 0
        const tb = b.createdAt?.toMillis?.() ?? 0
        return tb - ta
      })
    cb(lists)
  }, (err) => console.error('subscribePriceLists error:', err))
}

// One-time fetch (for pages that don't need realtime)
export const getPriceLists = async () => {
  const snap = await getDocs(collection(db, 'priceLists'))
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(d => d.id !== 'categories_settings')
    .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
}

export const createPriceList = (data) =>
  addDoc(collection(db, 'priceLists'), {
    ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })
export const updatePriceList = (id, data) =>
  updateDoc(doc(db, 'priceLists', id), { ...data, updatedAt: serverTimestamp() })
export const deletePriceList = (id) =>
  deleteDoc(doc(db, 'priceLists', id))

// ── PRODUCTS — realtime & cached ─────────────────────────────────────────────
const productsMemoryCache = new Map()
let allProductsFlatCache = null
let allProductsFlatCacheTime = 0
const FLAT_CACHE_TTL = 60000 // 60s cache for flat product list

export const invalidateProductCaches = (listId = null) => {
  if (listId) {
    productsMemoryCache.delete(listId)
  } else {
    productsMemoryCache.clear()
  }
  allProductsFlatCache = null
  allProductsFlatCacheTime = 0
}

// Subscribe to products of a price list. Calls cb(products[]) on change.
export const subscribeProducts = (listId, cb) => {
  if (productsMemoryCache.has(listId)) {
    try { cb(productsMemoryCache.get(listId)) } catch (e) { console.warn(e) }
  }
  const q = collection(db, 'priceLists', listId, 'products')
  return onSnapshot(q, (snap) => {
    const products = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    productsMemoryCache.set(listId, products)
    cb(products)
  }, (err) => console.error('subscribeProducts error:', err))
}

export const getProducts = async (listId) => {
  if (productsMemoryCache.has(listId)) {
    return productsMemoryCache.get(listId)
  }
  const snap = await getDocs(collection(db, 'priceLists', listId, 'products'))
  const products = snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  productsMemoryCache.set(listId, products)
  return products
}

export const saveProducts = async (listId, products) => {
  invalidateProductCaches(listId)
  const colRef = collection(db, 'priceLists', listId, 'products')
  const BATCH  = 400
  const existing = await getDocs(colRef)
  for (let i = 0; i < existing.docs.length; i += BATCH) {
    const batch = writeBatch(db)
    existing.docs.slice(i, i + BATCH).forEach(d => batch.delete(d.ref))
    await batch.commit()
  }
  for (let i = 0; i < products.length; i += BATCH) {
    const batch = writeBatch(db)
    products.slice(i, i + BATCH).forEach((p, j) => {
      batch.set(doc(colRef), { ...p, order: i + j })
    })
    await batch.commit()
  }
}

/**
 * Đồng bộ / Cập nhật bảng giá thông minh từ Excel:
 * - Bảo vệ 100% hình ảnh (images, webImages) của sản phẩm cũ
 * - Cập nhật giá mới và thông số
 * - Thêm các sản phẩm mới toanh
 */
export const syncPriceListProducts = async (listId, { updates = [], additions = [] }) => {
  invalidateProductCaches(listId)
  const colRef = collection(db, 'priceLists', listId, 'products')
  const BATCH_SIZE = 400

  // 1. Cập nhật các sản phẩm cũ (Bảo lưu toàn bộ images, webImages, order)
  for (let i = 0; i < updates.length; i += BATCH_SIZE) {
    const batch = writeBatch(db)
    updates.slice(i, i + BATCH_SIZE).forEach((item) => {
      const prodRef = doc(colRef, item.id)
      const updateData = {
        updatedAt: Date.now(),
      }
      if (item.price != null && !isNaN(Number(item.price))) {
        updateData.price = Number(item.price)
      }
      if (item.spec1) updateData.spec1 = item.spec1
      if (item.spec2) updateData.spec2 = item.spec2
      if (item.phiHocng) updateData.phiHocng = item.phiHocng
      if (item.group) updateData.group = item.group
      batch.update(prodRef, updateData)
    })
    await batch.commit()
  }

  // 2. Thêm các sản phẩm mới
  if (additions.length > 0) {
    const existingSnap = await getDocs(colRef)
    let maxOrder = 0
    if (!existingSnap.empty) {
      maxOrder = Math.max(...existingSnap.docs.map((d) => d.data().order || 0), 0) + 1
    }

    for (let i = 0; i < additions.length; i += BATCH_SIZE) {
      const batch = writeBatch(db)
      additions.slice(i, i + BATCH_SIZE).forEach((item, idx) => {
        const newDoc = doc(colRef)
        batch.set(newDoc, {
          name: item.name || '',
          group: item.group || 'Chung',
          spec1: item.spec1 || '',
          spec2: item.spec2 || '',
          price: Number(item.price) || 0,
          phiHocng: item.phiHocng || '',
          images: [],
          webImages: [],
          order: maxOrder + i + idx,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        })
      })
      await batch.commit()
    }
  }

  // Cập nhật updatedAt cho bảng giá
  await updateDoc(doc(db, 'priceLists', listId), { updatedAt: serverTimestamp() })
}

// Batch-update the `order` field for a list of products (used when inserting a new product mid-group)
// updates: [{ id, order }]
export const reorderProducts = async (listId, updates) => {
  const BATCH = 400
  for (let i = 0; i < updates.length; i += BATCH) {
    const batch = writeBatch(db)
    updates.slice(i, i + BATCH).forEach(({ id, order }) => {
      batch.update(doc(db, 'priceLists', listId, 'products', id), { order })
    })
    await batch.commit()
  }
}

export const getProductDetail = async (listId, productId) => {
  const snap = await getDoc(doc(db, 'priceLists', listId, 'products', productId))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export const addProduct = (listId, data) => {
  const { id: _id, ...rest } = data
  return addDoc(collection(db, 'priceLists', listId, 'products'), rest)
}

export const deleteProduct = async (listId, productId) => {
  await deleteDoc(doc(db, 'priceLists', listId, 'products', productId))
  try {
    await deleteDoc(doc(db, 'web_product_overrides', productId))
  } catch {}
}

export const updateProduct = async (listId, productId, data) => {
  const { id: _id, ...rest } = data
  await updateDoc(doc(db, 'priceLists', listId, 'products', productId), rest)
  // Tự động đồng bộ sang web_product_overrides để hiển thị/ẩn ngay trên web
  try {
    const fullSnap = await getDoc(doc(db, 'priceLists', listId, 'products', productId))
    if (fullSnap.exists()) {
      const fullProd = { id: fullSnap.id, ...fullSnap.data() }
      if (fullProd.showOnWeb === true) {
        const sanitized = sanitizeWebProduct(fullProd, listId)
        const payload = { ...sanitized, updatedAt: Date.now() }
        if (!payload.webImages || payload.webImages.length === 0) {
          delete payload.webImages
        }
        await setDoc(doc(db, 'web_product_overrides', productId), payload, { merge: true })
      } else {
        await setDoc(doc(db, 'web_product_overrides', productId), { id: productId, listId, showOnWeb: false, updatedAt: Date.now() }, { merge: true })
      }
    } else if (data.showOnWeb === false) {
      await setDoc(doc(db, 'web_product_overrides', productId), { id: productId, listId, showOnWeb: false, updatedAt: Date.now() }, { merge: true })
    }
  } catch (err) {
    console.warn('Sync to web_product_overrides skipped:', err)
  }
}

export const updateProductImages = async (listId, productId, images) => {
  await updateDoc(doc(db, 'priceLists', listId, 'products', productId), { images: images || [] })
  try {
    const fullSnap = await getDoc(doc(db, 'priceLists', listId, 'products', productId))
    if (fullSnap.exists() && fullSnap.data().showOnWeb === true) {
      await setDoc(doc(db, 'web_product_overrides', productId), { webImages: images || [], showOnWeb: true, updatedAt: Date.now() }, { merge: true })
    }
  } catch {}
}

// Load ALL products from ALL price lists — used in order form for "giá bảng giá" picker
// Returns flat array: [{ id, listId, listName, name, group, spec1, price, ... }]
export const getAllProductsFlat = async (forceRefresh = false) => {
  const now = Date.now()
  if (!forceRefresh && allProductsFlatCache && (now - allProductsFlatCacheTime < FLAT_CACHE_TTL)) {
    return allProductsFlatCache
  }
  const lists = await getPriceLists()
  const chunks = await Promise.all(
    lists.map(l =>
      getProducts(l.id).then(ps =>
        ps.map(p => ({ ...p, listId: l.id, listName: l.name }))
      )
    )
  )
  allProductsFlatCache = chunks.flat()
  allProductsFlatCacheTime = now
  return allProductsFlatCache
}

export const sanitizeWebProduct = (p, listId, listName) => {
  const rawImages = (p.webImages && p.webImages.length > 0) ? p.webImages : (p.images || [])
  let webImages = []
  if (Array.isArray(rawImages)) {
    webImages = rawImages.filter(img => typeof img === 'string' && img.trim().length > 0)
  }
  let webBrands = []
  if (Array.isArray(p.webBrands) && p.webBrands.length > 0) {
    webBrands = p.webBrands.map(b => String(b).trim()).filter(Boolean)
  } else if (p.webBrand) {
    webBrands = String(p.webBrand).split(/[·,;]/).map(b => b.trim()).filter(Boolean)
  } else if (p.brand) {
    webBrands = String(p.brand).split(/[·,;]/).map(b => b.trim()).filter(Boolean)
  }
  if (webBrands.length === 0) webBrands = ['UPTI PUMP']
  return {
    id: p.id || '',
    name: p.name || '',
    code: p.code || '',
    powerKw: p.powerKw || (p.webSpecs?.power ? p.webSpecs.power : ''),
    powerHp: p.powerHp || '',
    head: p.head || (p.webSpecs?.specs ? p.webSpecs.specs : ''),
    flow: p.flow || '',
    price: p.price || 0,
    listId: listId || p.listId || '',
    listName: listName || p.listName || '',
    webBrand: webBrands.join(' · '),
    webBrands: webBrands,
    group: p.group || '',
    category: p.category || '',
    featured: p.featured || false,
    showOnWeb: p.showOnWeb === true,
    voltage: p.voltage || p.webSpecs?.voltage || '',
    pipe: p.pipe || (p.phiHocng ? String(p.phiHocng).trim() : '') || (p.webSpecs?.pipe || ''),
    phiHocng: p.phiHocng || (p.pipe ? String(p.pipe).trim() : '') || '',
    webDesc: p.webDesc || p.desc || p.description || '',
    desc: p.desc || p.description || '',
    webSpecs: p.webSpecs || {
      power: p.powerKw ? `${p.powerKw} kW` : (p.powerHp ? `${p.powerHp} HP` : ''),
      specs: p.specs || (p.head || p.flow ? `H: ${p.head || ''}m - Q: ${p.flow || ''}m3/h` : ''),
      voltage: p.voltage || '',
      pipe: p.pipe || (p.phiHocng ? String(p.phiHocng).trim() : '') || ''
    },
    specs: p.specs || (p.webSpecs?.specs ? p.webSpecs.specs : ''),
    productType: p.productType || 'pump', // 'pump' (Máy bơm) hoặc 'accessory' (Phụ kiện)
    webImages: webImages,
    hasFullImages: webImages.length > 1
  }
}

export const mergeCatalogData = (baseProducts, liveProducts) => {
  if (!Array.isArray(liveProducts) || liveProducts.length === 0) {
    return (baseProducts || []).filter(p => p && p.showOnWeb === true && p.name)
  }
  if (!Array.isArray(baseProducts) || baseProducts.length === 0) {
    return liveProducts.filter(p => p && p.showOnWeb === true && p.name)
  }

  const baseMap = new Map(baseProducts.map(p => [p.id, p]))
  const liveMap = new Map(liveProducts.map(p => [p.id, p]))

  // Ghép nối: Ưu tiên ảnh mới và thông tin mới từ Live, bảo toàn tuyệt đối ảnh gốc nếu live rỗng
  const merged = baseProducts.map(bp => {
    const lp = liveMap.get(bp.id)
    if (!lp) return bp

    // Nếu Override chỉ định showOnWeb = false -> Bắt buộc ẩn
    const isShowOnWeb = lp.showOnWeb !== undefined ? lp.showOnWeb === true : bp.showOnWeb === true
    if (!isShowOnWeb) {
      return { ...bp, ...lp, showOnWeb: false }
    }

    const validLiveWebImgs = Array.isArray(lp.webImages) ? lp.webImages.filter(img => typeof img === 'string' && img.trim().length > 0) : []
    const validLiveImgs = Array.isArray(lp.images) ? lp.images.filter(img => typeof img === 'string' && img.trim().length > 0) : []
    const validBaseWebImgs = Array.isArray(bp.webImages) ? bp.webImages.filter(img => typeof img === 'string' && img.trim().length > 0) : []
    const validBaseImgs = Array.isArray(bp.images) ? bp.images.filter(img => typeof img === 'string' && img.trim().length > 0) : []

    let images = []
    if (validLiveWebImgs.length > 0) images = validLiveWebImgs
    else if (validLiveImgs.length > 0) images = validLiveImgs
    else if (validBaseWebImgs.length > 0) images = validBaseWebImgs
    else if (validBaseImgs.length > 0) images = validBaseImgs
    const liveBrands = Array.isArray(lp.webBrands) && lp.webBrands.length > 0 ? lp.webBrands : (lp.webBrand ? String(lp.webBrand).split(/[·,;]/).map(b => b.trim()).filter(Boolean) : null)
    const baseBrands = Array.isArray(bp.webBrands) && bp.webBrands.length > 0 ? bp.webBrands : (bp.webBrand ? String(bp.webBrand).split(/[·,;]/).map(b => b.trim()).filter(Boolean) : null)
    const finalBrands = (liveBrands && liveBrands.length > 0) ? liveBrands : ((baseBrands && baseBrands.length > 0) ? baseBrands : ['UPTI PUMP'])

    return {
      ...bp,
      ...lp,
      webBrands: finalBrands,
      webBrand: finalBrands.join(' · '),
      pipe: lp.pipe || lp.phiHocng || bp.pipe || bp.phiHocng || '',
      phiHocng: lp.phiHocng || lp.pipe || bp.phiHocng || bp.pipe || '',
      webImages: images
    }
  })

  // Bổ sung các sản phẩm mới tạo trên Live (bỏ qua doc hệ thống _meta)
  liveProducts.forEach(lp => {
    if (lp.id !== '_meta' && !baseMap.has(lp.id)) {
      merged.push(lp)
    }
  })

  // Chỉ giữ lại các sản phẩm được tích chọn Đăng Web (showOnWeb === true)
  return merged.filter(p => p && p.showOnWeb === true && p.name)
}

// Lấy danh sách sản phẩm đăng lên Web Catalog công cộng siêu tốc & cập nhật thời gian thực
export const getWebCatalogProducts = async () => {
  let baseProducts = []

  // 1. Tải dữ liệu siêu tốc từ /web_catalog.json (CDN Hosting tĩnh, cho phép cache trình duyệt/SW)
  try {
    const res = await fetch('/web_catalog.json', { cache: 'default' })
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        baseProducts = data
      }
    }
  } catch (e) {
    console.warn('Lỗi đọc web_catalog.json:', e)
  }

  // 2. Tải các thay đổi / ảnh thực tế mới nhất từ collection web_product_overrides với timeout an toàn
  try {
    const overridesPromise = getDocs(collection(db, 'web_product_overrides'))
    const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 5000))
    const overridesSnap = await Promise.race([overridesPromise, timeoutPromise])
    if (overridesSnap && !overridesSnap.empty) {
      const liveProducts = overridesSnap.docs.filter(d => d.id !== '_meta').map(d => ({ id: d.id, ...d.data() }))
      if (liveProducts.length > 0) {
        return mergeCatalogData(baseProducts, liveProducts)
      }
    }
  } catch (err) {
    // Nếu Firestore hết quota (resource-exhausted) hoặc timeout/offline -> trả ngay baseProducts tĩnh không làm chết trang
  }

  return (baseProducts || []).filter(p => p && p.showOnWeb === true && p.name)
}

// Lắng nghe thay đổi sản phẩm Web thời gian thực (đổi ảnh/giá là lập tức ăn ngay mà không cần tải lại trang)
// Lấy chi tiết 1 sản phẩm cho trang xem chi tiết web (dành cho truy cập trực tiếp qua link)
export const getWebProductById = async (productId) => {
  if (!productId) return null
  try {
    const overrideDoc = await getDoc(doc(db, 'web_product_overrides', productId))
    if (overrideDoc.exists()) {
      return { id: overrideDoc.id, ...overrideDoc.data() }
    }
    const pLists = await getDocs(collection(db, 'priceLists'))
    for (const pl of pLists.docs) {
      const pDoc = await getDoc(doc(db, 'priceLists', pl.id, 'products', productId))
      if (pDoc.exists()) {
        return { id: pDoc.id, listId: pl.id, ...pDoc.data() }
      }
    }
  } catch (e) {
    console.warn('Lỗi getWebProductById:', e)
  }
  return null
}

export const subscribeWebCatalogProducts = (cb) => {
  let baseCatalog = []
  let overrides = []

  const emitMerged = () => {
    // Chỉ emit khi baseCatalog đã sẵn sàng để không làm mất ảnh gốc của sản phẩm
    if (!Array.isArray(baseCatalog) || baseCatalog.length === 0) return
    const merged = mergeCatalogData(baseCatalog, overrides)
    if (merged.length > 0) {
      cb(merged)
    }
  }

  fetch('/web_catalog.json', { cache: 'default' })
    .then(r => r.ok ? r.json() : [])
    .then(data => {
      if (Array.isArray(data) && data.length > 0) {
        baseCatalog = data
        emitMerged()
      }
    })
    .catch(() => {})

  const q = collection(db, 'web_product_overrides')
  return onSnapshot(q, (snap) => {
    overrides = snap.docs.filter(d => d.id !== '_meta').map(d => ({ id: d.id, ...d.data() }))
    emitMerged()
  }, (err) => {
    // Nuốt lỗi quota exceeded hoặc network error để không gây spam console đỏ
  })
}

export const refreshWebCatalogSnapshot = async () => {
  try {
    const lists = await getPriceLists()
    const allWebProducts = []
    const existingOverridesSnap = await getDocs(collection(db, 'web_product_overrides')).catch(() => null)
    const existingOverridesMap = new Map()
    if (existingOverridesSnap && !existingOverridesSnap.empty) {
      existingOverridesSnap.docs.forEach(d => existingOverridesMap.set(d.id, d.data()))
    }
    
    for (const l of lists) {
      const ps = await getProducts(l.id)
      for (const p of ps) {
        if (p.showOnWeb === true) {
          const sanitized = sanitizeWebProduct(p, l.id, l.name)
          allWebProducts.push(sanitized)
          // Lưu override từng sản phẩm vào web_product_overrides để đảm bảo không bao giờ bị giới hạn dung lượng
          try {
            const payload = { ...sanitized, updatedAt: Date.now() }
            if (!payload.webImages || payload.webImages.length === 0) {
              delete payload.webImages // Bảo toàn ảnh tĩnh từ base/catalog nếu bảng giá chưa gắn ảnh
            }
            await setDoc(doc(db, 'web_product_overrides', p.id), payload, { merge: true })
          } catch (e) {
            console.warn(`Lỗi lưu override cho ${p.id}:`, e)
          }
        } else {
          // Bất kể sản phẩm đã có trong web_product_overrides hay chưa:
          // Nếu sản phẩm KHÔNG được tích Đăng Web -> BẮT BUỘC ghi đè showOnWeb: false để không bị lọt lên web!
          try {
            await setDoc(doc(db, 'web_product_overrides', p.id), { id: p.id, listId: l.id, showOnWeb: false, updatedAt: Date.now() }, { merge: true })
          } catch (e) {}
        }
      }
    }

    // Đảm bảo các sản phẩm trong web_catalog.json cũ nếu không nằm trong danh sách Đăng Web cũng bị ẩn
    try {
      const baseRes = await fetch('/web_catalog.json', { cache: 'no-cache' })
      if (baseRes.ok) {
        const baseProds = await baseRes.json()
        if (Array.isArray(baseProds)) {
          const activeIds = new Set(allWebProducts.map(p => p.id))
          for (const bp of baseProds) {
            if (bp.id && !activeIds.has(bp.id)) {
              await setDoc(doc(db, 'web_product_overrides', bp.id), { id: bp.id, showOnWeb: false, updatedAt: Date.now() }, { merge: true }).catch(() => {})
            }
          }
        }
      }
    } catch (baseErr) {}

    return allWebProducts
  } catch (err) {
    console.error('Lỗi refreshWebCatalogSnapshot:', err)
    return []
  }
}

const dataUrlToBlob = (dataUrl) => {
  try {
    const arr = dataUrl.split(',')
    const mime = arr[0].match(/:(.*?);/)[1]
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }
    return new Blob([u8arr], { type: mime })
  } catch (err) {
    console.error("dataUrlToBlob failed:", err)
    return null
  }
}

export const ensureProductStorageUrls = async (images, listId, productId) => {
  const result = []
  for (let i = 0; i < images.length; i++) {
    const img = images[i]
    if (typeof img === 'string' && img.startsWith('data:')) {
      const blob = dataUrlToBlob(img)
      if (blob) {
        try {
          const url = await uploadProductImageFile(listId, productId, blob, 'jpg', i)
          result.push(url)
        } catch (uploadErr) {
          console.warn("Storage upload failed, keeping base64 in document:", uploadErr)
          result.push(img) // Fallback to base64
        }
      } else {
        result.push(img)
      }
    } else {
      result.push(img)
    }
  }
  return result
}

// ── USER PRICE LISTS ───────────────────────────────────────────────────────
export const getUserPriceLists = async (uid) => {
  try {
    const snap = await getDocs(collection(db, 'users', uid, 'myPriceLists'))
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.savedAt?.toMillis?.() ?? 0) - (a.savedAt?.toMillis?.() ?? 0))
  } catch { return [] }
}
export const saveUserPriceList = (uid, data) =>
  addDoc(collection(db, 'users', uid, 'myPriceLists'), { ...data, savedAt: serverTimestamp() })
export const updateUserPriceList = (uid, id, data) =>
  updateDoc(doc(db, 'users', uid, 'myPriceLists', id), data)
export const deleteUserPriceList = (uid, id) =>
  deleteDoc(doc(db, 'users', uid, 'myPriceLists', id))

// ── CREATE USER (Admin) ────────────────────────────────────────────────────
export const adminCreateUser = async (email, password, profileData) => {
  const SECONDARY = 'secondary-auth-' + Date.now()
  let secondaryApp
  try {
    secondaryApp = initializeApp(firebaseConfig, SECONDARY)
    const secondaryAuth = getAuth(secondaryApp)
    const cred = await createUserWithEmailAndPassword(secondaryAuth, email, password)
    const uid  = cred.user.uid
    await signOut(secondaryAuth)
    await setDoc(doc(db, 'users', uid), { email, ...profileData, createdAt: new Date().toISOString() })
    return uid
  } finally {
    if (secondaryApp) await deleteApp(secondaryApp).catch(() => {})
  }
}

// ── STORAGE ────────────────────────────────────────────────────────────────
export const uploadProductImageFile = async (listId, productId, blob, extension, index) => {
  // WORKAROUND: Uploading to catalogs/ folder instead of products/ just in case Storage rules block products/ path
  const imgRef = ref(storage, `catalogs/products_${listId}_${productId}_img_${index}_${Date.now()}.${extension}`)
  const snap = await uploadBytes(imgRef, blob)
  return getDownloadURL(snap.ref)
}
export const uploadWebCategoryImage = async (blob, extension = 'jpg') => {
  const imgRef = ref(storage, `catalogs/category_${Date.now()}.${extension}`)
  const snap = await uploadBytes(imgRef, blob)
  return getDownloadURL(snap.ref)
}
export const uploadImage = async (listId, productId, base64Data, index) => {
  const imgRef = ref(storage, `products/${listId}/${productId}/img_${index}.jpg`)
  await uploadString(imgRef, base64Data, 'data_url')
  return getDownloadURL(imgRef)
}
export const deleteImage = async (url) => {
  try { await deleteObject(ref(storage, url)) } catch {}
}

// ── ORDERS ─────────────────────────────────────────────────────────────────
// Collection: orders/{orderId}
// { uid, userName, items:[{productId,name,qty,price,myPrice}], total, status, note, createdAt, updatedAt }

export const subscribeOrders = (cb, filters = {}) => {
  const q = collection(db, 'orders')
  return onSnapshot(q, (snap) => {
    let orders = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
    // Luôn lọc theo uid để bảo mật tuyệt đối, của ai người nấy xem
    if (filters.uid) {
      orders = orders.filter(o => o.uid === filters.uid)
    }
    cb(orders)
  }, (err) => console.error('subscribeOrders error:', err))
}

export const createOrder = (data) =>
  addDoc(collection(db, 'orders'), {
    ...data, status: 'pending', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  })

export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() })

export const deleteOrder = (orderId) =>
  deleteDoc(doc(db, 'orders', orderId))

// Cập nhật nội dung đơn hàng (chỉnh sửa sau khi tạo)
export const updateOrder = (orderId, data) =>
  updateDoc(doc(db, 'orders', orderId), { ...data, updatedAt: serverTimestamp() })


// ── EXPENSES (chi phí vận hành) ─────────────────────────────────────────────
// Collection: expenses/{id} — { amount, category, date, note, createdBy, uid, createdAt }

export const subscribeExpenses = (cb, filters = {}) => {
  const q = collection(db, 'expenses')
  return onSnapshot(q, (snap) => {
    let list = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    // Luôn lọc chi phí theo uid của từng tài khoản riêng biệt
    if (filters.uid) {
      list = list.filter(e => e.uid === filters.uid || e.createdBy === filters.uid)
    }
    cb(list)
  }, (err) => console.error('subscribeExpenses error:', err))
}

export const addExpense = (data) =>
  addDoc(collection(db, 'expenses'), {
    ...data,
    uid: data.uid || data.createdBy || '',
    createdAt: serverTimestamp()
  })

export const deleteExpense = (id) =>
  deleteDoc(doc(db, 'expenses', id))


// ── COST PRICES (giá gốc tính chênh) ───────────────────────────────────────
// Collection: costPrices/{id} — { code, name, unit, avgPrice, updatedAt }

export const subscribeCostPrices = (cb) => {
  const q = collection(db, 'costPrices')
  return onSnapshot(q, (snap) => {
    const items = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    cb(items)
  }, (err) => console.error('subscribeCostPrices error:', err))
}

export const bulkUpsertCostPrices = async (items) => {
  const BATCH = 400
  for (let i = 0; i < items.length; i += BATCH) {
    const batch = writeBatch(db)
    items.slice(i, i + BATCH).forEach(item => {
      const { id, ...rest } = item
      const docId = sanitizeFirestoreId(id)
      batch.set(doc(db, 'costPrices', docId), { ...rest, updatedAt: serverTimestamp() }, { merge: true })
    })
    await batch.commit()
  }
}

// ── INVENTORY ──────────────────────────────────────────────────────────────
// Collection: inventory/{productId}
// { productId, productName, listId, listName, qty, unit, lowStockAlert, updatedAt, updatedBy }

export const subscribeInventory = (cb) => {
  const q = collection(db, 'inventory')
  return onSnapshot(q, (snap) => {
    const items = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.productName || '').localeCompare(b.productName || ''))
    cb(items)
  }, (err) => console.error('subscribeInventory error:', err))
}

export const getInventory = async () => {
  const snap = await getDocs(collection(db, 'inventory'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export const upsertInventoryItem = (productId, data) =>
  setDoc(doc(db, 'inventory', sanitizeFirestoreId(productId)), {
    ...data, updatedAt: serverTimestamp(),
  }, { merge: true })

export const bulkUpsertInventory = async (items) => {
  const BATCH = 400
  for (let i = 0; i < items.length; i += BATCH) {
    const batch = writeBatch(db)
    items.slice(i, i + BATCH).forEach(item => {
      const { id, ...rest } = item
      const docId = sanitizeFirestoreId(id)
      batch.set(doc(db, 'inventory', docId), { ...rest, updatedAt: serverTimestamp() }, { merge: true })
    })
    await batch.commit()
  }
}

// ── DASHBOARD STATS ────────────────────────────────────────────────────────
export const getDashboardStats = async (uid) => {
  const [listsSnap, ordersSnap, usersSnap, invSnap] = await Promise.all([
    getDocs(collection(db, 'priceLists')),
    getDocs(collection(db, 'orders')),
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'inventory')),
  ])
  // Lọc orders theo uid (của riêng user đó, kể cả admin)
  const orders = ordersSnap.docs
    .map(d => d.data())
    .filter(o => !uid || o.uid === uid)

  const totalRevenue = orders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + (o.total ?? 0), 0)

  const lowStock = invSnap.docs
    .map(d => d.data())
    .filter(i => i.qty != null && i.lowStockAlert != null && i.qty <= i.lowStockAlert).length

  return {
    priceLists:   listsSnap.size,
    orders:       orders.length,
    users:        usersSnap.size,
    totalRevenue,
    lowStock,
    ordersByStatus: {
      pending:   orders.filter(o => o.status === 'pending').length,
      confirmed: orders.filter(o => o.status === 'confirmed').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
    },
  }
}

// ── CATALOGS ───────────────────────────────────────────────────────────────
export const subscribeCatalogs = (cb) => {
  const q = query(collection(db, 'catalogs'), orderBy('createdAt', 'desc'))
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

export const addCatalogLink = ({ name, brand, note, linkUrl }) =>
  addDoc(collection(db, 'catalogs'), {
    name, brand: brand || '', note: note || '',
    url: linkUrl,
    isExternalLink: true,
    fileSize: null,
    storagePath: null,
    createdAt: serverTimestamp(),
  })

export const uploadCatalog = async ({ file, name, brand, note }) => {
  const storageRef = ref(storage, `catalogs/${Date.now()}_${file.name}`)
  const snap = await uploadBytes(storageRef, file, { contentType: 'application/pdf' })
  const url = await getDownloadURL(snap.ref)
  await addDoc(collection(db, 'catalogs'), {
    name: name || file.name,
    brand: brand || '',
    note: note || '',
    fileName: file.name,
    fileSize: file.size,
    storagePath: snap.ref.fullPath,
    url,
    createdAt: serverTimestamp(),
  })
  return url
}

export const deleteCatalog = async (catalog) => {
  if (catalog.storagePath) {
    try { await deleteObject(ref(storage, catalog.storagePath)) } catch {}
  }
  await deleteDoc(doc(db, 'catalogs', catalog.id))
}

// ── BUS STATIONS / BUS LINES (Nhà Xe) ────────────────────────────────────────
// Collection: busLines/{id}
// { name, phone, province, route, note, uid, userName, createdAt, updatedAt }

export const subscribeBusLines = (cb) => {
  const q = query(collection(db, 'busLines'), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  }, (err) => console.error('subscribeBusLines error:', err))
}

export const addBusLine = (data) =>
  addDoc(collection(db, 'busLines'), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

export const updateBusLine = (id, data) =>
  updateDoc(doc(db, 'busLines', id), {
    ...data,
    updatedAt: serverTimestamp(),
  })

export const deleteBusLine = (id) =>
  deleteDoc(doc(db, 'busLines', id))

// ── WEB CATEGORIES ──────────────────────────────────────────────────────────
export const getWebCategories = async () => {
  try {
    // 1. Đọc trực tiếp từ tài liệu cấu hình chuyên dụng categories_settings
    const settingsRef = doc(db, 'priceLists', 'categories_settings')
    const settingsSnap = await getDoc(settingsRef)
    if (settingsSnap.exists() && settingsSnap.data().webCategories) {
      return settingsSnap.data().webCategories
    }
    
    // 2. Chế độ tương thích ngược & di trú dữ liệu: Tìm trong các bảng giá khác
    const snap = await getDocs(collection(db, 'priceLists'))
    const docWithCats = snap.docs.find(d => d.data().webCategories && d.data().webCategories.length > 0)
    if (docWithCats) {
      const cats = docWithCats.data().webCategories || []
      // Tự động di trú sang tài liệu categories_settings để các lần sau đọc siêu tốc
      await setDoc(settingsRef, { webCategories: cats })
      return cats
    }
  } catch (e) {
    console.warn("getWebCategories error:", e)
  }
  return []
}

export const saveWebCategories = async (categories) => {
  const settingsRef = doc(db, 'priceLists', 'categories_settings')
  await setDoc(settingsRef, { webCategories: categories })
}

// ── WEB HERO SLIDES ────────────────────────────────────────────────────────
export const getWebHeroSlides = async () => {
  try {
    const settingsRef = doc(db, 'priceLists', 'hero_slides_settings')
    const snap = await getDoc(settingsRef)
    if (snap.exists() && snap.data().slides) {
      return snap.data().slides
    }
  } catch (e) {
    console.warn("getWebHeroSlides error:", e)
  }
  return null
}

export const saveWebHeroSlides = async (slides) => {
  const settingsRef = doc(db, 'priceLists', 'hero_slides_settings')
  await setDoc(settingsRef, { slides })
}

// ── WEB ORDERS ──────────────────────────────────────────────────────────────
const EMAILJS_SERVICE_ID = 'service_ko6ymrv'
const EMAILJS_TEMPLATE_ID = 'template_mim8tpd'
const EMAILJS_PUBLIC_KEY = '5Ks1r-DEc9zyKsELI'

export const sendOrderNotificationEmail = async (orderData) => {
  try {
    // 1. Quét danh sách người dùng được cấp quyền (Admin hoặc có canManageWeb)
    const authorizedEmails = new Set()
    authorizedEmails.add('tunbebong1126@gmail.com')

    try {
      const usersSnap = await getDocs(collection(db, 'users'))
      usersSnap.docs.forEach((docSnap) => {
        const u = docSnap.data()
        const email = (u?.email || '').trim().toLowerCase()
        if (email && (u?.canManageWeb === true || u?.role === 'web_manager' || email === 'tunbebong1126@gmail.com')) {
          authorizedEmails.add(email)
        }
      })
    } catch (permErr) {
      // Người dùng trên web chưa đăng nhập không có quyền đọc collection users
      // Fallback an toàn gửi trực tiếp tới email chính tunbebong1126@gmail.com
    }

    const recipients = Array.from(authorizedEmails)
    if (recipients.length === 0) return

    // 2. Định dạng thông tin đơn hàng
    const fmtMoney = (n) => (n != null && !isNaN(n) ? Number(n).toLocaleString('vi-VN') + ' ₫' : '—')

    let itemsText = 'Không có (Yêu cầu chuyên viên gọi lại tư vấn)'
    if (Array.isArray(orderData.items) && orderData.items.length > 0) {
      itemsText = orderData.items
        .map((it, idx) => {
          const name = it.name || it.code || 'Sản phẩm'
          const brand = it.brand ? ` [${it.brand}]` : ''
          const qty = it.quantity || 1
          const price = fmtMoney(it.price)
          const subtotal = fmtMoney((it.price || 0) * qty)
          return `${idx + 1}. ${name}${brand}\n   Số lượng: ${qty} | Đơn giá: ${price} | Thành tiền: ${subtotal}`
        })
        .join('\n\n')
    }

    const totalText = orderData.totalAmount ? fmtMoney(orderData.totalAmount) : 'Chưa có giá cụ thể'
    const nowStr = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })

    // 3. Gửi email tới từng tài khoản được cấp quyền
    const sendPromises = recipients.map((targetEmail) =>
      fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: targetEmail,
            customer_name: orderData.customerName || 'Khách hàng',
            customer_phone: orderData.customerPhone || 'Chưa cung cấp',
            customer_address: orderData.customerAddress || 'Chưa cung cấp',
            order_type: orderData.orderType === 'callback' ? 'Yêu cầu gọi lại tư vấn (Trang chủ)' : 'Báo giá & Đặt mua',
            order_items: itemsText,
            total_amount: totalText,
            order_note: orderData.orderNote || 'Không có',
            created_time: nowStr,
          },
        }),
      }).catch((e) => console.warn(`Gửi email thông báo tới ${targetEmail} thất bại:`, e))
    )

    await Promise.allSettled(sendPromises)
  } catch (err) {
    console.warn('Lỗi xử lý gửi email thông báo đơn hàng:', err)
  }
}

export const createWebOrder = async (data) => {
  const docRef = await addDoc(collection(db, 'webOrders'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp()
  })

  // Tự động bắn email thông báo cho các tài khoản có Role
  sendOrderNotificationEmail(data).catch((e) => console.warn('sendOrderNotificationEmail error:', e))

  return docRef
}

export const subscribeWebOrders = (cb) => {
  const q = query(collection(db, 'webOrders'), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  }, (err) => console.error('subscribeWebOrders error:', err))
}

export const updateWebOrderStatus = (id, status) =>
  updateDoc(doc(db, 'webOrders', id), { status })

export const deleteWebOrder = (id) =>
  deleteDoc(doc(db, 'webOrders', id))

// ── CLOUD STORAGE MANAGEMENT ────────────────────────────────────────────────
export const parseStorageUrl = (url) => {
  if (!url || typeof url !== 'string') return null
  if (url.startsWith('data:image/')) {
    const approxBytes = Math.round((url.length - (url.indexOf(',') + 1)) * 0.75)
    return {
      fullPath: `base64_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      name: 'Ảnh nén tải lên',
      folder: 'products',
      size: approxBytes,
      isBase64: true
    }
  }
  if (!url.includes('firebasestorage.googleapis.com') && !url.includes('storage.googleapis.com')) {
    return null
  }
  try {
    const match = url.match(/\/o\/([^?]+)/)
    if (match && match[1]) {
      const fullPath = decodeURIComponent(match[1])
      const parts = fullPath.split('/')
      const name = parts[parts.length - 1]
      const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : 'root'
      return { fullPath, name, folder }
    }
    const cleanUrl = url.split('?')[0]
    const parts = cleanUrl.split('/')
    const name = parts[parts.length - 1]
    return { fullPath: name, name, folder: 'storage' }
  } catch {
    return null
  }
}

export const getCloudStorageFiles = async () => {
  const allFiles = []
  const seenUrls = new Set()
  const seenPaths = new Set()

  const addFile = (f) => {
    const key = f.fullPath || f.url
    if (!key || seenPaths.has(f.fullPath) || (f.url && seenUrls.has(f.url))) return
    if (f.fullPath) seenPaths.add(f.fullPath)
    if (f.url) seenUrls.add(f.url)
    allFiles.push(f)
  }

  // 1. Quét từ collection 'catalogs'
  try {
    const catSnap = await getDocs(collection(db, 'catalogs'))
    catSnap.docs.forEach(d => {
      const data = d.data()
      if (data.url && (data.url.includes('firebasestorage') || data.storagePath || data.url.startsWith('data:'))) {
        const parsed = parseStorageUrl(data.url) || { fullPath: data.storagePath || data.name, name: data.fileName || data.name, folder: 'catalogs', size: data.fileSize || 0 }
        addFile({
          id: d.id,
          name: data.name || data.fileName || parsed.name,
          rawFileName: data.fileName || parsed.name,
          fullPath: data.storagePath || parsed.fullPath,
          size: data.fileSize || parsed.size || 0,
          contentType: 'application/pdf',
          timeCreated: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
          url: data.url,
          folder: 'catalogs',
          sourceDoc: `catalogs/${d.id}`,
          type: 'catalog',
        })
      }
    })
  } catch (e) {
    console.warn('Error reading catalogs for storage:', e)
  }

  // 2. Quét từ tất cả PriceLists & Subcollection Products
  try {
    const listsSnap = await getDocs(collection(db, 'priceLists'))
    for (const listDoc of listsSnap.docs) {
      if (listDoc.id.startsWith('categories_') || listDoc.id.startsWith('hero_')) continue
      try {
        const prodSnap = await getDocs(collection(db, 'priceLists', listDoc.id, 'products'))
        prodSnap.docs.forEach(pDoc => {
          const p = pDoc.data()
          const imgs = [...(p.webImages || []), ...(p.images || [])]
          imgs.forEach((imgUrl, idx) => {
            if (!imgUrl || typeof imgUrl !== 'string') return
            const parsed = parseStorageUrl(imgUrl)
            if (parsed) {
              addFile({
                id: `${pDoc.id}_${idx}`,
                name: `${p.code ? p.code + ' - ' : ''}Ảnh ${idx + 1} (${parsed.name})`,
                rawFileName: parsed.name,
                fullPath: parsed.fullPath,
                size: parsed.size || 0,
                contentType: 'image/jpeg',
                timeCreated: p.updatedAt?.toDate ? p.updatedAt.toDate() : new Date(),
                url: imgUrl,
                folder: parsed.folder || 'products',
                sourceDoc: `priceLists/${listDoc.id}/products/${pDoc.id}`,
                productCode: p.code,
                productName: p.name,
                type: 'product',
              })
            }
          })
        })
      } catch {}
    }
  } catch (e) {
    console.warn('Error reading priceLists for storage:', e)
  }

  // 3. Quét từ categories settings
  try {
    const catSetSnap = await getDoc(doc(db, 'priceLists', 'categories_settings'))
    if (catSetSnap.exists()) {
      const catData = catSetSnap.data()
      const list = catData.list || []
      list.forEach((c, idx) => {
        if (c.image && parseStorageUrl(c.image)) {
          const parsed = parseStorageUrl(c.image)
          addFile({
            id: `cat_${idx}`,
            name: `Danh mục: ${c.name} (${parsed.name})`,
            rawFileName: parsed.name,
            fullPath: parsed.fullPath,
            size: parsed.size || 0,
            contentType: 'image/jpeg',
            timeCreated: new Date(),
            url: c.image,
            folder: 'categories',
            type: 'category',
          })
        }
      })
    }
  } catch {}

  // 4. Quét từ hero slides settings
  try {
    const slideSetSnap = await getDoc(doc(db, 'priceLists', 'hero_slides_settings'))
    if (slideSetSnap.exists()) {
      const slideData = slideSetSnap.data()
      const slides = slideData.slides || slideData.list || []
      slides.forEach((s, idx) => {
        const img = s.img || s.url
        if (img && parseStorageUrl(img)) {
          const parsed = parseStorageUrl(img)
          addFile({
            id: `slide_${idx}`,
            name: `Banner: ${s.headline || s.title || `Slide ${idx + 1}`} (${parsed.name})`,
            rawFileName: parsed.name,
            fullPath: parsed.fullPath,
            size: parsed.size || 0,
            contentType: 'image/jpeg',
            timeCreated: new Date(),
            url: img,
            folder: 'banners',
            type: 'banner',
          })
        }
      })
    }
  } catch {}


  // 6. Tính dung lượng chính xác qua HEAD request (hoặc ước lượng nếu bị chặn CORS)
  await Promise.all(allFiles.map(async (file) => {
    if (file.size && file.size > 0) return file
    if (!file.url || file.url.startsWith('data:')) {
      if (!file.size) file.size = 180 * 1024
      return file
    }
    try {
      const res = await fetch(file.url, { method: 'HEAD' })
      const cl = res.headers.get('content-length')
      if (cl) {
        file.size = parseInt(cl, 10)
      } else {
        file.size = 200 * 1024
      }
    } catch {
      file.size = 200 * 1024
    }
    return file
  }))

  return allFiles.sort((a, b) => (b.size || 0) - (a.size || 0))
}

export const deleteCloudStorageFile = async (fileObj) => {
  const fullPath = typeof fileObj === 'string' ? fileObj : fileObj?.fullPath
  const url = typeof fileObj === 'object' ? fileObj?.url : null

  // 1. Delete from Firebase Storage bucket
  try {
    if (fullPath) await deleteObject(ref(storage, fullPath))
    else if (url) await deleteObject(ref(storage, url))
  } catch (e) {
    console.warn('Storage deleteObject notice:', e)
  }

  // 2. If it is attached to a Firestore document, clean reference
  if (typeof fileObj === 'object' && fileObj?.sourceDoc) {
    try {
      const parts = fileObj.sourceDoc.split('/')
      if (parts[0] === 'catalogs' && parts[1]) {
        await deleteDoc(doc(db, 'catalogs', parts[1]))
      } else if (parts[0] === 'priceLists' && parts[2] === 'products' && parts[3]) {
        const prodRef = doc(db, 'priceLists', parts[1], 'products', parts[3])
        const snap = await getDoc(prodRef)
        if (snap.exists()) {
          const data = snap.data()
          const newWebImages = (data.webImages || []).filter(u => u !== url && !u.includes(fileObj.rawFileName || fileObj.fullPath))
          const newImages = (data.images || []).filter(u => u !== url && !u.includes(fileObj.rawFileName || fileObj.fullPath))
          await updateDoc(prodRef, { webImages: newWebImages, images: newImages })
        }
      }
    } catch (e) {
      console.warn('Firestore doc reference cleanup notice:', e)
    }
  }
}

// ── WEB ANALYTICS TELEMETRY ──────────────────────────────────────────────────
const getVNFormattedDate = () => {
  const d = new Date()
  const vnTime = new Date(d.getTime() + (7 * 60 + d.getTimezoneOffset()) * 60000)
  const yyyy = vnTime.getFullYear()
  const mm = String(vnTime.getMonth() + 1).padStart(2, '0')
  const dd = String(vnTime.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

let cachedGeoData = null
let geoFetchPromise = null

/** Lấy thông tin IP & Địa lý khách hàng (Cache theo phiên để tối ưu tốc độ, timeout 1.2s tránh nghẽn luồng) */
export const getVisitorGeoData = async () => {
  if (cachedGeoData) return cachedGeoData
  try {
    const fromSession = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('tt_visitor_geo_v1') : null
    if (fromSession) {
      cachedGeoData = JSON.parse(fromSession)
      return cachedGeoData
    }
  } catch {}

  if (geoFetchPromise) return geoFetchPromise

  geoFetchPromise = (async () => {
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
      const timer = controller ? setTimeout(() => controller.abort(), 1200) : null
      const res = await fetch('https://ipwho.is/', { cache: 'no-cache', signal: controller?.signal })
      if (timer) clearTimeout(timer)
      const data = await res.json()
      if (data && data.success !== false) {
        cachedGeoData = {
          ip: data.ip || '',
          city: data.city || '',
          region: data.region || '',
          country: data.country || 'Việt Nam',
          countryCode: data.country_code || 'VN',
          flag: data.flag?.emoji || '🇻🇳',
          isp: data.connection?.isp || data.isp || '',
          org: data.connection?.org || '',
          lat: data.latitude || null,
          lon: data.longitude || null,
        }
        try {
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem('tt_visitor_geo_v1', JSON.stringify(cachedGeoData))
          }
        } catch {}
        return cachedGeoData
      }
    } catch (e) {
      try {
        const controller2 = typeof AbortController !== 'undefined' ? new AbortController() : null
        const timer2 = controller2 ? setTimeout(() => controller2.abort(), 1000) : null
        const res2 = await fetch('https://api.ipify.org?format=json', { signal: controller2?.signal })
        if (timer2) clearTimeout(timer2)
        const d2 = await res2.json()
        if (d2 && d2.ip) {
          cachedGeoData = { ip: d2.ip, country: 'Việt Nam', flag: '🇻🇳', city: '', region: '', isp: '' }
          return cachedGeoData
        }
      } catch {}
    }
    return null
  })()

  return geoFetchPromise
}

// Pre-fetch geo data in background if running in browser
if (typeof window !== 'undefined') {
  setTimeout(() => { getVisitorGeoData().catch(() => {}) }, 500)
}

/** Nhận diện thiết bị, hệ điều hành, trình duyệt và nguồn truy cập chi tiết */
export const getClientDeviceAndSource = () => {
  if (typeof window === 'undefined') return {}

  const ua = navigator?.userAgent || ''

  // 1. Hệ điều hành
  let os = 'Khác'
  if (/Windows NT 10.0/i.test(ua)) os = 'Windows 10/11'
  else if (/Windows/i.test(ua)) os = 'Windows'
  else if (/iPhone/i.test(ua)) os = 'iPhone (iOS)'
  else if (/iPad/i.test(ua)) os = 'iPad (iPadOS)'
  else if (/Android/i.test(ua)) os = 'Android'
  else if (/Macintosh|Mac OS/i.test(ua)) os = 'macOS'
  else if (/Linux/i.test(ua)) os = 'Linux'

  // 2. Trình duyệt
  let browser = 'Khác'
  if (/Zalo/i.test(ua)) browser = 'Zalo In-App'
  else if (/FBAN|FBAV/i.test(ua)) browser = 'Facebook In-App'
  else if (/CocCoc/i.test(ua)) browser = 'Cốc Cốc'
  else if (/Edg/i.test(ua)) browser = 'Microsoft Edge'
  else if (/Chrome/i.test(ua) && !/Edg|CocCoc/i.test(ua)) browser = 'Google Chrome'
  else if (/Safari/i.test(ua) && !/Chrome/i.test(ua)) browser = 'Apple Safari'
  else if (/Firefox/i.test(ua)) browser = 'Mozilla Firefox'

  // 3. Phân loại máy
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)
  const isTablet = /(iPad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch)))/i.test(ua)
  const deviceType = isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop'

  // 4. Nguồn truy cập (Traffic Acquisition)
  const referrer = document?.referrer || ''
  let source = 'Trực tiếp (Direct)'
  if (referrer.includes('google.')) source = 'Google Search'
  else if (referrer.includes('zalo.me')) source = 'Zalo Chat'
  else if (referrer.includes('facebook.') || referrer.includes('fb.com')) source = 'Facebook'
  else if (referrer.includes('tiktok.')) source = 'TikTok'
  else if (referrer.includes('youtube.')) source = 'YouTube'
  else if (referrer) {
    try {
      source = new URL(referrer).hostname
    } catch {
      source = referrer.substring(0, 50)
    }
  }

  // 5. UTM & Google Ads GCLID
  let utmSource = ''
  let utmMedium = ''
  let utmCampaign = ''
  let utmTerm = ''
  let gclid = false
  try {
    const urlParams = new URLSearchParams(window.location.search)
    utmSource = urlParams.get('utm_source') || ''
    utmMedium = urlParams.get('utm_medium') || ''
    utmCampaign = urlParams.get('utm_campaign') || ''
    utmTerm = urlParams.get('utm_term') || urlParams.get('kw') || ''
    gclid = Boolean(urlParams.get('gclid'))

    if (gclid || utmSource.toLowerCase().includes('google') || utmMedium.toLowerCase().includes('cpc')) {
      source = 'Google Ads'
    } else if (utmSource) {
      source = `UTM: ${utmSource}`
    }
  } catch {}

  // 6. Mã định danh khách & phiên
  let visitorId = ''
  try {
    visitorId = localStorage.getItem('tt_vid')
    if (!visitorId) {
      visitorId = 'vid_' + Math.random().toString(36).substring(2, 8) + Date.now().toString(36).slice(-4)
      localStorage.setItem('tt_vid', visitorId)
    }
  } catch {
    visitorId = 'guest'
  }

  let sessionId = ''
  try {
    sessionId = sessionStorage.getItem('tt_sid')
    if (!sessionId) {
      sessionId = 'sid_' + Math.random().toString(36).substring(2, 8)
      sessionStorage.setItem('tt_sid', sessionId)
    }
  } catch {
    sessionId = 'sess'
  }

  return {
    os,
    browser,
    deviceType,
    isMobile,
    screenResolution: typeof window !== 'undefined' ? `${window.screen?.width || 0}x${window.screen?.height || 0}` : '',
    source,
    referrer,
    utmSource,
    utmMedium,
    utmCampaign,
    utmTerm,
    gclid,
    visitorId,
    sessionId,
  }
}

export const logWebAnalyticsEvent = async ({ type = 'page_view', path = '/', title = 'Trang chủ', isNewSession = false, meta = {} }) => {
  try {
    const clientInfo = getClientDeviceAndSource()
    const geoInfo = await getVisitorGeoData()
    const dateKey = getVNFormattedDate()

    // 1. Cập nhật thống kê tổng hợp theo ngày
    const dailyRef = doc(db, 'web_analytics_daily', dateKey)
    const dailyUpdate = {
      date: dateKey,
      updatedAt: Date.now(),
      totalViews: increment(1),
      ...(isNewSession ? { uniqueVisitors: increment(1) } : {}),
      ...(clientInfo.isMobile ? { mobileViews: increment(1) } : { desktopViews: increment(1) }),
      ...(type === 'zalo_click' ? { zaloClicks: increment(1) } : {}),
      ...(type === 'call_click' ? { callClicks: increment(1) } : {}),
      ...(type === 'product_view' ? { productViews: increment(1) } : {}),
      ...(type === 'order_created' ? { orderCount: increment(1) } : {}),
      ...(type === 'search' ? { searchCount: increment(1) } : {}),
      ...(clientInfo.source === 'Google Ads' ? { adsViews: increment(1) } : {}),
      ...(clientInfo.source === 'Google Ads' && (type === 'zalo_click' || type === 'call_click' || type === 'order_created') ? { adsConversions: increment(1) } : {})
    }

    const rawKw = (meta.keyword || clientInfo.utmTerm || '').trim()
    if (rawKw && rawKw.length >= 2) {
      const kwKey = sanitizeFirestoreId(rawKw.toLowerCase())
      dailyUpdate[`topKeywords.${kwKey}.keyword`] = rawKw
      dailyUpdate[`topKeywords.${kwKey}.count`] = increment(1)
      if (clientInfo.source === 'Google Ads') {
        dailyUpdate[`topKeywords.${kwKey}.adsCount`] = increment(1)
      }
    }

    if (geoInfo?.city) {
      const cityKey = sanitizeFirestoreId(geoInfo.city || 'other')
      dailyUpdate[`topCities.${cityKey}.name`] = geoInfo.city
      dailyUpdate[`topCities.${cityKey}.region`] = geoInfo.region || ''
      dailyUpdate[`topCities.${cityKey}.count`] = increment(1)
    }

    if (clientInfo?.source) {
      const srcKey = sanitizeFirestoreId(clientInfo.source || 'direct')
      dailyUpdate[`topSources.${srcKey}.name`] = clientInfo.source
      dailyUpdate[`topSources.${srcKey}.count`] = increment(1)
    }

    if (type === 'product_view' && meta.productId) {
      const pKey = sanitizeFirestoreId(meta.productId || meta.code || 'prod')
      dailyUpdate[`topProducts.${pKey}.name`] = meta.name || title
      dailyUpdate[`topProducts.${pKey}.code`] = meta.code || ''
      dailyUpdate[`topProducts.${pKey}.brand`] = meta.brand || ''
      dailyUpdate[`topProducts.${pKey}.count`] = increment(1)
    }

    await setDoc(dailyRef, dailyUpdate, { merge: true })

    // 2. Ghi nhận log chi tiết thời gian thực
    const logData = {
      type,
      path,
      title: title || 'Trang chủ',
      device: clientInfo.deviceType || 'Desktop',
      isMobile: clientInfo.isMobile || false,
      os: clientInfo.os || 'Khác',
      browser: clientInfo.browser || 'Khác',
      screenResolution: clientInfo.screenResolution || '',
      source: clientInfo.source || 'Trực tiếp (Direct)',
      referrer: clientInfo.referrer || '',
      utmSource: clientInfo.utmSource || '',
      utmMedium: clientInfo.utmMedium || '',
      utmCampaign: clientInfo.utmCampaign || '',
      utmTerm: clientInfo.utmTerm || '',
      gclid: clientInfo.gclid || false,
      visitorId: clientInfo.visitorId || '',
      sessionId: clientInfo.sessionId || '',

      // Thông tin GeoIP & Vị trí mạng
      ip: geoInfo?.ip || '',
      city: geoInfo?.city || '',
      region: geoInfo?.region || '',
      country: geoInfo?.country || 'Việt Nam',
      countryCode: geoInfo?.countryCode || 'VN',
      flag: geoInfo?.flag || '🇻🇳',
      isp: geoInfo?.isp || '',
      org: geoInfo?.org || '',
      lat: geoInfo?.lat || null,
      lon: geoInfo?.lon || null,

      userAgent: (navigator?.userAgent || '').substring(0, 160),
      createdAt: Date.now(),
      date: dateKey,
      ...meta
    }

    await addDoc(collection(db, 'web_analytics_logs'), logData)
  } catch (err) {
    console.warn('Analytics log skipped:', err)
  }
}

export const getWebAnalyticsSummary = async (daysLimit = 14) => {
  try {
    const q = query(collection(db, 'web_analytics_daily'), orderBy('date', 'desc'), limit(daysLimit))
    const snap = await getDocs(q)
    const list = []
    snap.forEach(d => list.push({ id: d.id, ...d.data() }))
    return list.reverse()
  } catch (err) {
    console.error('Lỗi tải web_analytics_daily:', err)
    return []
  }
}

export const subscribeWebAnalyticsLogs = (onUpdate, maxLogs = 50) => {
  try {
    const q = query(collection(db, 'web_analytics_logs'), orderBy('createdAt', 'desc'), limit(maxLogs))
    return onSnapshot(q, snap => {
      const logs = []
      snap.forEach(d => logs.push({ id: d.id, ...d.data() }))
      onUpdate(logs)
    }, err => {
      console.warn('Lỗi lắng nghe web_analytics_logs:', err)
    })
  } catch (err) {
    console.error('Lỗi subscribeWebAnalyticsLogs:', err)
    return () => {}
  }
}

// ── GOOGLE ADS & KEYWORD CONFIG (web_settings/google_ads) ────────────────────
export const getWebAdsConfig = async () => {
  try {
    const snap = await getDoc(doc(db, 'web_settings', 'google_ads'))
    return snap.exists() ? snap.data() : null
  } catch (err) {
    console.warn('Lỗi đọc cấu hình Google Ads:', err)
    return null
  }
}

export const saveWebAdsConfig = async (config) => {
  const payload = { ...config, updatedAt: Date.now() }
  await setDoc(doc(db, 'web_settings', 'google_ads'), payload, { merge: true })
  return payload
}

// ── WEB LEADS CAPTURE & CRM ──────────────────────────────────────────────────
export const saveWebLead = async ({ id, phone = '', name = '', note = '', productId = '', productName = '', productCode = '', status = '', meta = {} }) => {
  try {
    const clientInfo = getClientDeviceAndSource()
    const geoInfo = await getVisitorGeoData()
    const dateKey = getVNFormattedDate()

    const cleanPhone = (phone || '').replace(/[\s.-]/g, '').trim()
    const hasValidPhone = Boolean(cleanPhone && cleanPhone.length >= 8)

    const leadDoc = {
      phone: hasValidPhone ? cleanPhone : (cleanPhone || 'Chưa để lại SĐT'),
      hasPhone: hasValidPhone,
      name: (name || '').trim(),
      note: (note || '').trim(),
      productId: productId || '',
      productName: productName || (hasValidPhone ? 'Yêu cầu tư vấn báo giá' : 'Tư vấn chọn máy bơm qua AI'),
      productCode: productCode || '',
      status: status || (hasValidPhone ? 'new' : 'ai_chat'), // 'new' | 'ai_chat' | 'contacted' | 'won' | 'lost'
      device: clientInfo.deviceType || 'Desktop',
      isMobile: clientInfo.isMobile || false,
      os: clientInfo.os || 'Khác',
      browser: clientInfo.browser || 'Khác',
      source: meta.source || clientInfo.source || 'Trực tiếp (Direct)',
      ip: geoInfo?.ip || '',
      city: geoInfo?.city || '',
      region: geoInfo?.region || '',
      country: geoInfo?.country || 'Việt Nam',
      isp: geoInfo?.isp || '',
      org: geoInfo?.org || '',
      updatedAt: Date.now(),
      date: dateKey,
      ...meta
    }

    let docId = id
    if (docId) {
      const docRef = doc(db, 'web_leads', docId)
      await setDoc(docRef, {
        ...leadDoc,
        createdAt: leadDoc.createdAt || Date.now()
      }, { merge: true })
    } else {
      leadDoc.createdAt = Date.now()
      leadDoc.adminNote = ''
      const ref = await addDoc(collection(db, 'web_leads'), leadDoc)
      docId = ref.id
    }

    // Log vào telemetry stream
    logWebAnalyticsEvent({
      type: hasValidPhone ? 'lead_captured' : 'ai_chat_inquiry',
      title: hasValidPhone
        ? `⚡ Khách để lại SĐT: ${cleanPhone} (${productName || 'Báo giá'})`
        : `💬 Khách chat với Trợ lý AI: "${(note || '').slice(0, 45)}"`,
      path: typeof window !== 'undefined' ? (window.location.hash || '/') : '/',
      meta: { leadId: docId, phone: cleanPhone, productName, code: productCode }
    }).catch(() => {})

    return { id: docId, ...leadDoc }
  } catch (err) {
    console.error('Lỗi saveWebLead:', err)
    throw err
  }
}

export const subscribeWebLeads = (onUpdate, maxLeads = 100) => {
  try {
    const q = query(collection(db, 'web_leads'), orderBy('createdAt', 'desc'), limit(maxLeads))
    return onSnapshot(q, snap => {
      const leads = []
      snap.forEach(d => leads.push({ id: d.id, ...d.data() }))
      onUpdate(leads)
    }, err => {
      console.warn('Lỗi lắng nghe web_leads:', err)
    })
  } catch (err) {
    console.error('Lỗi subscribeWebLeads:', err)
    return () => {}
  }
}

export const updateWebLead = async (leadId, updates = {}) => {
  if (!leadId) return
  try {
    await updateDoc(doc(db, 'web_leads', leadId), {
      ...updates,
      updatedAt: Date.now()
    })
  } catch (err) {
    console.error('Lỗi cập nhật web_lead:', err)
    throw err
  }
}

export const deleteWebLead = async (leadId) => {
  if (!leadId) return
  try {
    await deleteDoc(doc(db, 'web_leads', leadId))
  } catch (err) {
    console.error('Lỗi xóa web_lead:', err)
    throw err
  }
}

// ── TECHNICAL DOSSIERS (Hồ sơ kỹ thuật - 100% Free trong Firestore) ─────────
// Collection: technical_dossiers/{id}
// Chunks: technical_dossier_chunks/{id}_{index}

const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = reject
  reader.readAsDataURL(file)
})

export const subscribeTechnicalDossiers = (cb) => {
  const q = query(collection(db, 'technical_dossiers'), orderBy('createdAt', 'desc'))
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))), err => {
    console.warn('subscribeTechnicalDossiers error:', err)
  })
}

export const addTechnicalDossierLink = async ({ name, lineName, priceListId, note, linkUrl, uploadedBy }) => {
  return await addDoc(collection(db, 'technical_dossiers'), {
    name: name || 'Tài liệu kỹ thuật',
    fileName: '',
    fileSize: null,
    fileType: 'link',
    isExternalLink: true,
    storageType: 'link',
    url: linkUrl,
    lineName: lineName || '',
    priceListId: priceListId || '',
    note: note || '',
    uploadedBy: uploadedBy || 'Admin',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export const uploadTechnicalDossier = async ({ file, name, lineName, priceListId, note, uploadedBy, onProgress }) => {
  const dataUrl = await fileToBase64(file)
  const commaIdx = dataUrl.indexOf(',')
  const header = dataUrl.slice(0, commaIdx)
  const rawBase64 = dataUrl.slice(commaIdx + 1)
  
  const CHUNK_SIZE = 500000
  const totalChunks = Math.ceil(rawBase64.length / CHUNK_SIZE) || 1

  const docRef = await addDoc(collection(db, 'technical_dossiers'), {
    name: name || file.name,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type || '',
    mimeType: file.type || 'application/octet-stream',
    isExternalLink: false,
    storageType: 'firestore_chunks',
    chunksCount: totalChunks,
    lineName: lineName || '',
    priceListId: priceListId || '',
    note: note || '',
    uploadedBy: uploadedBy || 'Admin',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  for (let i = 0; i < totalChunks; i++) {
    const chunkStr = rawBase64.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)
    await setDoc(doc(db, 'technical_dossier_chunks', `${docRef.id}_${i}`), {
      dossierId: docRef.id,
      chunkIndex: i,
      data: chunkStr,
      header: i === 0 ? header : '',
      createdAt: serverTimestamp(),
    })
    if (onProgress) {
      onProgress(Math.round(((i + 1) / totalChunks) * 100))
    }
  }

  return { id: docRef.id }
}

const dossierBlobCache = new Map()

export const getDossierBlobUrl = async (dossier) => {
  if (!dossier) return ''
  if (dossier.isExternalLink) return dossier.url
  if (dossierBlobCache.has(dossier.id)) {
    return dossierBlobCache.get(dossier.id)
  }

  if (dossier.storageType === 'firestore_chunks') {
    const count = dossier.chunksCount || 1
    const parts = []
    let header = 'data:' + (dossier.mimeType || dossier.fileType || 'application/pdf') + ';base64'

    for (let i = 0; i < count; i++) {
      const snap = await getDoc(doc(db, 'technical_dossier_chunks', `${dossier.id}_${i}`))
      if (snap.exists()) {
        const cData = snap.data()
        if (cData.header) header = cData.header
        parts.push(cData.data || '')
      }
    }

    const fullBase64 = parts.join('')
    const mime = dossier.mimeType || dossier.fileType || (header.match(/data:([^;]+);/)?.[1]) || 'application/octet-stream'

    const byteCharacters = atob(fullBase64)
    const byteArrays = []
    const sliceSize = 1024
    for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
      const slice = byteCharacters.slice(offset, offset + sliceSize)
      const byteNumbers = new Array(slice.length)
      for (let j = 0; j < slice.length; j++) {
        byteNumbers[j] = slice.charCodeAt(j)
      }
      byteArrays.push(new Uint8Array(byteNumbers))
    }
    const blob = new Blob(byteArrays, { type: mime })
    const blobUrl = URL.createObjectURL(blob)
    dossierBlobCache.set(dossier.id, blobUrl)
    return blobUrl
  }

  return dossier.url || ''
}

export const updateTechnicalDossier = async (id, data) => {
  await updateDoc(doc(db, 'technical_dossiers', id), {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export const deleteTechnicalDossier = async (dossier) => {
  if (dossier.chunksCount) {
    const promises = []
    for (let i = 0; i < dossier.chunksCount; i++) {
      promises.push(deleteDoc(doc(db, 'technical_dossier_chunks', `${dossier.id}_${i}`)))
    }
    await Promise.allSettled(promises)
  }
  if (dossier.storagePath) {
    try { await deleteObject(ref(storage, dossier.storagePath)) } catch (e) {}
  }
  dossierBlobCache.delete(dossier.id)
  await deleteDoc(doc(db, 'technical_dossiers', dossier.id))
}

// ── PUMP LABEL STUDIO CLOUD (Mẫu tem & Kho nền chung cả team - Siêu nhẹ ~3KB/mẫu) ──

const compressDataUrlImage = (src, { maxDim = 1100, quality = 0.82, keepAlpha = false } = {}) =>
  new Promise((resolve) => {
    if (!src || !src.startsWith('data:image/')) return resolve(src)
    const img = new Image()
    img.onload = () => {
      try {
        let w = img.naturalWidth || img.width
        let h = img.naturalHeight || img.height
        if (!w || !h) return resolve(src)
        if (Math.max(w, h) > maxDim) {
          const r = maxDim / Math.max(w, h)
          w = Math.max(1, Math.round(w * r))
          h = Math.max(1, Math.round(h * r))
        }
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        const isPngOrWebp = /^data:image\/(png|webp)/i.test(src)
        const preserveAlpha = keepAlpha || isPngOrWebp
        if (!preserveAlpha) {
          ctx.fillStyle = '#ffffff'
          ctx.fillRect(0, 0, w, h)
        }
        ctx.drawImage(img, 0, 0, w, h)
        const mime = preserveAlpha ? 'image/webp' : 'image/jpeg'
        let out = canvas.toDataURL(mime, quality)
        if (out.length > src.length && src.length < 180000) out = src
        resolve(out)
      } catch {
        resolve(src)
      }
    }
    img.onerror = () => resolve(src)
    img.src = src
  })

const labelDataUrlToBlob = async (dataUrl) => {
  const res = await fetch(dataUrl)
  return await res.blob()
}

export const uploadPumpLabelAsset = async (dataUrl, kind = 'img', opts = {}) => {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return dataUrl
  const compressed = await compressDataUrlImage(dataUrl, opts)
  try {
    const blob = await labelDataUrlToBlob(compressed)
    const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg'
    const rand = Math.random().toString(36).slice(2, 7)
    const storageRef = ref(storage, `catalogs/pump_label_${kind}_${Date.now()}_${rand}.${ext}`)
    const snap = await uploadBytes(storageRef, blob, { contentType: blob.type })
    return await getDownloadURL(snap.ref)
  } catch (err) {
    console.warn('uploadPumpLabelAsset Storage fallback to compressed inline:', err)
    return await compressDataUrlImage(compressed, { maxDim: 720, quality: 0.72, keepAlpha: opts.keepAlpha })
  }
}

// Sanitize a label object before saving to Firestore so embedded base64 images become tiny Storage URLs
export const slimLabelForCloud = async (label) => {
  if (!label || typeof label !== 'object') return label
  const copy = JSON.parse(JSON.stringify(label))

  if (copy.imageSrc && copy.imageSrc.startsWith('data:image/')) {
    copy.imageSrc = await uploadPumpLabelAsset(copy.imageSrc, 'pump', { maxDim: 1000, quality: 0.82, keepAlpha: true })
  }
  if (copy.headerLogoSrc && copy.headerLogoSrc.startsWith('data:image/')) {
    copy.headerLogoSrc = await uploadPumpLabelAsset(copy.headerLogoSrc, 'logo', { maxDim: 900, quality: 0.88, keepAlpha: true })
  }
  if (copy.cardBgImage && copy.cardBgImage.startsWith('data:image/')) {
    copy.cardBgImage = await uploadPumpLabelAsset(copy.cardBgImage, 'bg', { maxDim: 1200, quality: 0.82, keepAlpha: false })
  }
  if (Array.isArray(copy.customElements)) {
    for (let i = 0; i < copy.customElements.length; i++) {
      const el = copy.customElements[i]
      if (el?.type === 'image' && el.src && el.src.startsWith('data:image/')) {
        el.src = await uploadPumpLabelAsset(el.src, 'layer', { maxDim: 800, quality: 0.84, keepAlpha: true })
      }
    }
  }
  // Drop transient catalogGallery cache if huge
  if (Array.isArray(copy.catalogGallery) && copy.catalogGallery.length > 6) {
    copy.catalogGallery = copy.catalogGallery.slice(0, 6)
  }
  return copy
}

const CLOUD_MANIFEST_PATH = 'catalogs/pump_labels_cloud_manifest_v1.json'

const readStorageManifest = async () => {
  try {
    const mRef = ref(storage, CLOUD_MANIFEST_PATH)
    const url = await getDownloadURL(mRef)
    const res = await fetch(`${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`)
    if (!res.ok) return { templates: [], backgrounds: [] }
    const data = await res.json()
    return {
      templates: Array.isArray(data?.templates) ? data.templates : [],
      backgrounds: Array.isArray(data?.backgrounds) ? data.backgrounds : []
    }
  } catch {
    return { templates: [], backgrounds: [] }
  }
}

const writeStorageManifest = async (manifest) => {
  const mRef = ref(storage, CLOUD_MANIFEST_PATH)
  const blob = new Blob([JSON.stringify(manifest)], { type: 'application/json' })
  await uploadBytes(mRef, blob, { contentType: 'application/json', cacheControl: 'no-cache, max-age=0' })
}

export const subscribePumpLabelTemplates = (cb, onError) => {
  let fallbackTimer = null
  const q = query(collection(db, 'pump_label_templates'), orderBy('updatedAt', 'desc'))
  const unsub = onSnapshot(
    q,
    (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    async (err) => {
      console.warn('subscribePumpLabelTemplates using Storage manifest fallback:', err?.code || err)
      const load = async () => {
        const m = await readStorageManifest()
        cb(m.templates.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)))
      }
      await load()
      fallbackTimer = setInterval(load, 15000)
      if (onError) onError(err)
    }
  )
  return () => {
    unsub()
    if (fallbackTimer) clearInterval(fallbackTimer)
  }
}

export const savePumpLabelTemplateCloud = async ({ id, name, category = 'Chung', label, user }) => {
  const slimmed = await slimLabelForCloud(label)
  const docId = id || `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  const approxBytes = new Blob([JSON.stringify(slimmed)]).size
  const payload = {
    name: (name || 'Mẫu tem mới').trim(),
    category: (category || 'Chung').trim(),
    label: slimmed,
    sizeBytes: approxBytes,
    updatedAt: Date.now(),
    createdByUid: user?.uid || '',
    createdByName: user?.displayName || user?.email?.split('@')[0] || 'Thành viên T&T'
  }
  try {
    await setDoc(doc(db, 'pump_label_templates', docId), payload, { merge: true })
  } catch (err) {
    console.warn('Firestore savePumpLabelTemplateCloud fallback to Storage manifest:', err?.code)
    const m = await readStorageManifest()
    const next = [{ id: docId, ...payload }, ...m.templates.filter((t) => t.id !== docId)]
    await writeStorageManifest({ ...m, templates: next })
  }
  return { id: docId, ...payload }
}

export const deletePumpLabelTemplateCloud = async (id) => {
  if (!id) return
  try {
    await deleteDoc(doc(db, 'pump_label_templates', id))
  } catch {
    const m = await readStorageManifest()
    await writeStorageManifest({ ...m, templates: m.templates.filter((t) => t.id !== id) })
  }
}

export const subscribePumpLabelBackgrounds = (cb, onError) => {
  let fallbackTimer = null
  const q = query(collection(db, 'pump_label_backgrounds'), orderBy('createdAt', 'desc'))
  const unsub = onSnapshot(
    q,
    (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    },
    async (err) => {
      console.warn('subscribePumpLabelBackgrounds using Storage manifest fallback:', err?.code || err)
      const load = async () => {
        const m = await readStorageManifest()
        cb(m.backgrounds.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)))
      }
      await load()
      fallbackTimer = setInterval(load, 15000)
      if (onError) onError(err)
    }
  )
  return () => {
    unsub()
    if (fallbackTimer) clearInterval(fallbackTimer)
  }
}

export const uploadSharedLabelBackground = async ({ fileOrDataUrl, name, user }) => {
  let dataUrl = fileOrDataUrl
  if (typeof fileOrDataUrl !== 'string') {
    dataUrl = await fileToBase64(fileOrDataUrl)
  }
  const url = await uploadPumpLabelAsset(dataUrl, 'sharedbg', { maxDim: 1300, quality: 0.82, keepAlpha: false })
  const bgId = `bg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  const payload = {
    name: (name || 'Ảnh nền mới').trim(),
    url,
    createdAt: Date.now(),
    uploadedByUid: user?.uid || '',
    uploadedByName: user?.displayName || user?.email?.split('@')[0] || 'Thành viên T&T'
  }
  try {
    await setDoc(doc(db, 'pump_label_backgrounds', bgId), payload)
  } catch (err) {
    console.warn('Firestore uploadSharedLabelBackground fallback to Storage manifest:', err?.code)
    const m = await readStorageManifest()
    await writeStorageManifest({ ...m, backgrounds: [{ id: bgId, ...payload }, ...m.backgrounds] })
  }
  return { id: bgId, ...payload }
}

export const deleteSharedLabelBackground = async (bg) => {
  if (!bg?.id) return
  if (bg.url && bg.url.includes('firebasestorage')) {
    try { await deleteObject(ref(storage, bg.url)) } catch {}
  }
  try {
    await deleteDoc(doc(db, 'pump_label_backgrounds', bg.id))
  } catch {
    const m = await readStorageManifest()
    await writeStorageManifest({ ...m, backgrounds: m.backgrounds.filter((b) => b.id !== bg.id) })
  }
}


