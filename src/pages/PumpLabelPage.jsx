import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import html2canvas from 'html2canvas'
import { useToast } from '../components/Toast'
import { useAuth } from '../hooks/useAuth'
import {
  subscribePumpLabelTemplates,
  savePumpLabelTemplateCloud,
  deletePumpLabelTemplateCloud,
  subscribePumpLabelBackgrounds,
  uploadSharedLabelBackground,
  deleteSharedLabelBackground
} from '../firebase/firebase'
import {
  BG_CATEGORIES,
  CARD_BG_PRESETS,
  resolveCardBgConfig,
  CardBgSvg
} from './pumpLabelBackgrounds'
import {
  FONT_OPTIONS,
  QUICK_TEXT_PRESETS,
  STICKER_CATEGORIES,
  STICKER_PRESETS,
  SHAPE_PRESETS,
  VectorStickerSvg,
  FreeCanvasElement
} from './pumpLabelElements'
import './pumpLabel.css'
import {
  Tag,
  Undo2,
  Redo2,
  Save,
  Copy,
  ImageIcon,
  Printer,
  Grid3x3,
  Search,
  Type,
  Sparkles,
  Palette,
  Layers,
  X,
  Lightbulb,
  SlidersHorizontal,
} from '../components/LucideIcons'

const STORAGE_KEY_SAVED = 'tt_pump_labels_saved_v2'
const STORAGE_KEY_DRAFT = 'tt_pump_labels_draft_v2'

const KW_TO_HP_MAP = {
  '0.37': '0.5', '0.55': '0.75', '0.75': '1', '1.1': '1.5', '1.5': '2',
  '2.2': '3', '3': '4', '3.0': '4', '4': '5.5', '5.5': '7.5',
  '7.5': '10', '11': '15', '15': '20', '18.5': '25', '22': '30',
  '30': '40', '37': '50', '45': '60', '55': '75', '75': '100',
  '90': '125', '110': '150'
}

const formatKwHp = (rawPower) => {
  if (!rawPower) return ''
  const norm = String(rawPower).replace(',', '.').replace(/kw/gi, '').trim()
  const num = parseFloat(norm)
  if (!Number.isFinite(num)) return String(rawPower)
  const key = String(num)
  const hp = KW_TO_HP_MAP[key] || (Math.round(num * 1.341 * 10) / 10)
  return `${key} kW – ${hp} HP`
}

const TEMPLATES = [
  { id: 'classic', name: 'Chuẩn UPTI Oval', desc: 'Khung Oval viền đôi chuẩn' },
  { id: 'showcase', name: 'Canva Pro Hiện Đại', desc: 'Thanh nhấn màu + bảng nổi' },
  { id: 'industrial', name: 'Kỹ Thuật Hiện Đại', desc: 'Thanh tiêu đề ngang + viền đậm' },
  { id: 'metal', name: 'Mác Kim Loại', desc: 'Khung 4 đinh tán mác máy' },
  { id: 'royal', name: 'Khung Kép Sang Trọng', desc: 'Viền kép đôi cao cấp' },
  { id: 'minimal', name: 'Đen Trắng Laser', desc: 'Siêu nét, tiết kiệm mực in' }
]

const BRAND_COLORS = [
  { id: 'upti_blue', label: 'Xanh UPTI', color: '#315f9b' },
  { id: 'navy', label: 'Xanh Đậm', color: '#1e3a8a' },
  { id: 'sky', label: 'Xanh Biển', color: '#0284c7' },
  { id: 'selanni_green', label: 'Xanh Selanni', color: '#15803d' },
  { id: 'red_pccc', label: 'Đỏ PCCC', color: '#b91c1c' },
  { id: 'teal', label: 'Xanh Ngọc', color: '#0f766e' },
  { id: 'gold_vip', label: 'Vàng Đồng', color: '#b45309' },
  { id: 'bw', label: 'Đen Chuẩn', color: '#111827' }
]

const BRAND_PRESETS = ['UPTI PUMP', 'SELANNI', 'MASTRA', 'PENTAX', 'HOWAKI', 'BERATI', 'T&T PUMP']

const LOGO_IMAGE_PRESETS = [
  { id: 'upti', label: 'UPTI PUMP', src: '/logo_upti.png' },
  { id: 'selanni', label: 'SELANNI', src: '/logo_selanni.png' },
  { id: 'mastra', label: 'MASTRA', src: '/logo_mastra.png' },
  { id: 'pentax', label: 'PENTAX', src: '/logo_pentax.png' },
  { id: 'howaki', label: 'HOWAKI', src: '/logo_howaki.png' },
  { id: 'berati', label: 'BERATI', src: '/logo_berati.png' },
  { id: 'tt', label: 'T&T PUMP', src: '/logo_tt.png' }
]

const PUMP_IMAGE_PRESETS = [
  { id: '3m_inox', label: 'Bơm 3M Inox', src: '/product_images/p_CwJ78zu5sbKMT8ruwSDm_0.jpg' },
  { id: 'cm_blue', label: 'Bơm CM Gang', src: '/product_images/p_42qHLL3ZwLeITycRgPuY_0.jpg' },
  { id: 'gb_blower', label: 'Thổi khí Con Sò', src: '/product_images/p_1086xmRQw7zUjR7Ehn8R_0.jpg' },
  { id: 'shm_sub', label: 'Bơm Chìm SHM', src: '/product_images/p_0Gq5bLRd13Y9MIFl86BR_0.jpg' },
  { id: 'horizontal_real', label: 'Ảnh kho thực tế', src: '/pump_horizontal_blue.jpg' },
  { id: 'cdlf_real', label: 'Trục đứng kho', src: '/pump_vertical_cdlf.jpg' }
]

const CERT_BADGES = ['QC PASSED', '100% DÂY ĐỒNG', 'ISO 9001', 'CE', 'IP68', 'IP55', 'BH 12 THÁNG', 'CO / CQ']
const RIBBON_PRESETS = ['', 'HÀNG SẴN KHO', 'HÀNG DỰ ÁN', '3 PHA 380V', '1 PHA 220V', 'BẢO HÀNH 12T', 'CHÍNH HÃNG']
const TPL_CATEGORIES = ['Tất cả', 'Chung', 'UPTI', 'SELANNI', 'MASTRA', 'PCCC', 'Bơm Chìm', 'Thổi Khí']

const ROW_TEMPLATES_EN = ['Model', 'Flow rate', 'Head', 'Power', 'Voltage']
const ROW_TEMPLATES_VI = ['Model', 'Lưu lượng', 'Cột áp', 'Công suất', 'Điện áp']

const uid = () => `id_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

const compressLocalUpload = (file, maxDim = 1100, keepPng = false) =>
  new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = () => {
      const raw = typeof reader.result === 'string' ? reader.result : ''
      if (!raw) return resolve('')
      const img = new Image()
      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width
          let h = img.naturalHeight || img.height
          if (Math.max(w, h) > maxDim) {
            const r = maxDim / Math.max(w, h)
            w = Math.max(1, Math.round(w * r))
            h = Math.max(1, Math.round(h * r))
          }
          const c = document.createElement('canvas')
          c.width = w
          c.height = h
          const ctx = c.getContext('2d')
          const isPng = keepPng || file.type === 'image/png' || file.type === 'image/webp'
          if (!isPng) {
            ctx.fillStyle = '#ffffff'
            ctx.fillRect(0, 0, w, h)
          }
          ctx.drawImage(img, 0, 0, w, h)
          resolve(c.toDataURL(isPng ? 'image/webp' : 'image/jpeg', 0.85))
        } catch {
          resolve(raw)
        }
      }
      img.onerror = () => resolve(raw)
      img.src = raw
    }
    reader.onerror = () => resolve('')
    reader.readAsDataURL(file)
  })

const cloneLabelDeep = (lbl) => ({
  ...lbl,
  id: uid(),
  rows: (lbl.rows || []).map((r) => ({ ...r })),
  badges: Array.isArray(lbl.badges) ? [...lbl.badges] : [],
  customElements: Array.isArray(lbl.customElements)
    ? lbl.customElements.map((el) => ({ ...el }))
    : []
})

const createDefaultLabel = (overrides = {}) => ({
  id: uid(),
  templateId: 'classic',
  brandText: 'UPTI PUMP',
  brandSubtitle: '',
  headerMode: 'pill', // 'pill' | 'bar' | 'image'
  headerColor: '#315f9b',
  headerLogoSrc: '/logo_upti.png',
  logoScale: 145,
  logoX: 0,
  logoY: 0,
  headerX: 0,
  headerY: 0,
  headerRotate: 0,
  headerLocked: false,
  headerHidden: false,
  headerZ: 3,
  logoRemoveWhiteBg: true,
  logoTrimBg: true,
  fontId: 'sans',
  headerSizeScale: 100,
  tableSizeScale: 100,
  tableWidthPct: 100,
  tableX: 0,
  tableY: 0,
  tableRotate: 0,
  tableLocked: false,
  tableHidden: false,
  tableZ: 2,
  tableRadius: 10,
  tableBorderWidth: 1.5,
  tableBorderColor: '',
  tableBgColor: '#ffffff',
  tableKeyBgColor: '#f1f5f9',
  tableTextColor: '#0f172a',
  tintKeyCol: false,
  zebraRows: false,
  swapSides: false,
  cardBgMode: 'white',
  cardBgColor: '#f1f5f9',
  cardBgImage: '',
  cardBgOpacity: 100,
  cardBgTint: '',
  cardBgPatternOpacity: 100,
  cardBgRotate: 0,
  cardBgFlipX: false,
  cardBgFlipY: false,
  rows: [
    { key: 'Model', value: '3M50-200/22' },
    { key: 'Flow rate', value: '50 – 70 m³/h' },
    { key: 'Head', value: '62 – 71 m' },
    { key: 'Power', value: '22 kW – 30 HP' },
    { key: 'Voltage', value: '380V / 50Hz' }
  ],
  imageSrc: '/product_images/p_CwJ78zu5sbKMT8ruwSDm_0.jpg',
  catalogGallery: [],
  imageScale: 112,
  imageX: 0,
  imageY: 0,
  imageRotate: 0,
  imageFlip: false,
  pumpShadow: false,
  pumpLocked: false,
  pumpHidden: false,
  pumpZ: 2,
  cropTop: 0,
  cropBottom: 0,
  cropLeft: 0,
  cropRight: 0,
  removeWhiteBg: true,
  imgBrightness: 103,
  imgContrast: 106,
  badges: [],
  cornerRibbon: '',
  ribbonColor: '#dc2626',
  ribbonBg: '#ffffff',
  ribbonStyle: 'outline', // 'outline' | 'solid' | 'pill'
  ribbonScale: 100,
  ribbonX: 0,
  ribbonY: 0,
  ribbonRotate: 0,
  ribbonLocked: false,
  ribbonZ: 6,
  hotlineBadge: '',
  footerText: '',
  footerX: 0,
  footerY: 0,
  footerScale: 100,
  footerLocked: false,
  footerHidden: false,
  footerZ: 3,
  customElements: [],
  ...overrides
})

const STARTER_TEMPLATES = [
  {
    name: 'UPTI 3M50-200/22 (Chuẩn)',
    label: createDefaultLabel()
  },
  {
    name: 'UPTI CM40-250B (11kW)',
    label: createDefaultLabel({
      brandText: 'UPTI PUMP',
      cardBgMode: 'wave_blue',
      rows: [
        { key: 'Model', value: 'CM40-250B' },
        { key: 'Flow rate', value: '12 – 42 m³/h' },
        { key: 'Head', value: '75 – 56 m' },
        { key: 'Power', value: '11 kW – 15 HP' },
        { key: 'Voltage', value: '380V / 50Hz' }
      ],
      imageSrc: '/product_images/p_42qHLL3ZwLeITycRgPuY_0.jpg'
    })
  },
  {
    name: 'UPTI GB 4000S (Thổi khí)',
    label: createDefaultLabel({
      brandText: 'UPTI PUMP',
      cardBgMode: 'silver',
      templateId: 'metal',
      rows: [
        { key: 'Model', value: 'GB 4000S' },
        { key: 'Flow rate', value: '475 m³/h' },
        { key: 'Pressure / Head', value: '38 kPa (3.8 m)' },
        { key: 'Power', value: '4 kW – 5.5 HP' },
        { key: 'Voltage', value: '380V / 50Hz' }
      ],
      imageSrc: '/product_images/p_1086xmRQw7zUjR7Ehn8R_0.jpg'
    })
  },
  {
    name: 'SELANNI SHM15-10-0,75F',
    label: createDefaultLabel({
      brandText: 'SELANNI',
      headerMode: 'image',
      headerLogoSrc: '/logo_selanni.png',
      headerColor: '#15803d',
      cardBgMode: 'wave_emerald',
      rows: [
        { key: 'Model', value: 'SHM15-10-0,75F' },
        { key: 'Flow rate', value: '24 m³/h' },
        { key: 'Head', value: '14.6 m' },
        { key: 'Power', value: '0.75 kW – 1 HP' },
        { key: 'Voltage', value: '220V / 380V - 50Hz' }
      ],
      imageSrc: '/product_images/p_0Gq5bLRd13Y9MIFl86BR_0.jpg',
      cropTop: 22,
      cropBottom: 12
    })
  }
]

const parseCatalogSpecs = (item) => {
  const specsRaw = String(item?.webSpecs?.specs || '')
  let flow = ''
  let head = ''

  const flowMatch = specsRaw.match(/(?:lưu lượng|q\s*max|q)\s*[:=]?\s*([0-9.,\s\-–~]+(?:m3\/h|m³\/h|l\/p|l\/min)?)/i)
  if (flowMatch) {
    flow = flowMatch[1].trim().replace(/m3\/h/gi, 'm³/h')
    if (flow && !/m³\/h|l\//i.test(flow)) flow = `${flow} m³/h`
  }

  const headMatch = specsRaw.match(/(?:cột áp|h\s*max|h)\s*[:=]?\s*([0-9.,\s\-–~]+m?)/i)
  if (headMatch) {
    head = headMatch[1].trim()
    if (head && !head.toLowerCase().endsWith('m')) head = `${head} m`
  }

  const voltRaw = String(item?.webSpecs?.voltage || item?.voltage || '380V').trim()
  const volt = /hz/i.test(voltRaw) ? voltRaw : `${voltRaw} / 50Hz`
  const power = formatKwHp(item?.webSpecs?.power || '')

  const code = String(item?.code || item?.name || '').toUpperCase()
  const group = String(item?.group || '').toUpperCase()
  let bestImg = item?.webImages?.[0] || '/product_images/p_CwJ78zu5sbKMT8ruwSDm_0.jpg'
  let autoCropTop = 0
  if (/^3M/i.test(code)) bestImg = '/product_images/p_CwJ78zu5sbKMT8ruwSDm_0.jpg'
  else if (/^CM/i.test(code)) bestImg = '/product_images/p_42qHLL3ZwLeITycRgPuY_0.jpg'
  else if (/GB/i.test(code) || /THỔI KHÍ/i.test(group)) {
    bestImg = '/product_images/p_1086xmRQw7zUjR7Ehn8R_0.jpg'
    autoCropTop = 18
  } else if (/SHM|WQ|CHÌM NƯỚC THẢI/i.test(code + ' ' + group)) {
    bestImg = '/product_images/p_0Gq5bLRd13Y9MIFl86BR_0.jpg'
    autoCropTop = 20
  }

  return {
    brandText: (item?.webBrand || 'UPTI PUMP').toUpperCase(),
    rows: [
      { key: 'Model', value: item?.code || item?.name || '' },
      { key: 'Flow rate', value: flow || '— m³/h' },
      { key: 'Head', value: head || '— m' },
      { key: 'Power', value: power || '— kW' },
      { key: 'Voltage', value: volt }
    ],
    imageSrc: bestImg,
    catalogGallery: Array.isArray(item?.webImages) ? item.webImages : [],
    cropTop: autoCropTop,
    cropBottom: 0,
    cropLeft: 0,
    cropRight: 0
  }
}

const HD_LOGO_CACHE = {}

function getHdPresetLogoUrl(src) {
  if (src !== '/logo_upti.png' && src !== '/logo_selanni.png') return ''
  if (HD_LOGO_CACHE[src]) return HD_LOGO_CACHE[src]
  try {
    const canvas = document.createElement('canvas')
    if (src === '/logo_upti.png') {
      canvas.width = 1600
      canvas.height = 360
      const ctx = canvas.getContext('2d')
      ctx.save()
      ctx.scale(0.86, 1)
      ctx.font = "700 225px Georgia, 'Times New Roman', serif"
      ctx.textBaseline = 'alphabetic'
      const text = 'UPTI PUMP'
      const textW = ctx.measureText(text).width
      const startX = Math.max(20, (1600 / 0.86 - textW) / 2)
      const grad = ctx.createLinearGradient(0, 40, 0, 250)
      grad.addColorStop(0, '#0369a1')
      grad.addColorStop(0.55, '#0284c7')
      grad.addColorStop(1, '#1d4ed8')
      ctx.fillStyle = grad
      ctx.fillText(text, startX, 232)
      ctx.restore()

      const barW = Math.round(textW * 0.86)
      const barX = Math.round((1600 - barW) / 2)
      ctx.fillStyle = '#0284c7'
      ctx.beginPath()
      ctx.roundRect(barX, 266, barW, 24, 12)
      ctx.fill()
    } else {
      canvas.width = 1600
      canvas.height = 420
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#16a34a'
      ctx.textBaseline = 'alphabetic'
      ctx.font = "700 225px Georgia, 'Times New Roman', serif"
      const title = 'SELANNI'
      const titleW = ctx.measureText(title).width
      const startX = Math.max(20, (1600 - titleW) / 2)
      ctx.fillText(title, startX, 222)

      ctx.font = "700 76px Georgia, 'Times New Roman', serif"
      const sub = 'Italia standard'
      const subW = ctx.measureText(sub).width
      ctx.fillText(sub, startX + titleW - subW - 6, 336)
    }

    const cw = canvas.width
    const ch = canvas.height
    const d = canvas.getContext('2d').getImageData(0, 0, cw, ch).data
    let minX = cw, minY = ch, maxX = -1, maxY = -1
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        if (d[(y * cw + x) * 4 + 3] > 10) {
          if (x < minX) minX = x
          if (y < minY) minY = y
          if (x > maxX) maxX = x
          if (y > maxY) maxY = y
        }
      }
    }
    if (maxX > minX && maxY > minY) {
      const pad = 8
      const tx = Math.max(0, minX - pad)
      const ty = Math.max(0, minY - pad)
      const tw = Math.min(cw - tx, maxX - minX + 1 + pad * 2)
      const th = Math.min(ch - ty, maxY - minY + 1 + pad * 2)
      const outCanvas = document.createElement('canvas')
      outCanvas.width = tw
      outCanvas.height = th
      outCanvas.getContext('2d').drawImage(canvas, tx, ty, tw, th, 0, 0, tw, th)
      const url = outCanvas.toDataURL('image/png')
      HD_LOGO_CACHE[src] = url
      return url
    }
    const url = canvas.toDataURL('image/png')
    HD_LOGO_CACHE[src] = url
    return url
  } catch {
    return ''
  }
}

function useProcessedImage({
  src = '',
  cropTop = 0,
  cropBottom = 0,
  cropLeft = 0,
  cropRight = 0,
  removeWhiteBg = false,
  trimTransparent = false,
  upscaleSmall = false,
  brightness = 100,
  contrast = 100
}) {
  const hdPresetUrl = getHdPresetLogoUrl(src)
  const effectiveSrc = hdPresetUrl || src

  const needsProcessing =
    !hdPresetUrl && (
      cropTop > 0 ||
      cropBottom > 0 ||
      cropLeft > 0 ||
      cropRight > 0 ||
      removeWhiteBg ||
      trimTransparent ||
      brightness !== 100 ||
      contrast !== 100
    )

  const [processedUrl, setProcessedUrl] = useState(effectiveSrc)

  useEffect(() => {
    if (!effectiveSrc) {
      setProcessedUrl('')
      return
    }
    if (hdPresetUrl || !needsProcessing) {
      setProcessedUrl(effectiveSrc)
      return
    }

    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      try {
        const w = img.naturalWidth || img.width
        const h = img.naturalHeight || img.height
        if (!w || !h) return setProcessedUrl(effectiveSrc)

        const sx = Math.round((w * Math.min(45, cropLeft)) / 100)
        const sy = Math.round((h * Math.min(45, cropTop)) / 100)
        const ex = Math.round(w - (w * Math.min(45, cropRight)) / 100)
        const ey = Math.round(h - (h * Math.min(45, cropBottom)) / 100)
        const sw = Math.max(8, ex - sx)
        const sh = Math.max(8, ey - sy)

        const maxDim = Math.max(sw, sh)
        let scale = 1
        if (maxDim > 1400) scale = 1400 / maxDim
        else if (upscaleSmall && maxDim < 1100) scale = Math.min(2.5, 1200 / maxDim)

        const cw = Math.max(1, Math.round(sw * scale))
        const ch = Math.max(1, Math.round(sh * scale))

        const canvas = document.createElement('canvas')
        canvas.width = cw
        canvas.height = ch
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingEnabled = true
        ctx.imageSmoothingQuality = 'high'
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch)
        ctx.filter = 'none'

        if (removeWhiteBg) {
          const imgData = ctx.getImageData(0, 0, cw, ch)
          const d = imgData.data
          const total = cw * ch
          const visited = new Uint8Array(total)
          const queue = new Int32Array(total)
          let head = 0
          let tail = 0

          const isNearWhite = (idx) => {
            const p = idx * 4
            if (d[p + 3] < 20) return true
            const r = d[p], g = d[p + 1], b = d[p + 2]
            const minC = Math.min(r, g, b)
            const maxC = Math.max(r, g, b)
            return minC >= 220 && (maxC - minC) <= 32
          }

          const pushIfBg = (x, y) => {
            if (x < 0 || x >= cw || y < 0 || y >= ch) return
            const idx = y * cw + x
            if (visited[idx]) return
            if (isNearWhite(idx)) {
              visited[idx] = 1
              queue[tail++] = idx
            }
          }

          for (let x = 0; x < cw; x++) {
            pushIfBg(x, 0)
            pushIfBg(x, ch - 1)
          }
          for (let y = 1; y < ch - 1; y++) {
            pushIfBg(0, y)
            pushIfBg(cw - 1, y)
          }

          while (head < tail) {
            const cur = queue[head++]
            const cx = cur % cw
            const cy = (cur - cx) / cw
            if (cx > 0) pushIfBg(cx - 1, cy)
            if (cx + 1 < cw) pushIfBg(cx + 1, cy)
            if (cy > 0) pushIfBg(cx, cy - 1)
            if (cy + 1 < ch) pushIfBg(cx, cy + 1)
          }

          for (let idx = 0; idx < total; idx++) {
            if (visited[idx]) {
              d[idx * 4 + 3] = 0
            } else {
              const x = idx % cw
              const y = (idx - x) / cw
              const touchesBg =
                (x > 0 && visited[idx - 1]) ||
                (x + 1 < cw && visited[idx + 1]) ||
                (y > 0 && visited[idx - cw]) ||
                (y + 1 < ch && visited[idx + cw])
              if (touchesBg) {
                const p = idx * 4
                const minC = Math.min(d[p], d[p + 1], d[p + 2])
                const maxC = Math.max(d[p], d[p + 1], d[p + 2])
                if (minC > 195 && maxC - minC < 36) {
                  d[p + 3] = Math.round(d[p + 3] * Math.max(0.15, (238 - minC) / 43))
                }
              }
            }
          }
          ctx.putImageData(imgData, 0, 0)
        }

        let finalCanvas = canvas
        if (trimTransparent) {
          const d = ctx.getImageData(0, 0, cw, ch).data
          let minX = cw, minY = ch, maxX = -1, maxY = -1
          for (let y = 0; y < ch; y++) {
            for (let x = 0; x < cw; x++) {
              const alpha = d[(y * cw + x) * 4 + 3]
              if (alpha > 18) {
                if (x < minX) minX = x
                if (y < minY) minY = y
                if (x > maxX) maxX = x
                if (y > maxY) maxY = y
              }
            }
          }
          if (maxX > minX && maxY > minY) {
            const pad = 4
            const tx = Math.max(0, minX - pad)
            const ty = Math.max(0, minY - pad)
            const tw = Math.min(cw - tx, maxX - minX + 1 + pad * 2)
            const th = Math.min(ch - ty, maxY - minY + 1 + pad * 2)
            const trimmed = document.createElement('canvas')
            trimmed.width = tw
            trimmed.height = th
            trimmed.getContext('2d').drawImage(canvas, tx, ty, tw, th, 0, 0, tw, th)
            finalCanvas = trimmed
          }
        }

        const out = finalCanvas.toDataURL('image/png')
        if (!cancelled) setProcessedUrl(out)
      } catch {
        if (!cancelled) setProcessedUrl(effectiveSrc)
      }
    }
    img.onerror = () => {
      if (!cancelled) setProcessedUrl(effectiveSrc)
    }
    img.src = effectiveSrc
    return () => { cancelled = true }
  }, [effectiveSrc, hdPresetUrl, cropTop, cropBottom, cropLeft, cropRight, removeWhiteBg, trimTransparent, upscaleSmall, brightness, contrast, needsProcessing])

  return processedUrl || effectiveSrc
}

function LabelCard({
  lbl,
  layoutMode,
  cloneMode,
  slotIdx,
  isSlotSelected,
  selectedElementPart,
  showCardBorder,
  previewZoom,
  snapEnabled,
  onSelectSlot,
  onSelectElement,
  onBeginDrag,
  onLiveUpdateLabel,
  onEndDrag,
  onUpdateLabel,
  onRequestUploadLogo,
  onRequestPasteLogo,
  onDropExternalFile
}) {
  const cardRef = useRef(null)
  const [snapGuides, setSnapGuides] = useState({ x: null, y: null })

  const processedImg = useProcessedImage({
    src: lbl.imageSrc,
    cropTop: lbl.cropTop,
    cropBottom: lbl.cropBottom,
    cropLeft: lbl.cropLeft,
    cropRight: lbl.cropRight,
    removeWhiteBg: lbl.removeWhiteBg,
    trimTransparent: Boolean(lbl.removeWhiteBg),
    brightness: lbl.imgBrightness ?? 100,
    contrast: lbl.imgContrast ?? 100
  })

  const processedLogo = useProcessedImage({
    src: lbl.headerLogoSrc,
    removeWhiteBg: lbl.logoRemoveWhiteBg ?? true,
    trimTransparent: lbl.logoTrimBg ?? true,
    upscaleSmall: true
  })

  const fontOpt = FONT_OPTIONS.find((f) => f.id === lbl.fontId) || FONT_OPTIONS[0]
  const tpl = lbl.templateId || 'classic'

  const [editing, setEditing] = useState(null)
  const [editVal, setEditVal] = useState('')

  const basePillSize = layoutMode === '1up' ? 42 : layoutMode === '4up' ? 20 : layoutMode === '6up' ? 16 : 34
  const pillFontSize = Math.round(basePillSize * ((lbl.headerSizeScale || 100) / 100))

  const baseTableSize = layoutMode === '1up' ? 21 : layoutMode === '4up' ? 11.5 : layoutMode === '6up' ? 9.5 : 17.5
  const tableFontSize = Number((baseTableSize * ((lbl.tableSizeScale || 100) / 100)).toFixed(1))

  const baseLogoH = layoutMode === '1up' ? 22 : layoutMode === '4up' ? 10.5 : layoutMode === '6up' ? 8.5 : 14
  const logoScale = lbl.logoScale ?? 145
  const logoHeightMm = Number((baseLogoH * (logoScale / 100)).toFixed(2))

  const pumpScalePct = Math.max(35, Math.min(300, Math.round(lbl.imageScale ?? 112)))

  const commitInlineEdit = () => {
    if (!editing) return
    if (editing.type === 'brand') {
      onUpdateLabel({ brandText: editVal })
    } else if (editing.type === 'row') {
      const nextRows = lbl.rows.map((r, idx) => (idx === editing.rowIdx ? { ...r, [editing.field]: editVal } : r))
      onUpdateLabel({ rows: nextRows })
    } else if (editing.type === 'ribbon') {
      onUpdateLabel({ cornerRibbon: editVal })
    }
    setEditing(null)
  }

  // Unified Drag Move for ALL 5 Core Parts: 'header' | 'table' | 'pump' | 'ribbon' | 'footer'
  const startCoreDrag = (e, part) => {
    e.stopPropagation()
    onSelectElement(part)

    const lockMap = {
      header: lbl.headerLocked,
      table: lbl.tableLocked,
      pump: lbl.pumpLocked,
      ribbon: lbl.ribbonLocked,
      footer: lbl.footerLocked
    }
    if (lockMap[part]) return

    const snap = onBeginDrag()
    const startX = e.clientX
    const startY = e.clientY
    const scaleFactor = previewZoom || 1

    const getCoords = () => {
      if (part === 'header') {
        const hx = lbl.headerMode === 'image' ? (lbl.logoX || 0) : (lbl.headerX || 0)
        const hy = lbl.headerMode === 'image' ? (lbl.logoY || 0) : (lbl.headerY || 0)
        return [hx, hy]
      }
      if (part === 'table') return [lbl.tableX || 0, lbl.tableY || 0]
      if (part === 'pump') return [lbl.imageX || 0, lbl.imageY || 0]
      if (part === 'ribbon') return [lbl.ribbonX || 0, lbl.ribbonY || 0]
      if (part === 'footer') return [lbl.footerX || 0, lbl.footerY || 0]
      return [0, 0]
    }
    const [origX, origY] = getCoords()
    const cardRect = cardRef.current?.getBoundingClientRect()
    const cardW = cardRect ? cardRect.width / scaleFactor : 0
    const cardH = cardRect ? cardRect.height / scaleFactor : 0

    const onMove = (ev) => {
      let nx = Math.round(origX + (ev.clientX - startX) / scaleFactor)
      let ny = Math.round(origY + (ev.clientY - startY) / scaleFactor)
      const guides = { x: null, y: null }

      if (snapEnabled && !ev.altKey) {
        if (Math.abs(nx) <= 4) {
          nx = 0
          if (part === 'header' || part === 'footer') guides.x = Math.round(cardW / 2)
        }
        if (Math.abs(ny) <= 4) {
          ny = 0
          if (part === 'table' || part === 'pump') guides.y = Math.round(cardH / 2)
        }
      }
      setSnapGuides(guides)

      if (part === 'header') {
        if (lbl.headerMode === 'image') onLiveUpdateLabel({ logoX: nx, logoY: ny })
        else onLiveUpdateLabel({ headerX: nx, headerY: ny })
      } else if (part === 'table') onLiveUpdateLabel({ tableX: nx, tableY: ny })
      else if (part === 'pump') onLiveUpdateLabel({ imageX: nx, imageY: ny })
      else if (part === 'ribbon') onLiveUpdateLabel({ ribbonX: nx, ribbonY: ny })
      else if (part === 'footer') onLiveUpdateLabel({ footerX: nx, footerY: ny })
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      setSnapGuides({ x: null, y: null })
      onEndDrag(snap)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  // Unified Corner Resize for Core Parts
  const startCoreResize = (e, part, corner) => {
    e.stopPropagation()
    onSelectElement(part)
    const snap = onBeginDrag()
    const startX = e.clientX
    const startY = e.clientY
    const scaleFactor = previewZoom || 1
    const dirX = corner.includes('e') ? 1 : -1
    const dirY = corner.includes('s') ? 1 : -1

    const origVal =
      part === 'header'
        ? (lbl.headerMode === 'image' ? (lbl.logoScale ?? 145) : (lbl.headerSizeScale ?? 100))
        : part === 'table'
          ? (lbl.tableSizeScale ?? 100)
          : part === 'ribbon'
            ? (lbl.ribbonScale ?? 100)
            : part === 'footer'
              ? (lbl.footerScale ?? 100)
              : (lbl.imageScale ?? 112)

    const origTableW = lbl.tableWidthPct ?? 100

    const onMove = (ev) => {
      const dx = ((ev.clientX - startX) * dirX) / scaleFactor
      const dy = ((ev.clientY - startY) * dirY) / scaleFactor
      const delta = (dx + dy) * 0.7

      if (part === 'header') {
        if (lbl.headerMode === 'image') {
          onLiveUpdateLabel({ logoScale: Math.max(35, Math.min(400, Math.round(origVal + delta))) })
        } else {
          onLiveUpdateLabel({ headerSizeScale: Math.max(55, Math.min(180, Math.round(origVal + delta * 0.55))) })
        }
      } else if (part === 'table') {
        if (corner === 'e') {
          onLiveUpdateLabel({ tableWidthPct: Math.max(60, Math.min(135, Math.round(origTableW + dx * 0.45))) })
        } else {
          onLiveUpdateLabel({ tableSizeScale: Math.max(65, Math.min(165, Math.round(origVal + delta * 0.5))) })
        }
      } else if (part === 'pump') {
        onLiveUpdateLabel({ imageScale: Math.max(35, Math.min(300, Math.round(origVal + delta * 0.9))) })
      } else if (part === 'ribbon') {
        onLiveUpdateLabel({ ribbonScale: Math.max(60, Math.min(200, Math.round(origVal + delta * 0.7))) })
      } else if (part === 'footer') {
        onLiveUpdateLabel({ footerScale: Math.max(65, Math.min(175, Math.round(origVal + delta * 0.6))) })
      }
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      onEndDrag(snap)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const brandColor = tpl === 'minimal' ? '#111827' : (lbl.headerColor || '#315f9b')
  const modelVal = lbl.rows.find((r) => /model/i.test(r.key))?.value || lbl.rows[0]?.value || ''
  const bgCfg = resolveCardBgConfig(lbl)
  const isDarkBg = bgCfg.isDark

  const isHeaderSelected = selectedElementPart === 'header' || selectedElementPart === 'logo'
  const isTableSelected = selectedElementPart === 'table'
  const isPumpSelected = selectedElementPart === 'pump'
  const isRibbonSelected = selectedElementPart === 'ribbon'
  const isFooterSelected = selectedElementPart === 'footer'

  const customElements = Array.isArray(lbl.customElements) ? lbl.customElements : []

  const updateCustomElement = (elId, patch, isLive = false) => {
    const next = customElements.map((it) => (it.id === elId ? { ...it, ...patch } : it))
    if (isLive) onLiveUpdateLabel({ customElements: next })
    else onUpdateLabel({ customElements: next })
  }

  const duplicateCustomElement = (el) => {
    const copy = { ...el, id: uid(), x: (el.x || 0) + 12, y: (el.y || 0) + 12 }
    onUpdateLabel({ customElements: [...customElements, copy] })
    onSelectElement(`custom:${copy.id}`)
  }

  const deleteCustomElement = (elId) => {
    onUpdateLabel({ customElements: customElements.filter((it) => it.id !== elId) })
    onSelectElement(null)
  }

  const changeCustomElementZ = (elId, dir) => {
    const next = customElements.map((it) =>
      it.id === elId ? { ...it, z: Math.max(1, Math.min(30, (it.z ?? 5) + dir)) } : it
    )
    onUpdateLabel({ customElements: next })
  }

  const renderPumpBox = () => {
    if (lbl.pumpHidden) return <div className="pl-pump-img-box" />
    return (
      <div className="pl-pump-img-box" style={{ zIndex: lbl.pumpZ ?? 2 }}>
        <div
          className={`pl-selectable-wrap ${isPumpSelected ? 'is-active' : ''} ${lbl.pumpLocked ? 'is-locked' : ''}`}
          style={{
            width: `${pumpScalePct}%`,
            height: `${pumpScalePct}%`,
            transform: `translate(${lbl.imageX || 0}px, ${lbl.imageY || 0}px)`
          }}
          onMouseDown={(e) => startCoreDrag(e, 'pump')}
          onClick={(e) => {
            e.stopPropagation()
            onSelectElement('pump')
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            e.stopPropagation()
            const file = e.dataTransfer?.files?.[0]
            if (file && onDropExternalFile) {
              onSelectSlot()
              onDropExternalFile(file, 'pump')
            }
          }}
          title="Ảnh bơm: Kéo để di chuyển • Kéo 4 góc phóng to/thu nhỏ • Kéo thả ảnh từ ngoài vào đây"
        >
          {processedImg && (
            <img
              src={processedImg}
              alt="Pump"
              className={`pl-pump-img ${lbl.pumpShadow ? 'with-shadow' : ''}`}
              style={{
                transform: `rotate(${lbl.imageRotate || 0}deg) scaleX(${lbl.imageFlip ? -1 : 1})`
              }}
            />
          )}

          {isPumpSelected && (
            <>
              {!lbl.pumpLocked && (
                <>
                  <div className="pl-resize-handle nw pl-no-print" onMouseDown={(e) => startCoreResize(e, 'pump', 'nw')} />
                  <div className="pl-resize-handle ne pl-no-print" onMouseDown={(e) => startCoreResize(e, 'pump', 'ne')} />
                  <div className="pl-resize-handle sw pl-no-print" onMouseDown={(e) => startCoreResize(e, 'pump', 'sw')} />
                  <div className="pl-resize-handle se pl-no-print" onMouseDown={(e) => startCoreResize(e, 'pump', 'se')} />
                </>
              )}

              <div className="pl-img-mini-bar pl-no-print" onMouseDown={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => onUpdateLabel({ imageScale: Math.max(35, (lbl.imageScale ?? 112) - 12) })} title="Thu nhỏ">🔍-</button>
                <span style={{ color: '#93c5fd', fontSize: 10.5, fontWeight: 700, padding: '0 3px' }}>{lbl.imageScale ?? 112}%</span>
                <button type="button" onClick={() => onUpdateLabel({ imageScale: Math.min(300, (lbl.imageScale ?? 112) + 12) })} title="Phóng to">🔍+</button>
                <button type="button" onClick={() => onUpdateLabel({ imageFlip: !lbl.imageFlip })} title="Lật ngang">⇄</button>
                <button type="button" onClick={() => onUpdateLabel({ imageRotate: ((lbl.imageRotate || 0) + 15) % 360 })} title="Xoay +15°">🔄</button>
                <button type="button" onClick={() => onUpdateLabel({ pumpLocked: !lbl.pumpLocked })} title="Khóa/Mở">{lbl.pumpLocked ? '🔒' : '🔓'}</button>
                <button type="button" onClick={() => onUpdateLabel({ imageX: 0, imageY: 0, imageRotate: 0, imageScale: 112 })} title="Về mặc định">↺</button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  const headerOffsetX = lbl.headerMode === 'image' ? (lbl.logoX || 0) : (lbl.headerX || 0)
  const headerOffsetY = lbl.headerMode === 'image' ? (lbl.logoY || 0) : (lbl.headerY || 0)

  return (
    <div
      ref={cardRef}
      className={`pl-label-card tpl-${tpl} ${!cloneMode ? 'selectable' : ''} ${!cloneMode && isSlotSelected ? 'selected-slot' : ''} ${showCardBorder && tpl === 'classic' ? 'with-card-border' : ''}`}
      style={{
        fontFamily: fontOpt.family,
        '--brand-color': brandColor
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelectSlot()
        onSelectElement(null)
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const file = e.dataTransfer?.files?.[0]
        if (file && onDropExternalFile) {
          onSelectSlot()
          onDropExternalFile(file, 'overlay')
        }
      }}
    >
      {/* Dedicated Background Layer (Browser, PDF & html2canvas PNG!) */}
      <div className="pl-card-bg-layer" style={bgCfg.style}>
        {bgCfg.svgType && (
          <CardBgSvg
            type={bgCfg.svgType}
            seed={`${lbl.id}_${slotIdx}`}
            tintColor={lbl.cardBgTint || ''}
            opacityScale={(lbl.cardBgPatternOpacity ?? 100) / 100}
            rotate={lbl.cardBgRotate || 0}
            flipX={Boolean(lbl.cardBgFlipX)}
            flipY={Boolean(lbl.cardBgFlipY)}
          />
        )}
        {lbl.cardBgMode === 'image' && lbl.cardBgImage && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${lbl.cardBgImage})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: (lbl.cardBgOpacity ?? 100) / 100,
              transform: `${lbl.cardBgRotate ? `rotate(${lbl.cardBgRotate}deg)` : ''} ${lbl.cardBgFlipX ? 'scaleX(-1)' : ''} ${lbl.cardBgFlipY ? 'scaleY(-1)' : ''}`.trim() || undefined
            }}
          />
        )}
      </div>

      {/* Canva Smart Snap Guides */}
      {snapGuides.x !== null && (
        <div className="pl-snap-guide-v pl-no-print" style={{ left: `${snapGuides.x}px` }} />
      )}
      {snapGuides.y !== null && (
        <div className="pl-snap-guide-h pl-no-print" style={{ top: `${snapGuides.y}px` }} />
      )}

      {tpl === 'showcase' && <div className="pl-showcase-accent" />}

      {!cloneMode && isSlotSelected && (
        <span className="pl-slot-tag pl-no-print">Ô #{slotIdx + 1}</span>
      )}

      {tpl === 'metal' && (
        <>
          <span className="pl-rivet tl" />
          <span className="pl-rivet tr" />
          <span className="pl-rivet bl" />
          <span className="pl-rivet br" />
        </>
      )}

      {/* Draggable & Resizable Corner Ribbon */}
      {lbl.cornerRibbon && (
        <div
          className={`pl-corner-ribbon ${lbl.ribbonStyle === 'solid' ? 'style-solid' : ''} ${lbl.ribbonStyle === 'pill' ? 'style-pill' : ''} pl-selectable-wrap ${isRibbonSelected ? 'is-active' : ''} ${lbl.ribbonLocked ? 'is-locked' : ''}`}
          style={{
            color: tpl === 'minimal' ? '#111827' : (lbl.ribbonStyle === 'solid' ? '#ffffff' : (lbl.ribbonColor || '#dc2626')),
            backgroundColor: lbl.ribbonStyle === 'solid' ? (lbl.ribbonColor || '#dc2626') : (lbl.ribbonBg || 'rgba(255,255,255,0.94)'),
            transform: `translate(${lbl.ribbonX || 0}px, ${lbl.ribbonY || 0}px) scale(${(lbl.ribbonScale || 100) / 100}) rotate(${lbl.ribbonRotate || 0}deg)`,
            zIndex: lbl.ribbonZ ?? 6
          }}
          onMouseDown={(e) => startCoreDrag(e, 'ribbon')}
          onClick={(e) => {
            e.stopPropagation()
            onSelectElement('ribbon')
          }}
          onDoubleClick={(e) => {
            e.stopPropagation()
            setEditing({ type: 'ribbon' })
            setEditVal(lbl.cornerRibbon)
          }}
          title="Nhãn góc: Kéo để di chuyển • Nháy đúp để sửa chữ"
        >
          {editing?.type === 'ribbon' ? (
            <input
              autoFocus
              value={editVal}
              onChange={(e) => setEditVal(e.target.value)}
              onBlur={commitInlineEdit}
              onKeyDown={(e) => e.key === 'Enter' && commitInlineEdit()}
              style={{ font: 'inherit', width: 110, border: 'none', outline: 'none', background: 'transparent', color: 'inherit' }}
            />
          ) : (
            lbl.cornerRibbon
          )}
          {isRibbonSelected && !lbl.ribbonLocked && (
            <div className="pl-resize-handle se pl-no-print" onMouseDown={(e) => startCoreResize(e, 'ribbon', 'se')} />
          )}
        </div>
      )}

      {/* Draggable & Resizable Header */}
      {!lbl.headerHidden && (
        <div
          className="pl-brand-header"
          style={{
            position: 'relative',
            zIndex: lbl.headerZ ?? 3,
            transform: `translate(${headerOffsetX}px, ${headerOffsetY}px) rotate(${lbl.headerRotate || 0}deg)`
          }}
        >
          <div
            className={`pl-selectable-wrap ${isHeaderSelected ? 'is-active' : ''} ${lbl.headerLocked ? 'is-locked' : ''}`}
            style={{
              width: tpl === 'industrial' || lbl.headerMode === 'bar' ? '100%' : 'auto',
              maxWidth: '98%'
            }}
            onMouseDown={(e) => startCoreDrag(e, 'header')}
            onClick={(e) => {
              e.stopPropagation()
              onSelectElement('header')
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              e.stopPropagation()
              const file = e.dataTransfer?.files?.[0]
              if (file && onDropExternalFile) {
                onSelectSlot()
                onDropExternalFile(file, 'logo')
              }
            }}
            title="Tiêu đề / Logo hãng: Bấm chọn rồi nhấn Ctrl+V hoặc kéo thả ảnh từ ngoài vào để dán đè Logo"
          >
            {lbl.headerMode === 'image' && lbl.headerLogoSrc ? (
              <div style={{ height: `${logoHeightMm}mm`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <img
                  src={processedLogo}
                  alt={lbl.brandText}
                  className="pl-logo-img-el"
                  style={{ height: '100%', width: 'auto', maxWidth: '100%' }}
                />
              </div>
            ) : tpl === 'industrial' || lbl.headerMode === 'bar' ? (
              <div className="pl-brand-bar" style={{ backgroundColor: brandColor }}>
                <span
                  style={{ fontFamily: fontOpt.headerFamily, fontSize: Math.round(pillFontSize * 0.78) }}
                  onDoubleClick={(e) => {
                    e.stopPropagation()
                    setEditing({ type: 'brand' })
                    setEditVal(lbl.brandText)
                  }}
                >
                  {editing?.type === 'brand' ? (
                    <input
                      autoFocus
                      value={editVal}
                      onChange={(e) => setEditVal(e.target.value)}
                      onBlur={commitInlineEdit}
                      onKeyDown={(e) => e.key === 'Enter' && commitInlineEdit()}
                      style={{ font: 'inherit', color: '#fff', background: 'rgba(0,0,0,0.25)', border: 'none', outline: 'none', padding: '0 6px', borderRadius: 4 }}
                    />
                  ) : (lbl.brandText || 'UPTI PUMP')}
                </span>
                <span style={{ fontSize: Math.max(11, Math.round(pillFontSize * 0.48)), opacity: 0.92 }}>
                  {modelVal}
                </span>
              </div>
            ) : (
              <div
                className="pl-brand-pill"
                style={{
                  backgroundColor: brandColor,
                  border: `2.5px solid ${brandColor}`,
                  fontFamily: fontOpt.headerFamily,
                  fontSize: pillFontSize
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation()
                  setEditing({ type: 'brand' })
                  setEditVal(lbl.brandText)
                }}
              >
                {editing?.type === 'brand' ? (
                  <input
                    autoFocus
                    value={editVal}
                    onChange={(e) => setEditVal(e.target.value)}
                    onBlur={commitInlineEdit}
                    onKeyDown={(e) => e.key === 'Enter' && commitInlineEdit()}
                    style={{ font: 'inherit', color: '#fff', background: 'transparent', border: '1px dashed #fff', outline: 'none', textAlign: 'center', width: '100%' }}
                  />
                ) : (lbl.brandText || 'UPTI PUMP')}
              </div>
            )}

            {isHeaderSelected && (
              <>
                {!lbl.headerLocked && (
                  <>
                    <div className="pl-resize-handle nw pl-no-print" onMouseDown={(e) => startCoreResize(e, 'header', 'nw')} />
                    <div className="pl-resize-handle ne pl-no-print" onMouseDown={(e) => startCoreResize(e, 'header', 'ne')} />
                    <div className="pl-resize-handle sw pl-no-print" onMouseDown={(e) => startCoreResize(e, 'header', 'sw')} />
                    <div className="pl-resize-handle se pl-no-print" onMouseDown={(e) => startCoreResize(e, 'header', 'se')} />
                  </>
                )}
                <div className="pl-img-mini-bar pl-no-print" onMouseDown={(e) => e.stopPropagation()}>
                  {onRequestPasteLogo && (
                    <button type="button" onClick={onRequestPasteLogo} title="Dán ảnh Logo vừa Copy từ ngoài (hoặc nhấn Ctrl+V)">
                      Dán Logo
                    </button>
                  )}
                  {onRequestUploadLogo && (
                    <button type="button" onClick={onRequestUploadLogo} title="Chọn file ảnh Logo từ máy tính">
                      Tải Logo
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      lbl.headerMode === 'image'
                        ? onUpdateLabel({ logoScale: Math.max(35, (lbl.logoScale ?? 145) - 12) })
                        : onUpdateLabel({ headerSizeScale: Math.max(55, (lbl.headerSizeScale ?? 100) - 8) })
                    }
                  >
                    -
                  </button>
                  <span style={{ color: '#93c5fd', fontSize: 10.5, fontWeight: 700, padding: '0 3px' }}>
                    {lbl.headerMode === 'image' ? `${lbl.logoScale ?? 145}%` : `${lbl.headerSizeScale ?? 100}%`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      lbl.headerMode === 'image'
                        ? onUpdateLabel({ logoScale: Math.min(400, (lbl.logoScale ?? 145) + 12) })
                        : onUpdateLabel({ headerSizeScale: Math.min(180, (lbl.headerSizeScale ?? 100) + 8) })
                    }
                  >
                    +
                  </button>
                  <button type="button" onClick={() => onUpdateLabel({ headerLocked: !lbl.headerLocked })}>
                    {lbl.headerLocked ? 'Mở khóa' : 'Khóa'}
                  </button>
                  <button type="button" onClick={() => onUpdateLabel({ headerX: 0, headerY: 0, logoX: 0, logoY: 0, headerRotate: 0, headerSizeScale: 100, logoScale: 145 })} title="Reset vị trí">
                    ↺
                  </button>
                </div>
              </>
            )}
          </div>

          {lbl.brandSubtitle && (
            <div className="pl-brand-subtitle" style={isDarkBg ? { color: '#cbd5e1' } : undefined}>{lbl.brandSubtitle}</div>
          )}
        </div>
      )}

      {/* Body: Spec Table + Pump Image */}
      <div className={`pl-label-body ${lbl.swapSides ? 'swapped' : ''}`} style={{ position: 'relative', zIndex: 2 }}>
        {lbl.swapSides && renderPumpBox()}

        {!lbl.tableHidden ? (
          <div
            className={`pl-movable-block ${isTableSelected ? 'is-active' : ''} ${lbl.tableLocked ? 'is-locked' : ''}`}
            style={{
              width: `${lbl.tableWidthPct ?? 100}%`,
              transform: `translate(${lbl.tableX || 0}px, ${lbl.tableY || 0}px) rotate(${lbl.tableRotate || 0}deg)`,
              zIndex: lbl.tableZ ?? 2
            }}
            onMouseDown={(e) => {
              if (e.target.tagName === 'INPUT') return
              startCoreDrag(e, 'table')
            }}
            onClick={(e) => {
              e.stopPropagation()
              onSelectElement('table')
            }}
            title="Bảng thông số: Kéo để di chuyển • Kéo góc chỉnh cỡ chữ • Nháy đúp ô để sửa chữ"
          >
            <div
              className="pl-spec-table"
              style={{
                borderRadius: `${lbl.tableRadius ?? 10}px`,
                borderWidth: `${lbl.tableBorderWidth ?? 1.5}px`,
                borderColor: lbl.tableBorderColor || (tpl === 'industrial' || tpl === 'showcase' ? brandColor : '#1e293b'),
                backgroundColor: lbl.tableBgColor || '#ffffff'
              }}
            >
              {lbl.rows.map((r, rIdx) => (
                <div
                  key={rIdx}
                  className={`pl-spec-row ${lbl.zebraRows ? 'zebra' : ''}`}
                  style={{ borderBottomWidth: `${Math.max(1, (lbl.tableBorderWidth ?? 1.5) - 0.2)}px` }}
                >
                  <div
                    className={`pl-spec-key ${lbl.tintKeyCol ? 'tint' : ''}`}
                    style={{
                      fontSize: tableFontSize,
                      color: lbl.tableTextColor || '#111827',
                      backgroundColor: lbl.tintKeyCol ? (lbl.tableKeyBgColor || '#f1f5f9') : undefined,
                      borderColor: lbl.tableBorderColor || '#334155',
                      borderRightWidth: `${Math.max(1, (lbl.tableBorderWidth ?? 1.5) - 0.2)}px`
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      setEditing({ type: 'row', rowIdx: rIdx, field: 'key' })
                      setEditVal(r.key)
                    }}
                  >
                    {editing?.type === 'row' && editing.rowIdx === rIdx && editing.field === 'key' ? (
                      <input
                        autoFocus
                        value={editVal}
                        onChange={(e) => setEditVal(e.target.value)}
                        onBlur={commitInlineEdit}
                        onKeyDown={(e) => e.key === 'Enter' && commitInlineEdit()}
                        style={{ font: 'inherit', width: '100%', border: '1px solid #2563eb', outline: 'none', background: '#eff6ff' }}
                      />
                    ) : r.key}
                  </div>
                  <div
                    className="pl-spec-val"
                    style={{
                      fontSize: tableFontSize + 0.5,
                      color: lbl.tableTextColor || '#090d16',
                      borderColor: lbl.tableBorderColor || '#334155'
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation()
                      setEditing({ type: 'row', rowIdx: rIdx, field: 'value' })
                      setEditVal(r.value)
                    }}
                  >
                    {editing?.type === 'row' && editing.rowIdx === rIdx && editing.field === 'value' ? (
                      <input
                        autoFocus
                        value={editVal}
                        onChange={(e) => setEditVal(e.target.value)}
                        onBlur={commitInlineEdit}
                        onKeyDown={(e) => e.key === 'Enter' && commitInlineEdit()}
                        style={{ font: 'inherit', width: '100%', border: '1px solid #2563eb', outline: 'none', background: '#eff6ff' }}
                      />
                    ) : r.value}
                  </div>
                </div>
              ))}
            </div>

            {isTableSelected && (
              <>
                {!lbl.tableLocked && (
                  <>
                    <div className="pl-resize-handle se pl-no-print" onMouseDown={(e) => startCoreResize(e, 'table', 'se')} />
                    <div className="pl-resize-handle e pl-no-print" onMouseDown={(e) => startCoreResize(e, 'table', 'e')} />
                  </>
                )}
                <div className="pl-img-mini-bar pl-no-print" onMouseDown={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => onUpdateLabel({ tableSizeScale: Math.max(65, (lbl.tableSizeScale ?? 100) - 6) })}>A-</button>
                  <span style={{ color: '#93c5fd', fontSize: 10.5, fontWeight: 700, padding: '0 3px' }}>{lbl.tableSizeScale ?? 100}%</span>
                  <button type="button" onClick={() => onUpdateLabel({ tableSizeScale: Math.min(165, (lbl.tableSizeScale ?? 100) + 6) })}>A+</button>
                  <button type="button" onClick={() => onUpdateLabel({ swapSides: !lbl.swapSides })} title="Đổi bên Bảng ↔ Ảnh">⇄</button>
                  <button type="button" onClick={() => onUpdateLabel({ tableLocked: !lbl.tableLocked })}>{lbl.tableLocked ? '🔒' : '🔓'}</button>
                  <button type="button" onClick={() => onUpdateLabel({ tableX: 0, tableY: 0, tableWidthPct: 100, tableSizeScale: 100, tableRotate: 0 })}>↺</button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div />
        )}

        {!lbl.swapSides && renderPumpBox()}
      </div>

      {/* Draggable Bottom Badges / Hotline / Footer */}
      {!lbl.footerHidden && (lbl.badges?.length > 0 || lbl.footerText || lbl.hotlineBadge) && (
        <div
          className={`pl-label-bottom pl-movable-block ${isFooterSelected ? 'is-active' : ''} ${lbl.footerLocked ? 'is-locked' : ''}`}
          style={{
            position: 'relative',
            zIndex: lbl.footerZ ?? 3,
            transform: `translate(${lbl.footerX || 0}px, ${lbl.footerY || 0}px) scale(${(lbl.footerScale || 100) / 100})`
          }}
          onMouseDown={(e) => startCoreDrag(e, 'footer')}
          onClick={(e) => {
            e.stopPropagation()
            onSelectElement('footer')
          }}
          title="Chân tem & Chứng nhận: Kéo để di chuyển"
        >
          {lbl.badges?.length > 0 && (
            <div className="pl-badges-strip">
              {lbl.badges.map((b) => (
                <span key={b} className="pl-cert-badge">{b}</span>
              ))}
            </div>
          )}
          {lbl.footerText && (
            <div className="pl-label-footer" style={isDarkBg ? { color: '#e2e8f0' } : undefined}>
              {lbl.footerText}
            </div>
          )}
          {lbl.hotlineBadge && (
            <span className="pl-cert-badge" style={{ background: brandColor, color: '#fff', borderColor: brandColor }}>
              ☎ {lbl.hotlineBadge}
            </span>
          )}
        </div>
      )}

      {/* Free-Form Custom Canva Elements (Text, Stickers, Shapes, QR, Extra Images) */}
      {customElements.map((el) => (
        <FreeCanvasElement
          key={el.id}
          el={el}
          isSelected={selectedElementPart === `custom:${el.id}`}
          previewZoom={previewZoom}
          cardRef={cardRef}
          peerRects={customElements}
          snapEnabled={snapEnabled}
          onSelect={() => {
            onSelectSlot()
            onSelectElement(`custom:${el.id}`)
          }}
          onBeginDrag={onBeginDrag}
          onLiveUpdate={(patch) => updateCustomElement(el.id, patch, true)}
          onEndDrag={onEndDrag}
          onCommitUpdate={(patch) => updateCustomElement(el.id, patch, false)}
          onDuplicate={() => duplicateCustomElement(el)}
          onDelete={() => deleteCustomElement(el.id)}
          onChangeZ={(dir) => changeCustomElementZ(el.id, dir)}
          onSnapGuides={setSnapGuides}
        />
      ))}
    </div>
  )
}

export default function PumpLabelPage() {
  const toast = useToast()
  const authCtx = useAuth()
  const currentUser = authCtx?.profile || authCtx?.user || null

  const fileInputRef = useRef(null)
  const logoFileInputRef = useRef(null)
  const bgFileInputRef = useRef(null)
  const sharedBgInputRef = useRef(null)
  const extraLayerImgRef = useRef(null)
  const sheetRefs = useRef({})

  // Studio UI State
  const [toolTab, setToolTab] = useState('templates') // 'templates' | 'catalog' | 'text' | 'elements' | 'bg' | 'uploads' | 'layers'
  const [drawerCollapsed, setDrawerCollapsed] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 860 : false))
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false)
  const [mobileRailHidden, setMobileRailHidden] = useState(false)
  const [selectedPart, setSelectedPart] = useState(null) // null | { sheetIdx, slotIdx, part }
  const [snapEnabled, setSnapEnabled] = useState(true)

  // Background & Sticker filter
  const [bgCategory, setBgCategory] = useState('all')
  const [bgSearch, setBgSearch] = useState('')
  const [stickerCategory, setStickerCategory] = useState('all')
  const [externalLogoUrl, setExternalLogoUrl] = useState('')

  // Cloud Templates & Shared Backgrounds
  const [cloudTemplates, setCloudTemplates] = useState([])
  const [tplFilterCat, setTplFilterCat] = useState('Tất cả')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [saveTplName, setSaveTplName] = useState('')
  const [saveTplCat, setSaveTplCat] = useState('Chung')
  const [savingCloud, setSavingCloud] = useState(false)

  const [sharedBackgrounds, setSharedBackgrounds] = useState([])
  const [uploadingSharedBg, setUploadingSharedBg] = useState(false)

  // QR generator quick input
  const [qrInput, setQrInput] = useState('https://maybomchinhhangtt.com')

  // Sheet layout & print configuration
  const [layoutMode, setLayoutMode] = useState('2up') // '2up' | '4up' | '6up' | '1up'
  const [orientation, setOrientation] = useState('portrait') // 'portrait' | 'landscape'
  const [sheetPaddingMm, setSheetPaddingMm] = useState(9)
  const [cloneMode, setCloneMode] = useState(true)
  const [showCutLines, setShowCutLines] = useState(true)
  const [showCardBorder, setShowCardBorder] = useState(false)
  const [previewZoom, setPreviewZoom] = useState(() => {
    if (typeof window !== 'undefined' && window.innerWidth <= 860) {
      return Math.max(0.32, Math.min(0.48, Number(((window.innerWidth - 36) / 794).toFixed(2))))
    }
    return 0.65
  })
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 860 : false))
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 860)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Sheets & Undo/Redo stacks
  const [sheets, setSheets] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DRAFT)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {}
    return [
      {
        id: uid(),
        slots: Array.from({ length: 6 }, () => createDefaultLabel())
      }
    ]
  })
  const [historyPast, setHistoryPast] = useState([])
  const [historyFuture, setHistoryFuture] = useState([])

  const [activeSheetIdx, setActiveSheetIdx] = useState(0)
  const [activeSlotIdx, setActiveSlotIdx] = useState(0)

  // Catalog auto-fill data
  const [catalogItems, setCatalogItems] = useState([])
  const [catalogSearch, setCatalogSearch] = useState('')

  // Legacy local templates (kept so user can view or migrate to Cloud in 1 click)
  const [localTemplates, setLocalTemplates] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVED)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  // Subscribe to Cloud Templates & Shared Backgrounds
  useEffect(() => {
    const unsubTpl = subscribePumpLabelTemplates((list) => setCloudTemplates(list))
    const unsubBg = subscribePumpLabelBackgrounds((list) => setSharedBackgrounds(list))
    return () => {
      if (unsubTpl) unsubTpl()
      if (unsubBg) unsubBg()
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DRAFT, JSON.stringify(sheets))
    } catch {}
  }, [sheets])

  useEffect(() => {
    let cancelled = false
    fetch('/web_catalog.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setCatalogItems(data)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const commitSheetsChange = useCallback((updater) => {
    setSheets((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      setHistoryPast((h) => [...h.slice(-28), prev])
      setHistoryFuture([])
      return next
    })
  }, [])

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return
    const previous = historyPast[historyPast.length - 1]
    setHistoryPast((h) => h.slice(0, -1))
    setHistoryFuture((f) => [sheets, ...f])
    setSheets(previous)
  }, [historyPast, sheets])

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return
    const next = historyFuture[0]
    setHistoryFuture((f) => f.slice(1))
    setHistoryPast((h) => [...h, sheets])
    setSheets(next)
  }, [historyFuture, sheets])

  const slotCountForLayout = layoutMode === '1up' ? 1 : layoutMode === '4up' ? 4 : layoutMode === '6up' ? 6 : 2
  const currentSheet = sheets[activeSheetIdx] || sheets[0]
  const effectiveSlotIdx = cloneMode ? 0 : Math.min(activeSlotIdx, slotCountForLayout - 1)
  const activeLabel = currentSheet?.slots?.[effectiveSlotIdx] || createDefaultLabel()

  const applyPatchToSheets = (prev, sheetIndex, slotIndex, patch) =>
    prev.map((sh, sIdx) => {
      if (sIdx !== sheetIndex) return sh
      const paddedSlots = [...sh.slots]
      while (paddedSlots.length < 6) paddedSlots.push(createDefaultLabel())
      return {
        ...sh,
        slots: paddedSlots.map((slot, idx) => {
          if (cloneMode || idx === slotIndex) {
            const patched = { ...slot, ...patch, id: slot.id }
            if (patch.customElements) {
              patched.customElements = patch.customElements.map((el) => ({ ...el }))
            }
            if (patch.rows) {
              patched.rows = patch.rows.map((r) => ({ ...r }))
            }
            return patched
          }
          return slot
        })
      }
    })

  const updateLabelAt = useCallback((sheetIndex, slotIndex, patch) => {
    commitSheetsChange((prev) => applyPatchToSheets(prev, sheetIndex, slotIndex, patch))
  }, [cloneMode, commitSheetsChange])

  const updateLabelLiveAt = useCallback((sheetIndex, slotIndex, patch) => {
    setSheets((prev) => applyPatchToSheets(prev, sheetIndex, slotIndex, patch))
  }, [cloneMode])

  const handleBeginDrag = useCallback(() => sheets, [sheets])

  const handleEndDrag = useCallback((snapshotBeforeDrag) => {
    if (!snapshotBeforeDrag) return
    setSheets((cur) => {
      if (cur !== snapshotBeforeDrag) {
        setHistoryPast((h) => [...h.slice(-28), snapshotBeforeDrag])
        setHistoryFuture([])
      }
      return cur
    })
  }, [])

  const updateActiveLabel = useCallback((patch) => {
    updateLabelAt(activeSheetIdx, effectiveSlotIdx, patch)
  }, [updateLabelAt, activeSheetIdx, effectiveSlotIdx])

  // Currently selected custom element (if any)
  const activePartName =
    selectedPart && selectedPart.sheetIdx === activeSheetIdx && (cloneMode || selectedPart.slotIdx === effectiveSlotIdx)
      ? selectedPart.part
      : null

  const activeCustomElement = useMemo(() => {
    if (!activePartName?.startsWith('custom:')) return null
    const cid = activePartName.slice(7)
    return (activeLabel.customElements || []).find((el) => el.id === cid) || null
  }, [activePartName, activeLabel.customElements])

  const updateActiveCustomEl = useCallback((patch) => {
    if (!activeCustomElement) return
    const next = (activeLabel.customElements || []).map((el) =>
      el.id === activeCustomElement.id ? { ...el, ...patch } : el
    )
    updateActiveLabel({ customElements: next })
  }, [activeCustomElement, activeLabel.customElements, updateActiveLabel])

  // Keyboard shortcuts: Undo/Redo, Delete, Ctrl+D Duplicate, Arrow Nudge, Escape
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable

      if (e.key === 'Escape') {
        if (!isTyping) setSelectedPart(null)
        return
      }
      if (isTyping) return

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault()
        handleUndo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault()
        handleRedo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && activeCustomElement) {
        e.preventDefault()
        const copy = { ...activeCustomElement, id: uid(), x: (activeCustomElement.x || 0) + 12, y: (activeCustomElement.y || 0) + 12 }
        updateActiveLabel({ customElements: [...(activeLabel.customElements || []), copy] })
        setSelectedPart({ sheetIdx: activeSheetIdx, slotIdx: effectiveSlotIdx, part: `custom:${copy.id}` })
        return
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && activeCustomElement) {
        e.preventDefault()
        updateActiveLabel({ customElements: (activeLabel.customElements || []).filter((el) => el.id !== activeCustomElement.id) })
        setSelectedPart(null)
        return
      }
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && activePartName) {
        e.preventDefault()
        const step = e.shiftKey ? 5 : 1
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0

        if (activeCustomElement && !activeCustomElement.locked) {
          updateActiveCustomEl({ x: (activeCustomElement.x || 0) + dx, y: (activeCustomElement.y || 0) + dy })
        } else if (activePartName === 'header' && !activeLabel.headerLocked) {
          if (activeLabel.headerMode === 'image') {
            updateActiveLabel({ logoX: (activeLabel.logoX || 0) + dx, logoY: (activeLabel.logoY || 0) + dy })
          } else {
            updateActiveLabel({ headerX: (activeLabel.headerX || 0) + dx, headerY: (activeLabel.headerY || 0) + dy })
          }
        } else if (activePartName === 'table' && !activeLabel.tableLocked) {
          updateActiveLabel({ tableX: (activeLabel.tableX || 0) + dx, tableY: (activeLabel.tableY || 0) + dy })
        } else if (activePartName === 'pump' && !activeLabel.pumpLocked) {
          updateActiveLabel({ imageX: (activeLabel.imageX || 0) + dx, imageY: (activeLabel.imageY || 0) + dy })
        } else if (activePartName === 'ribbon' && !activeLabel.ribbonLocked) {
          updateActiveLabel({ ribbonX: (activeLabel.ribbonX || 0) + dx, ribbonY: (activeLabel.ribbonY || 0) + dy })
        } else if (activePartName === 'footer' && !activeLabel.footerLocked) {
          updateActiveLabel({ footerX: (activeLabel.footerX || 0) + dx, footerY: (activeLabel.footerY || 0) + dy })
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleUndo, handleRedo, activeCustomElement, activePartName, activeLabel, activeSheetIdx, effectiveSlotIdx, updateActiveLabel, updateActiveCustomEl])

  // Context-aware Clipboard paste handler (Ctrl+V -> Logo if Header selected, Overlay if Shift+Ctrl+V or Image layer selected, else Pump)
  const applyPastedImageDataUrl = useCallback((dataUrl, targetMode = 'auto') => {
    if (!dataUrl) return
    const resolvedTarget =
      targetMode !== 'auto'
        ? targetMode
        : (activePartName === 'header' || activePartName === 'logo')
          ? 'logo'
          : activeCustomElement?.type === 'image'
            ? 'replace_custom_img'
            : 'pump'

    if (resolvedTarget === 'logo') {
      updateActiveLabel({
        headerMode: 'image',
        headerLogoSrc: dataUrl,
        logoRemoveWhiteBg: true,
        logoTrimBg: true,
        logoScale: 150,
        logoX: 0,
        logoY: 0
      })
      toast('Đã dán ảnh ngoài làm Logo hãng đầu tem!', 'success')
    } else if (resolvedTarget === 'replace_custom_img' && activeCustomElement) {
      updateActiveCustomEl({ src: dataUrl })
      toast('Đã thay ảnh mới vào lớp đang chọn!', 'success')
    } else if (resolvedTarget === 'overlay') {
      const newId = uid()
      const next = [
        ...(activeLabel.customElements || []),
        {
          id: newId,
          type: 'image',
          src: dataUrl,
          removeWhiteBg: true,
          opaqueBg: false,
          bgColor: '#ffffff',
          borderRadius: 6,
          x: 115,
          y: 10,
          w: 165,
          h: 48,
          rotate: 0,
          opacity: 100,
          locked: false,
          hidden: false,
          z: 14
        }
      ]
      updateActiveLabel({ customElements: next })
      setSelectedPart({ sheetIdx: activeSheetIdx, slotIdx: effectiveSlotIdx, part: `custom:${newId}` })
      toast('Đã dán đè ảnh thành lớp nổi tự do (kéo thả tùy ý)!', 'success')
    } else {
      updateActiveLabel({ imageSrc: dataUrl, cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0 })
      toast('Đã dán ảnh máy bơm từ Clipboard!', 'success')
    }
  }, [activePartName, activeCustomElement, activeLabel.customElements, activeSheetIdx, effectiveSlotIdx, updateActiveLabel, updateActiveCustomEl, toast])

  const readClipboardImageTo = async (targetMode = 'logo') => {
    try {
      if (!navigator.clipboard?.read) {
        toast('Hãy bấm chọn khung rồi nhấn tổ hợp phím Ctrl + V để dán ảnh vừa copy!', 'info')
        return
      }
      const items = await navigator.clipboard.read()
      for (const item of items) {
        const imgType = item.types.find((t) => t.startsWith('image/'))
        if (imgType) {
          const blob = await item.getType(imgType)
          const file = new File([blob], 'clipboard.png', { type: imgType })
          const dataUrl = await compressLocalUpload(file, 1000, true)
          applyPastedImageDataUrl(dataUrl, targetMode)
          return
        }
      }
      toast('Chưa có ảnh trong Clipboard! Hãy Copy ảnh (hoặc chụp Win+Shift+S) rồi thử lại.', 'warning')
    } catch {
      toast('Hãy nhấn trực tiếp phím Ctrl + V trên bàn phím để dán ảnh vừa copy!', 'info')
    }
  }

  const handleDropExternalFile = async (file, targetMode = 'overlay') => {
    if (!file || !file.type.startsWith('image/')) return
    const dataUrl = await compressLocalUpload(file, 1050, true)
    applyPastedImageDataUrl(dataUrl, targetMode)
  }

  useEffect(() => {
    const onPaste = async (e) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (const it of items) {
        if (it.type.startsWith('image/')) {
          e.preventDefault()
          const file = it.getAsFile()
          if (!file) continue
          const dataUrl = await compressLocalUpload(file, 1050, true)
          applyPastedImageDataUrl(dataUrl, e.shiftKey ? 'overlay' : 'auto')
          break
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [applyPastedImageDataUrl])

  // Add Free-Form Elements
  const addCustomElement = (elPartial) => {
    const newEl = {
      id: uid(),
      x: 26,
      y: 26,
      w: 150,
      h: 36,
      rotate: 0,
      opacity: 100,
      locked: false,
      hidden: false,
      z: 8,
      ...elPartial
    }
    const next = [...(activeLabel.customElements || []), newEl]
    updateActiveLabel({ customElements: next })
    setSelectedPart({ sheetIdx: activeSheetIdx, slotIdx: effectiveSlotIdx, part: `custom:${newEl.id}` })
  }

  const handleRowChange = (rowIdx, field, val) => {
    const nextRows = activeLabel.rows.map((r, i) => (i === rowIdx ? { ...r, [field]: val } : r))
    updateActiveLabel({ rows: nextRows })
  }

  const handleMoveRow = (rowIdx, dir) => {
    const target = rowIdx + dir
    if (target < 0 || target >= activeLabel.rows.length) return
    const next = [...activeLabel.rows]
    const [moved] = next.splice(rowIdx, 1)
    next.splice(target, 0, moved)
    updateActiveLabel({ rows: next })
  }

  const handleAddRow = () => {
    if (activeLabel.rows.length >= 10) return toast('Tối đa 10 dòng thông số!', 'warning')
    updateActiveLabel({ rows: [...activeLabel.rows, { key: 'Pipe', value: 'DN50 / Ø60' }] })
  }

  const handleRemoveRow = (rowIdx) => {
    if (activeLabel.rows.length <= 1) return toast('Cần ít nhất 1 dòng thông số!', 'warning')
    updateActiveLabel({ rows: activeLabel.rows.filter((_, i) => i !== rowIdx) })
  }

  const handleSwitchRowLang = (lang) => {
    const targetKeys = lang === 'vi' ? ROW_TEMPLATES_VI : ROW_TEMPLATES_EN
    updateActiveLabel({
      rows: activeLabel.rows.map((r, i) => ({ ...r, key: targetKeys[i] || r.key }))
    })
  }

  const handlePickCatalogItem = (item) => {
    const parsed = parseCatalogSpecs(item)
    updateActiveLabel(parsed)
    toast(`✅ Đã nạp ${item.code || item.name}`, 'success')
  }

  const handleUploadPumpImage = async (file) => {
    if (!file) return
    const dataUrl = await compressLocalUpload(file, 1100, true)
    if (dataUrl) {
      updateActiveLabel({ imageSrc: dataUrl, cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0 })
      toast('🖼️ Đã tải ảnh bơm lên tem!', 'success')
    }
  }

  const handleUploadLogoImage = async (file) => {
    if (!file) return
    const dataUrl = await compressLocalUpload(file, 950, true)
    if (dataUrl) {
      updateActiveLabel({ headerMode: 'image', headerLogoSrc: dataUrl, logoScale: 135, logoX: 0, logoY: 0 })
      toast('🏷️ Đã dùng ảnh logo riêng!', 'success')
    }
  }

  const handleUploadBgImage = async (file) => {
    if (!file) return
    const dataUrl = await compressLocalUpload(file, 1200, false)
    if (dataUrl) {
      updateActiveLabel({ cardBgMode: 'image', cardBgImage: dataUrl, cardBgOpacity: 100 })
      toast('🌄 Đã đặt ảnh nền cho tem!', 'success')
    }
  }

  const handleUploadExtraLayerImg = async (file) => {
    if (!file) return
    const dataUrl = await compressLocalUpload(file, 800, true)
    if (dataUrl) {
      addCustomElement({
        type: 'image',
        src: dataUrl,
        x: 30,
        y: 30,
        w: 75,
        h: 75,
        z: 9
      })
      toast('✨ Đã chèn lớp ảnh phụ lên tem!', 'success')
    }
  }

  const handleUploadSharedBg = async (file) => {
    if (!file || uploadingSharedBg) return
    setUploadingSharedBg(true)
    try {
      const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 32)
      const saved = await uploadSharedLabelBackground({
        fileOrDataUrl: file,
        name: cleanName,
        user: currentUser
      })
      updateActiveLabel({ cardBgMode: 'image', cardBgImage: saved.url, cardBgOpacity: 100 })
      toast('☁️ Đã tải ảnh lên Kho Nền Chung Cả Team!', 'success')
    } catch (err) {
      toast('Lỗi tải nền chung: ' + err.message, 'error')
    } finally {
      setUploadingSharedBg(false)
    }
  }

  const handleAddSheet = () => {
    const base = activeLabel
    commitSheetsChange((prev) => [
      ...prev,
      {
        id: uid(),
        slots: Array.from({ length: 6 }, () => cloneLabelDeep(base))
      }
    ])
    setActiveSheetIdx(sheets.length)
    toast('📄 Đã thêm trang A4 mới!', 'success')
  }

  const handleRemoveSheet = (idx) => {
    if (sheets.length <= 1) return
    commitSheetsChange((prev) => prev.filter((_, i) => i !== idx))
    setActiveSheetIdx(Math.max(0, idx - 1))
  }

  const openSaveTemplateModal = () => {
    const modelVal = activeLabel.rows.find((r) => /model/i.test(r.key))?.value || activeLabel.rows[0]?.value || 'Tem mới'
    setSaveTplName(`${activeLabel.brandText} — ${modelVal}`)
    const brandUpper = (activeLabel.brandText || '').toUpperCase()
    if (brandUpper.includes('UPTI')) setSaveTplCat('UPTI')
    else if (brandUpper.includes('SELANNI')) setSaveTplCat('SELANNI')
    else if (brandUpper.includes('MASTRA')) setSaveTplCat('MASTRA')
    else setSaveTplCat('Chung')
    setShowSaveModal(true)
  }

  const handleConfirmSaveCloudTemplate = async (e) => {
    if (e) e.preventDefault()
    if (savingCloud) return
    setSavingCloud(true)
    try {
      const res = await savePumpLabelTemplateCloud({
        name: saveTplName,
        category: saveTplCat,
        label: cloneLabelDeep(activeLabel),
        user: currentUser
      })
      const kb = Math.max(1, Math.round((res.sizeBytes || 2500) / 1024 * 10) / 10)
      toast(`☁️ Đã lưu mẫu "${res.name}" lên Cloud chung (~${kb} KB)!`, 'success')
      setShowSaveModal(false)
    } catch (err) {
      toast('Lỗi lưu Cloud: ' + err.message, 'error')
    } finally {
      setSavingCloud(false)
    }
  }

  const handleMigrateLocalToCloud = async (lt) => {
    try {
      await savePumpLabelTemplateCloud({
        name: lt.name,
        category: 'Chung',
        label: lt.label,
        user: currentUser
      })
      const next = localTemplates.filter((x) => x.id !== lt.id)
      setLocalTemplates(next)
      try { localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(next)) } catch {}
      toast(`☁️ Đã chuyển "${lt.name}" lên Cloud chung!`, 'success')
    } catch (err) {
      toast('Lỗi chuyển Cloud: ' + err.message, 'error')
    }
  }

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase()
    if (!q) return catalogItems.slice(0, 18)
    return catalogItems
      .filter((it) =>
        (it.code || '').toLowerCase().includes(q) ||
        (it.name || '').toLowerCase().includes(q) ||
        (it.webBrand || '').toLowerCase().includes(q)
      )
      .slice(0, 35)
  }, [catalogItems, catalogSearch])

  const filteredBgPresets = useMemo(() => {
    const q = bgSearch.trim().toLowerCase()
    return CARD_BG_PRESETS.filter((b) => {
      if (bgCategory !== 'all' && b.cat !== bgCategory) return false
      if (q && !b.label.toLowerCase().includes(q) && !b.id.toLowerCase().includes(q)) return false
      return true
    })
  }, [bgCategory, bgSearch])

  const filteredCloudTemplates = useMemo(() => {
    if (tplFilterCat === 'Tất cả') return cloudTemplates
    return cloudTemplates.filter((t) => (t.category || 'Chung') === tplFilterCat)
  }, [cloudTemplates, tplFilterCat])

  const captureActiveSheetCanvas = async () => {
    const node = sheetRefs.current[currentSheet.id]
    if (!node) throw new Error('Không tìm thấy khung A4!')
    if (document.fonts?.ready) {
      await document.fonts.ready
    }
    const origImgs = Array.from(node.querySelectorAll('img'))
    const fittedSizes = origImgs.map((img) => {
      const boxW = img.offsetWidth
      const boxH = img.offsetHeight
      const natW = img.naturalWidth
      const natH = img.naturalHeight
      if (!boxW || !boxH || !natW || !natH) return null
      const fit = Math.min(boxW / natW, boxH / natH)
      return {
        w: Math.round(natW * fit * 100) / 100,
        h: Math.round(natH * fit * 100) / 100
      }
    })
    return await html2canvas(node, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      ignoreElements: (el) => Boolean(el.classList?.contains('pl-no-print')),
      onclone: (clonedDoc) => {
        const clonedScaler = clonedDoc.querySelector('.pl-sheet-scaler')
        if (clonedScaler) clonedScaler.style.transform = 'none'
        const clonedSheet = clonedDoc.querySelector(`[data-pl-sheet-id="${currentSheet.id}"]`)
        if (clonedSheet) {
          const clonedImgs = Array.from(clonedSheet.querySelectorAll('img'))
          clonedImgs.forEach((clonedImg, idx) => {
            const fit = fittedSizes[idx]
            if (!fit) return
            clonedImg.style.width = `${fit.w}px`
            clonedImg.style.height = `${fit.h}px`
            clonedImg.style.maxWidth = 'none'
            clonedImg.style.maxHeight = 'none'
            clonedImg.style.objectFit = 'fill'
          })
        }
      }
    })
  }

  const handleDownloadPng = async () => {
    if (exporting) return
    setExporting(true)
    try {
      const canvas = await captureActiveSheetCanvas()
      const modelVal = (activeLabel.rows[0]?.value || 'pump').replace(/[^a-zA-Z0-9_-]/g, '-')
      const link = document.createElement('a')
      link.download = `Tem-A4-${activeLabel.brandText.replace(/\s+/g, '-')}-${modelVal}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      toast('🖼️ Đã tải ảnh PNG tờ A4 sắc nét!', 'success')
    } catch (err) {
      toast('Lỗi xuất ảnh: ' + err.message, 'error')
    } finally {
      setExporting(false)
    }
  }

  const handleCopyPng = async () => {
    if (exporting) return
    setExporting(true)
    try {
      const canvas = await captureActiveSheetCanvas()
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('Không tạo được ảnh PNG!')
      const isMob = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth <= 860
      if (isMob && navigator.share) {
        const file = new File([blob], `Tem-A4-${Date.now()}.png`, { type: 'image/png' })
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file] })
          toast('📤 Đã mở chia sẻ ảnh nét HD sang Zalo!', 'success')
          return
        }
      }
      if (!navigator.clipboard?.write) {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `Tem-A4-${Date.now()}.png`
        a.click()
        URL.revokeObjectURL(url)
        toast('🖼️ Đã tải ảnh PNG nét cao về máy để gửi Zalo!', 'success')
        return
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      toast('📋 Đã copy ảnh tờ A4! Mở Zalo Ctrl+V gửi luôn!', 'success')
    } catch (err) {
      if (err?.name !== 'AbortError') toast(err.message, 'error')
    } finally {
      setExporting(false)
    }
  }

  const toggleBadge = (b) => {
    const cur = activeLabel.badges || []
    const next = cur.includes(b) ? cur.filter((x) => x !== b) : [...cur, b]
    updateActiveLabel({ badges: next })
  }

  const resetAllCorePositions = () => {
    updateActiveLabel({
      headerX: 0, headerY: 0, logoX: 0, logoY: 0, headerRotate: 0, headerSizeScale: 100, logoScale: 145,
      tableX: 0, tableY: 0, tableWidthPct: 100, tableSizeScale: 100, tableRotate: 0,
      imageX: 0, imageY: 0, imageRotate: 0, imageScale: 112,
      ribbonX: 0, ribbonY: 0, ribbonScale: 100, ribbonRotate: 0,
      footerX: 0, footerY: 0, footerScale: 100
    })
    toast('↺ Đã căn chuẩn lại vị trí tất cả khối chính!', 'success')
  }

  const RAIL_TABS = [
    { id: 'templates', Icon: Grid3x3, label: 'Mẫu & A4' },
    { id: 'catalog', Icon: Search, label: 'Bảng giá' },
    { id: 'text', Icon: Type, label: 'Chữ & Bảng' },
    { id: 'elements', Icon: Sparkles, label: 'Sticker & QR' },
    { id: 'bg', Icon: Palette, label: `Nền (${CARD_BG_PRESETS.length})` },
    { id: 'uploads', Icon: ImageIcon, label: 'Ảnh & Logo' },
    { id: 'layers', Icon: Layers, label: 'Lớp' }
  ]

  return (
    <div className="pl-page-wrap">
      <style>{`@media print { @page { size: A4 ${orientation}; margin: 0; } }`}</style>

      {/* Hidden File Inputs */}
      <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { handleUploadPumpImage(e.target.files?.[0]); e.target.value = '' }} />
      <input ref={logoFileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { handleUploadLogoImage(e.target.files?.[0]); e.target.value = '' }} />
      <input ref={bgFileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { handleUploadBgImage(e.target.files?.[0]); e.target.value = '' }} />
      <input ref={sharedBgInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { handleUploadSharedBg(e.target.files?.[0]); e.target.value = '' }} />
      <input ref={extraLayerImgRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { handleUploadExtraLayerImg(e.target.files?.[0]); e.target.value = '' }} />

      {/* Top Canva Studio Toolbar */}
      <div className="pl-topbar pl-no-print">
        <div className="pl-topbar-brand">
          <div
            style={{
              width: isMobile ? 30 : 34,
              height: isMobile ? 30 : 34,
              borderRadius: 9,
              background: 'var(--accent-s)',
              color: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <Tag size={isMobile ? 16 : 18} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <h2 style={{ margin: 0, fontSize: isMobile ? 14 : 15.5, fontWeight: 800 }}>
                {isMobile ? 'Studio Tem A4' : 'Canva Studio Tem Bơm A4'}
              </h2>
              <span className="pl-topbar-badge">PRO</span>
            </div>
            {!isMobile && (
              <div style={{ fontSize: 11, color: 'var(--text2)' }}>
                Kéo thả tự do mọi thành phần • 92+ nền Vector sắc nét • Phím mũi tên căn chỉnh 1px • Ctrl+V dán ảnh
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn xs" disabled={historyPast.length === 0} onClick={handleUndo} title="Hoàn tác (Ctrl+Z)" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Undo2 size={14} />
            {!isMobile && <span>Hoàn tác</span>}
          </button>
          <button type="button" className="btn xs" disabled={historyFuture.length === 0} onClick={handleRedo} title="Làm lại (Ctrl+Y)" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Redo2 size={14} />
            {!isMobile && <span>Làm lại</span>}
          </button>
          {!isMobile && <span style={{ color: 'var(--border2)' }}>|</span>}
          <button type="button" className="btn sm" onClick={openSaveTemplateModal} style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Save size={14} />
            <span>{isMobile ? `Lưu (${cloudTemplates.length})` : `Lưu Mẫu Chung (${cloudTemplates.length})`}</span>
          </button>
          <button type="button" className="btn sm" onClick={handleCopyPng} disabled={exporting} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Copy size={14} />
            <span>{exporting ? 'Đang xử lý...' : isMobile ? 'Zalo' : 'Copy Ảnh Zalo'}</span>
          </button>
          <button type="button" className="btn sm" onClick={handleDownloadPng} disabled={exporting} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ImageIcon size={14} />
            <span>{isMobile ? 'PNG' : 'Tải PNG A4'}</span>
          </button>
          <button type="button" className="btn primary sm" onClick={() => window.print()} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Printer size={14} />
            <span>{isMobile ? 'In PDF' : 'In / Xuất PDF A4'}</span>
          </button>
        </div>
      </div>

      {/* Cloud Save Modal */}
      {showSaveModal && (
        <div
          className="pl-no-print"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            zIndex: 999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16
          }}
          onClick={() => setShowSaveModal(false)}
        >
          <form
            onSubmit={handleConfirmSaveCloudTemplate}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 430,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 18,
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: 12
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 15 }}>☁️ Lưu Mẫu Tem Lên Cloud Cả Team</strong>
              <button type="button" className="btn xs ghost" onClick={() => setShowSaveModal(false)}>✕</button>
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text2)', background: 'var(--bg)', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)' }}>
              💡 Chỉ lưu cấu hình chữ &amp; đường dẫn ảnh nén (<strong>~2–4 KB/mẫu</strong> — lưu hàng chục nghìn mẫu vẫn không tốn dung lượng Cloud!).
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Tên mẫu tem:</label>
              <input
                autoFocus
                required
                className="input"
                value={saveTplName}
                onChange={(e) => setSaveTplName(e.target.value)}
                placeholder="VD: UPTI 3M50-200/22 Chuẩn Kho"
              />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 5 }}>Nhóm phân loại:</label>
              <div className="pl-chip-row">
                {TPL_CATEGORIES.filter((c) => c !== 'Tất cả').map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`pl-chip ${saveTplCat === cat ? 'active' : ''}`}
                    onClick={() => setSaveTplCat(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
              <button type="button" className="btn sm" onClick={() => setShowSaveModal(false)}>Hủy</button>
              <button type="submit" className="btn sm primary" disabled={savingCloud}>
                {savingCloud ? '⏳ Đang đồng bộ...' : '☁️ Lưu Cho Cả Team'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main 4-Zone Canva Studio */}
      <div className={`pl-studio ${drawerCollapsed ? 'drawer-collapsed' : ''} ${!mobileInspectorOpen ? 'mobile-inspector-hidden' : ''} ${mobileRailHidden ? 'mobile-rail-hidden' : ''}`}>
        {isMobile && mobileRailHidden && (
          <button
            type="button"
            className="pl-mobile-fab pl-no-print"
            onClick={() => setMobileRailHidden(false)}
          >
            <SlidersHorizontal size={15} />
            <span>Công cụ sửa</span>
          </button>
        )}
        {/* 1. LEFT ICON RAIL (Canva Mobile Bottom Tool Rail) */}
        <div className="pl-rail pl-no-print">
          {isMobile && (
            <button
              type="button"
              className="pl-rail-btn"
              onClick={() => {
                setDrawerCollapsed(true)
                setMobileInspectorOpen(false)
                setMobileRailHidden(true)
              }}
              title="Tạm ẩn thanh công cụ để xem rộng"
              style={{ color: 'var(--text3)' }}
            >
              <X size={17} strokeWidth={2.1} />
              <span>Ẩn thanh</span>
            </button>
          )}
          {RAIL_TABS.map((t) => {
            const TabIcon = t.Icon
            return (
              <button
                key={t.id}
                type="button"
                className={`pl-rail-btn ${!drawerCollapsed && toolTab === t.id ? 'active' : ''}`}
                onClick={() => {
                  setMobileInspectorOpen(false)
                  if (toolTab === t.id && !drawerCollapsed) {
                    setDrawerCollapsed(true)
                  } else {
                    setToolTab(t.id)
                    setDrawerCollapsed(false)
                  }
                }}
              >
                <TabIcon size={17} strokeWidth={1.9} />
                <span>{t.label}</span>
              </button>
            )
          })}
          {isMobile && (
            <button
              type="button"
              className={`pl-rail-btn ${mobileInspectorOpen ? 'active' : ''}`}
              onClick={() => {
                setDrawerCollapsed(true)
                setMobileInspectorOpen((v) => !v)
              }}
            >
              <SlidersHorizontal size={17} strokeWidth={1.9} />
              <span>Thuộc tính</span>
            </button>
          )}
        </div>

        {/* 2. LEFT RESOURCE DRAWER (Bottom Sheet on Mobile) */}
        <div className="pl-drawer pl-no-print">
          {isMobile && (
            <div className="pl-mobile-sheet-head">
              <strong style={{ fontSize: 13 }}>{RAIL_TABS.find((t) => t.id === toolTab)?.label || 'Công cụ'}</strong>
              <button type="button" className="btn xs ghost" onClick={() => setDrawerCollapsed(true)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <X size={15} />
                <span>Đóng</span>
              </button>
            </div>
          )}
          {/* TAB: TEMPLATES & A4 */}
          {toolTab === 'templates' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Phong Cách Khung Tem</span>
                </div>
                <div className="pl-template-grid">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`pl-template-card ${(activeLabel.templateId || 'classic') === t.id ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ templateId: t.id })}
                    >
                      <strong style={{ fontSize: 11.5 }}>{t.name}</strong>
                      <span style={{ fontSize: 10, color: 'var(--text2)' }}>{t.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Khổ Giấy A4 &amp; Chia Ô</span>
                  <span className="badge badge-blue">{orientation === 'portrait' ? '210×297' : '297×210'}</span>
                </div>
                <div className="pl-chip-row">
                  <button type="button" className={`pl-chip ${orientation === 'portrait' ? 'active' : ''}`} onClick={() => setOrientation('portrait')}>
                    📄 A4 Dọc
                  </button>
                  <button type="button" className={`pl-chip ${orientation === 'landscape' ? 'active' : ''}`} onClick={() => setOrientation('landscape')}>
                    📃 A4 Ngang
                  </button>
                </div>
                <div className="pl-chip-row">
                  {[
                    { id: '2up', label: '2 tem / A4' },
                    { id: '4up', label: '4 tem / A4' },
                    { id: '6up', label: '6 tem / A4' },
                    { id: '1up', label: '1 tem Đại' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`pl-chip ${layoutMode === m.id ? 'active' : ''}`}
                      onClick={() => setLayoutMode(m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="pl-slider-row">
                  <span>Lề giấy A4:</span>
                  <input type="range" min={4} max={18} value={sheetPaddingMm} onChange={(e) => setSheetPaddingMm(Number(e.target.value))} />
                  <span>{sheetPaddingMm}mm</span>
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 11.5, color: 'var(--text2)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input type="checkbox" checked={showCutLines} onChange={(e) => setShowCutLines(e.target.checked)} />
                    Đường cắt đứt nét
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input type="checkbox" checked={showCardBorder} onChange={(e) => setShowCardBorder(e.target.checked)} />
                    Viền khung ngoài
                  </label>
                </div>
              </div>

              {/* CLOUD TEAM TEMPLATES */}
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>☁️ Kho Mẫu Chung Cả Team ({cloudTemplates.length})</span>
                  <button type="button" className="btn xs primary" onClick={openSaveTemplateModal}>+ Lưu</button>
                </div>
                <div className="pl-chip-row">
                  {TPL_CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`pl-chip ${tplFilterCat === c ? 'active' : ''}`}
                      style={{ fontSize: 10, padding: '3px 7px' }}
                      onClick={() => setTplFilterCat(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 230, overflowY: 'auto' }}>
                  {filteredCloudTemplates.length === 0 ? (
                    <div style={{ fontSize: 11.5, color: 'var(--text2)', textAlign: 'center', padding: '10px 4px' }}>
                      Chưa có mẫu trong mục này. Bấm <strong>☁️ Lưu Mẫu Chung</strong> để chia sẻ cho cả team!
                    </div>
                  ) : (
                    filteredCloudTemplates.map((ct) => (
                      <div key={ct.id} className="pl-cloud-tpl-item">
                        <div
                          style={{ flex: 1, minWidth: 0, cursor: 'pointer' }}
                          onClick={() => {
                            updateActiveLabel(cloneLabelDeep(ct.label))
                            toast(`✅ Đã nạp mẫu "${ct.name}"`, 'success')
                          }}
                        >
                          <div style={{ fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {ct.name}
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--text2)' }}>
                            {ct.category || 'Chung'} • {ct.createdByName || 'T&T'} • ~{Math.max(1, Math.round((ct.sizeBytes || 2500) / 1024))}KB
                          </div>
                        </div>
                        <button
                          type="button"
                          className="btn xs ghost"
                          title="Xóa mẫu"
                          onClick={() => {
                            if (window.confirm(`Xóa mẫu "${ct.name}" khỏi kho chung?`)) {
                              deletePumpLabelTemplateCloud(ct.id)
                            }
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Mẫu Khởi Tạo Nhanh</span></div>
                <div className="pl-chip-row">
                  {STARTER_TEMPLATES.map((st) => (
                    <button
                      key={st.name}
                      type="button"
                      className="btn xs"
                      onClick={() => {
                        updateActiveLabel(cloneLabelDeep(st.label))
                        toast(`Đã nạp mẫu ${st.name}`, 'success')
                      }}
                    >
                      ⚡ {st.name}
                    </button>
                  ))}
                </div>
                {localTemplates.length > 0 && (
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 6, marginTop: 2 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text2)', marginBottom: 4 }}>Mẫu lưu trên máy cũ (Bấm ☁️ đẩy lên Cloud):</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {localTemplates.map((lt) => (
                        <div key={lt.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            className="btn xs"
                            style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis' }}
                            onClick={() => updateActiveLabel(cloneLabelDeep(lt.label))}
                          >
                            {lt.name}
                          </button>
                          <button type="button" className="btn xs primary" title="Đẩy lên Cloud cho cả team" onClick={() => handleMigrateLocalToCloud(lt)}>☁️</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB: CATALOG AUTO-FILL */}
          {toolTab === 'catalog' && (
            <div className="pl-section">
              <div className="pl-section-title">
                <span>Nạp Tự Động Từ Bảng Giá T&amp;T</span>
                <span className="badge badge-green">{catalogItems.length} mã</span>
              </div>
              <input
                className="input"
                placeholder="🔍 Gõ mã bơm (VD: 3M50, CDLF, GB, SHM...)"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
              />
              <div className="pl-catalog-dropdown" style={{ maxHeight: 480 }}>
                {filteredCatalog.map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    className="pl-catalog-item"
                    onClick={() => handlePickCatalogItem(it)}
                  >
                    {it.webImages?.[0] && (
                      <img
                        src={it.webImages[0]}
                        alt=""
                        style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 6, background: '#fff', border: '1px solid var(--border)' }}
                      />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 12.5 }}>
                        {it.code || it.name} <span className="badge badge-blue">{it.webBrand || 'T&T'}</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {it.webSpecs?.power ? `${it.webSpecs.power}kW` : ''} {it.webSpecs?.voltage || it.voltage || ''} • {it.webSpecs?.specs || ''}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB: TEXT & SPEC TABLE */}
          {toolTab === 'text' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>➕ Chèn Ô Chữ Tự Do (Kéo Thả Mọi Chỗ)</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6 }}>
                  {QUICK_TEXT_PRESETS.map((tp) => (
                    <button
                      key={tp.id}
                      type="button"
                      className="pl-template-card"
                      onClick={() => addCustomElement(tp.el)}
                    >
                      <strong style={{ fontSize: 12 }}>{tp.label}</strong>
                      <span style={{ fontSize: 10.5, color: 'var(--text2)' }}>{tp.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Tên Hãng &amp; Phụ Đề Chính</span></div>
                <input
                  className="input"
                  value={activeLabel.brandText}
                  onChange={(e) => updateActiveLabel({ brandText: e.target.value })}
                  placeholder="Tên hãng (VD: UPTI PUMP)"
                />
                <div className="pl-chip-row">
                  {BRAND_PRESETS.map((b) => (
                    <button
                      key={b}
                      type="button"
                      className={`pl-chip ${activeLabel.brandText === b ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ brandText: b })}
                    >
                      {b}
                    </button>
                  ))}
                </div>
                <input
                  className="input"
                  style={{ fontSize: 12 }}
                  value={activeLabel.brandSubtitle || ''}
                  onChange={(e) => updateActiveLabel({ brandSubtitle: e.target.value })}
                  placeholder="Phụ đề dưới hãng (VD: ITALY TECHNOLOGY)"
                />
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Bảng Thông Số Chính</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button type="button" className="btn xs" onClick={() => handleSwitchRowLang('en')}>EN</button>
                    <button type="button" className="btn xs" onClick={() => handleSwitchRowLang('vi')}>VI</button>
                    <button type="button" className="btn xs primary" onClick={handleAddRow}>+ Dòng</button>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {activeLabel.rows.map((row, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '88px 1fr auto', gap: 4, alignItems: 'center' }}>
                      <input
                        className="input"
                        style={{ padding: '5px 6px', fontSize: 12 }}
                        value={row.key}
                        onChange={(e) => handleRowChange(idx, 'key', e.target.value)}
                      />
                      <input
                        className="input"
                        style={{ padding: '5px 6px', fontSize: 12, fontWeight: 700 }}
                        value={row.value}
                        onChange={(e) => handleRowChange(idx, 'value', e.target.value)}
                      />
                      <div style={{ display: 'flex', gap: 1 }}>
                        <button type="button" className="btn xs ghost" onClick={() => handleMoveRow(idx, -1)}>↑</button>
                        <button type="button" className="btn xs ghost" onClick={() => handleMoveRow(idx, 1)}>↓</button>
                        <button type="button" className="btn xs ghost" onClick={() => handleRemoveRow(idx)}>✕</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', fontSize: 11, color: 'var(--text2)', paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  <span>⚡ kW→HP:</span>
                  {['1.5', '2.2', '4', '7.5', '11', '15', '22'].map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      className="btn xs"
                      onClick={() => {
                        const pIdx = activeLabel.rows.findIndex((r) => /power|công suất/i.test(r.key))
                        if (pIdx >= 0) handleRowChange(pIdx, 'value', formatKwHp(kw))
                      }}
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Chân Tem &amp; Hotline</span></div>
                <input
                  className="input"
                  style={{ fontSize: 12 }}
                  value={activeLabel.footerText || ''}
                  onChange={(e) => updateActiveLabel({ footerText: e.target.value })}
                  placeholder="Chữ chân tem (VD: MADE IN TAIWAN)"
                />
                <input
                  className="input"
                  style={{ fontSize: 12 }}
                  value={activeLabel.hotlineBadge || ''}
                  onChange={(e) => updateActiveLabel({ hotlineBadge: e.target.value })}
                  placeholder="SĐT góc phải dưới (VD: 0964.220.894)"
                />
              </div>
            </>
          )}

          {/* TAB: STICKERS, SHAPES & QR CODE */}
          {toolTab === 'elements' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Ký Hiệu Chuẩn ISO, Lễ Hội &amp; Sự Kiện ({STICKER_PRESETS.length})</span>
                </div>
                <div className="pl-chip-row">
                  {STICKER_CATEGORIES.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className={`pl-chip ${stickerCategory === sc.id ? 'active' : ''}`}
                      style={{ fontSize: 10, padding: '3.5px 7px' }}
                      onClick={() => setStickerCategory(sc.id)}
                    >
                      {sc.label}
                    </button>
                  ))}
                </div>
                <div className="pl-sticker-grid">
                  {(stickerCategory === 'all'
                    ? STICKER_PRESETS
                    : STICKER_PRESETS.filter((s) => s.cat === stickerCategory)
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className="pl-sticker-btn"
                      onClick={() =>
                        addCustomElement({
                          type: 'sticker',
                          iconId: st.id,
                          color: st.defaultColor,
                          w: st.w || 48,
                          h: st.h || 48,
                          x: 28,
                          y: 22
                        })
                      }
                    >
                      <div className="pl-sticker-icon-preview">
                        <VectorStickerSvg iconId={st.id} color={st.defaultColor} />
                      </div>
                      <span>{st.label}</span>
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  <button type="button" className="btn xs" onClick={() => extraLayerImgRef.current?.click()}>
                    Tải Sticker / Icon PNG từ máy
                  </button>
                  <button type="button" className="btn xs" onClick={() => readClipboardImageTo('overlay')}>
                    Dán Sticker vừa Copy
                  </button>
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Hình Khối, Khung &amp; Đường Kẻ Kỹ Thuật</span>
                </div>
                <div className="pl-chip-row">
                  {SHAPE_PRESETS.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      className="pl-chip"
                      onClick={() =>
                        addCustomElement({
                          type: 'shape',
                          shapeId: sh.id,
                          w: sh.w,
                          h: sh.h,
                          fill: sh.fill,
                          fillOpacity: sh.fillOpacity,
                          stroke: sh.stroke,
                          strokeWidth: sh.strokeWidth,
                          dashed: Boolean(sh.dashed),
                          radius: sh.radius,
                          z: 4
                        })
                      }
                    >
                      + {sh.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>📱 Tạo Mã QR Sắc Nét Trên Tem</span>
                </div>
                <input
                  className="input"
                  style={{ fontSize: 12 }}
                  value={qrInput}
                  onChange={(e) => setQrInput(e.target.value)}
                  placeholder="Nhập link web, Zalo hoặc SĐT..."
                />
                <div className="pl-chip-row">
                  <button type="button" className="pl-chip" onClick={() => setQrInput('https://maybomchinhhangtt.com')}>Web T&amp;T</button>
                  <button type="button" className="pl-chip" onClick={() => setQrInput('https://zalo.me/0964220894')}>Zalo Kinh Doanh</button>
                </div>
                <button
                  type="button"
                  className="btn xs primary"
                  onClick={() =>
                    addCustomElement({
                      type: 'qr',
                      qrValue: qrInput || 'https://maybomchinhhangtt.com',
                      color: '#0f172a',
                      bgColor: '#ffffff',
                      borderWidth: 1,
                      w: 58,
                      h: 58,
                      x: 24,
                      y: 24,
                      z: 9
                    })
                  }
                >
                  ➕ Chèn Mã QR Lên Tem
                </button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Nhãn Góc &amp; Huy Hiệu Chân Tem</span></div>
                <div className="pl-chip-row">
                  {RIBBON_PRESETS.map((rb) => (
                    <button
                      key={rb || 'none'}
                      type="button"
                      className={`pl-chip ${(activeLabel.cornerRibbon || '') === rb ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ cornerRibbon: rb })}
                    >
                      {rb || 'Tắt nhãn góc'}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--text2)', marginTop: 2 }}>Tem chứng nhận cuối khung:</div>
                <div className="pl-chip-row">
                  {CERT_BADGES.map((b) => (
                    <button
                      key={b}
                      type="button"
                      className={`pl-chip ${(activeLabel.badges || []).includes(b) ? 'active' : ''}`}
                      onClick={() => toggleBadge(b)}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB: 92+ BACKGROUNDS & TEAM SHARED BG LIBRARY */}
          {toolTab === 'bg' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>🎨 Kho Background Pro ({CARD_BG_PRESETS.length} Mẫu)</span>
                  {activeLabel.cardBgMode !== 'white' && (
                    <button
                      type="button"
                      className="btn xs ghost"
                      onClick={() => updateActiveLabel({ cardBgMode: 'white', cardBgTint: '', cardBgRotate: 0, cardBgFlipX: false, cardBgFlipY: false, cardBgPatternOpacity: 100 })}
                    >
                      Reset Trắng
                    </button>
                  )}
                </div>

                <input
                  className="input"
                  style={{ fontSize: 12, padding: '5px 9px' }}
                  placeholder="🔍 Tìm nền (VD: sóng, inox, pccc, vàng, tối...)"
                  value={bgSearch}
                  onChange={(e) => setBgSearch(e.target.value)}
                />

                <div className="pl-chip-row">
                  {BG_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className={`pl-chip ${bgCategory === c.id ? 'active' : ''}`}
                      onClick={() => setBgCategory(c.id)}
                      style={{ fontSize: 10, padding: '3px 7px' }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, maxHeight: 280, overflowY: 'auto', paddingRight: 2 }}>
                  {filteredBgPresets.map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      className={`pl-bg-swatch ${(activeLabel.cardBgMode || 'white') === bg.id ? 'active' : ''}`}
                      style={{
                        ...bg.style,
                        color: bg.isDark ? '#f8fafc' : '#0f172a'
                      }}
                      onClick={() => updateActiveLabel({ cardBgMode: bg.id })}
                    >
                      {bg.svgType && <CardBgSvg type={bg.svgType} seed={`sw_${bg.id}`} />}
                      <span style={{ background: bg.isDark ? 'rgba(0,0,0,0.56)' : 'rgba(255,255,255,0.85)', padding: '1px 4px', borderRadius: 4 }}>
                        {bg.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* CUSTOMIZE SELECTED BACKGROUND */}
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>🎛️ Tùy Biến Màu / Độ Đậm / Xoay Nền</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 11, color: 'var(--text2)' }}>Đổi màu hoạ tiết:</span>
                  {['', '#2563eb', '#16a34a', '#dc2626', '#ca8a04', '#0d9488', '#7c3aed', '#0f172a'].map((col) => (
                    <button
                      key={col || 'default'}
                      type="button"
                      onClick={() => updateActiveLabel({ cardBgTint: col })}
                      title={col ? `Màu ${col}` : 'Mặc định mẫu'}
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: col || 'conic-gradient(#3b82f6, #10b981, #f59e0b, #ef4444, #3b82f6)',
                        border: (activeLabel.cardBgTint || '') === col ? '2.5px solid var(--text)' : '1px solid var(--border2)',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    value={activeLabel.cardBgTint || '#2563eb'}
                    onChange={(e) => updateActiveLabel({ cardBgTint: e.target.value })}
                    style={{ width: 24, height: 22, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                  />
                </div>

                <div className="pl-slider-row">
                  <span>Độ đậm họa tiết:</span>
                  <input
                    type="range"
                    min={15}
                    max={165}
                    value={activeLabel.cardBgPatternOpacity ?? 100}
                    onChange={(e) => updateActiveLabel({ cardBgPatternOpacity: Number(e.target.value) })}
                  />
                  <span>{activeLabel.cardBgPatternOpacity ?? 100}%</span>
                </div>

                <div className="pl-chip-row">
                  <button
                    type="button"
                    className={`pl-chip ${activeLabel.cardBgFlipX ? 'active' : ''}`}
                    onClick={() => updateActiveLabel({ cardBgFlipX: !activeLabel.cardBgFlipX })}
                  >
                    ⇄ Lật Ngang
                  </button>
                  <button
                    type="button"
                    className={`pl-chip ${activeLabel.cardBgFlipY ? 'active' : ''}`}
                    onClick={() => updateActiveLabel({ cardBgFlipY: !activeLabel.cardBgFlipY })}
                  >
                    ⇅ Lật Dọc
                  </button>
                  <button
                    type="button"
                    className={`pl-chip ${activeLabel.cardBgRotate === 180 ? 'active' : ''}`}
                    onClick={() => updateActiveLabel({ cardBgRotate: activeLabel.cardBgRotate === 180 ? 0 : 180 })}
                  >
                    🔄 Xoay 180°
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 11.5, color: 'var(--text2)' }}>Màu nền đơn:</span>
                  <input
                    type="color"
                    value={activeLabel.cardBgColor || '#f1f5f9'}
                    onChange={(e) => updateActiveLabel({ cardBgMode: 'solid', cardBgColor: e.target.value })}
                    style={{ width: 28, height: 24, border: '1px solid var(--border2)', borderRadius: 5, padding: 0, cursor: 'pointer' }}
                  />
                  <button
                    type="button"
                    className={`pl-chip ${activeLabel.cardBgMode === 'solid' ? 'active' : ''}`}
                    onClick={() => updateActiveLabel({ cardBgMode: 'solid' })}
                  >
                    Áp màu đơn
                  </button>
                </div>
              </div>

              {/* SHARED TEAM CLOUD BACKGROUNDS */}
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>☁️ Kho Ảnh Nền Chung Team ({sharedBackgrounds.length})</span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn xs primary"
                    disabled={uploadingSharedBg}
                    onClick={() => sharedBgInputRef.current?.click()}
                  >
                    {uploadingSharedBg ? '⏳ Đang tải...' : '☁️ Tải Lên Kho Chung'}
                  </button>
                  <button type="button" className="btn xs" onClick={() => bgFileInputRef.current?.click()}>
                    💻 Dùng Ảnh Trên Máy
                  </button>
                </div>

                {sharedBackgrounds.length > 0 && (
                  <div className="pl-thumb-grid" style={{ marginTop: 4 }}>
                    {sharedBackgrounds.map((sbg) => (
                      <div key={sbg.id} style={{ position: 'relative' }}>
                        <button
                          type="button"
                          className={`pl-thumb-btn ${activeLabel.cardBgMode === 'image' && activeLabel.cardBgImage === sbg.url ? 'active' : ''}`}
                          style={{ width: '100%' }}
                          onClick={() => updateActiveLabel({ cardBgMode: 'image', cardBgImage: sbg.url, cardBgOpacity: 100 })}
                        >
                          <img src={sbg.url} alt={sbg.name} style={{ objectFit: 'cover' }} />
                          <span>{sbg.name}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Xóa ảnh nền "${sbg.name}" khỏi kho chung?`)) {
                              deleteSharedLabelBackground(sbg)
                            }
                          }}
                          style={{
                            position: 'absolute',
                            top: 2,
                            right: 2,
                            width: 18,
                            height: 18,
                            borderRadius: '50%',
                            border: 'none',
                            background: 'rgba(15,23,42,0.72)',
                            color: '#fff',
                            fontSize: 10,
                            cursor: 'pointer'
                          }}
                          title="Xóa ảnh nền"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {activeLabel.cardBgMode === 'image' && activeLabel.cardBgImage && (
                  <div className="pl-slider-row">
                    <span>Độ rõ ảnh nền:</span>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={activeLabel.cardBgOpacity ?? 100}
                      onChange={(e) => updateActiveLabel({ cardBgOpacity: Number(e.target.value) })}
                    />
                    <span>{activeLabel.cardBgOpacity ?? 100}%</span>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB: UPLOADS, PUMP IMAGES & LOGOS */}
          {toolTab === 'uploads' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Ảnh Máy Bơm Chính</span>
                  <span style={{ fontSize: 10 }}>Ctrl+V dán nhanh</span>
                </div>
                {activeLabel.catalogGallery?.length > 0 && (
                  <>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)' }}>Ảnh theo mã bơm đang chọn:</div>
                    <div className="pl-thumb-grid">
                      {activeLabel.catalogGallery.map((src, i) => (
                        <button
                          key={src + i}
                          type="button"
                          className={`pl-thumb-btn ${activeLabel.imageSrc === src ? 'active' : ''}`}
                          onClick={() => updateActiveLabel({ imageSrc: src, cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0 })}
                        >
                          <img src={src} alt="" />
                          <span>Ảnh {i + 1}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)' }}>Kho ảnh mẫu sắc nét:</div>
                <div className="pl-thumb-grid">
                  {PUMP_IMAGE_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`pl-thumb-btn ${activeLabel.imageSrc === p.src ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ imageSrc: p.src, cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0 })}
                    >
                      <img src={p.src} alt={p.label} />
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>

                <button type="button" className="btn sm primary" onClick={() => fileInputRef.current?.click()}>
                  📤 Tải Ảnh Máy Bơm Lên (Hoặc Ctrl+V)
                </button>
                <button type="button" className="btn xs" onClick={() => extraLayerImgRef.current?.click()}>
                  ➕ Chèn Thêm Lớp Ảnh Phụ / Con Dấu Riêng
                </button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Logo Thương Hiệu Đầu Tem (Lấy Từ Ngoài / Dán Đè)</span></div>
                <div className="pl-chip-row">
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'pill' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'pill' })}>
                    Khung Oval Chữ
                  </button>
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'bar' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'bar' })}>
                    Thanh Ngang
                  </button>
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'image' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'image' })}>
                    Logo Ảnh
                  </button>
                </div>

                <div className="pl-chip-row">
                  {LOGO_IMAGE_PRESETS.map((lg) => (
                    <button
                      key={lg.id}
                      type="button"
                      className={`pl-chip ${activeLabel.headerMode === 'image' && activeLabel.headerLogoSrc === lg.src ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ headerMode: 'image', headerLogoSrc: lg.src, logoX: 0, logoY: 0 })}
                    >
                      {lg.label}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button type="button" className="btn xs primary" onClick={() => logoFileInputRef.current?.click()}>
                    Chọn File Logo Ngoài
                  </button>
                  <button type="button" className="btn xs primary" onClick={() => readClipboardImageTo('logo')}>
                    Dán Logo Vừa Copy
                  </button>
                </div>

                <button type="button" className="btn xs" onClick={() => readClipboardImageTo('overlay')}>
                  Dán Đè Thành Lớp Nổi Lên Trên Khung Oval
                </button>

                <div style={{ display: 'flex', gap: 5 }}>
                  <input
                    className="input"
                    style={{ fontSize: 11.5, padding: '5px 8px' }}
                    value={externalLogoUrl}
                    onChange={(e) => setExternalLogoUrl(e.target.value)}
                    placeholder="Hoặc dán Link URL ảnh logo từ web..."
                  />
                  <button
                    type="button"
                    className="btn xs"
                    onClick={() => {
                      if (!externalLogoUrl.trim()) return
                      updateActiveLabel({ headerMode: 'image', headerLogoSrc: externalLogoUrl.trim(), logoX: 0, logoY: 0 })
                      toast('Đã nạp Logo từ Link URL!', 'success')
                    }}
                  >
                    Áp dụng
                  </button>
                </div>
              </div>
            </>
          )}

          {/* TAB: LAYERS MANAGER */}
          {toolTab === 'layers' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Các Khối Cố Định Của Tem</span>
                  <button type="button" className="btn xs ghost" onClick={resetAllCorePositions}>↺ Căn chuẩn</button>
                </div>
                {[
                  { part: 'header', label: '🏷️ Tiêu đề / Logo Hãng', lockKey: 'headerLocked', hideKey: 'headerHidden', zKey: 'headerZ', defZ: 3 },
                  { part: 'table', label: '📋 Bảng Thông Số Kỹ Thuật', lockKey: 'tableLocked', hideKey: 'tableHidden', zKey: 'tableZ', defZ: 2 },
                  { part: 'pump', label: '⚙️ Ảnh Máy Bơm Chính', lockKey: 'pumpLocked', hideKey: 'pumpHidden', zKey: 'pumpZ', defZ: 2 },
                  { part: 'footer', label: '🏅 Chân Tem & Chứng Nhận', lockKey: 'footerLocked', hideKey: 'footerHidden', zKey: 'footerZ', defZ: 3 }
                ].map((blk) => (
                  <div
                    key={blk.part}
                    className={`pl-layer-row ${activePartName === blk.part ? 'active' : ''}`}
                    onClick={() => setSelectedPart({ sheetIdx: activeSheetIdx, slotIdx: effectiveSlotIdx, part: blk.part })}
                  >
                    <span style={{ fontWeight: 700, opacity: activeLabel[blk.hideKey] ? 0.45 : 1 }}>{blk.label}</span>
                    <div style={{ display: 'flex', gap: 3 }} onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn xs ghost"
                        title="Đưa lên trên"
                        onClick={() => updateActiveLabel({ [blk.zKey]: Math.min(25, (activeLabel[blk.zKey] ?? blk.defZ) + 1) })}
                      >
                        ⬆
                      </button>
                      <button
                        type="button"
                        className="btn xs ghost"
                        title="Đưa xuống dưới"
                        onClick={() => updateActiveLabel({ [blk.zKey]: Math.max(1, (activeLabel[blk.zKey] ?? blk.defZ) - 1) })}
                      >
                        ⬇
                      </button>
                      <button
                        type="button"
                        className="btn xs ghost"
                        title={activeLabel[blk.lockKey] ? 'Mở khóa' : 'Khóa vị trí'}
                        onClick={() => updateActiveLabel({ [blk.lockKey]: !activeLabel[blk.lockKey] })}
                      >
                        {activeLabel[blk.lockKey] ? '🔒' : '🔓'}
                      </button>
                      <button
                        type="button"
                        className="btn xs ghost"
                        title={activeLabel[blk.hideKey] ? 'Hiện lại' : 'Ẩn đi'}
                        onClick={() => updateActiveLabel({ [blk.hideKey]: !activeLabel[blk.hideKey] })}
                      >
                        {activeLabel[blk.hideKey] ? '🙈' : '👁️'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Các Lớp Chèn Tự Do ({(activeLabel.customElements || []).length})</span>
                </div>
                {(activeLabel.customElements || []).length === 0 ? (
                  <div style={{ fontSize: 11.5, color: 'var(--text2)', textAlign: 'center', padding: '10px 4px' }}>
                    Chưa có lớp tự do nào. Vào mục <strong>Chữ</strong> hoặc <strong>Sticker &amp; QR</strong> để chèn thêm!
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    {[...(activeLabel.customElements || [])].reverse().map((el) => {
                      const isSel = activePartName === `custom:${el.id}`
                      const title =
                        el.type === 'text'
                          ? `🔤 ${el.text?.slice(0, 22) || 'Ô chữ'}`
                          : el.type === 'sticker'
                            ? `✨ Sticker (${el.iconId})`
                            : el.type === 'shape'
                              ? `🔷 Khối (${el.shapeId})`
                              : el.type === 'qr'
                                ? '📱 Mã QR'
                                : '🖼️ Ảnh chèn thêm'
                      return (
                        <div
                          key={el.id}
                          className={`pl-layer-row ${isSel ? 'active' : ''}`}
                          onClick={() => setSelectedPart({ sheetIdx: activeSheetIdx, slotIdx: effectiveSlotIdx, part: `custom:${el.id}` })}
                        >
                          <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: el.hidden ? 0.45 : 1 }}>
                            {title}
                          </span>
                          <div style={{ display: 'flex', gap: 2 }} onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              className="btn xs ghost"
                              onClick={() => {
                                const next = (activeLabel.customElements || []).map((x) =>
                                  x.id === el.id ? { ...x, z: Math.min(30, (x.z ?? 8) + 1) } : x
                                )
                                updateActiveLabel({ customElements: next })
                              }}
                            >
                              ⬆
                            </button>
                            <button
                              type="button"
                              className="btn xs ghost"
                              onClick={() => {
                                const next = (activeLabel.customElements || []).map((x) =>
                                  x.id === el.id ? { ...x, z: Math.max(1, (x.z ?? 8) - 1) } : x
                                )
                                updateActiveLabel({ customElements: next })
                              }}
                            >
                              ⬇
                            </button>
                            <button
                              type="button"
                              className="btn xs ghost"
                              onClick={() => {
                                const next = (activeLabel.customElements || []).map((x) =>
                                  x.id === el.id ? { ...x, locked: !x.locked } : x
                                )
                                updateActiveLabel({ customElements: next })
                              }}
                            >
                              {el.locked ? '🔒' : '🔓'}
                            </button>
                            <button
                              type="button"
                              className="btn xs ghost"
                              onClick={() => {
                                const next = (activeLabel.customElements || []).filter((x) => x.id !== el.id)
                                updateActiveLabel({ customElements: next })
                                if (isSel) setSelectedPart(null)
                              }}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* 3. CENTER: INTERACTIVE CANVA A4 STAGE */}
        <div className="pl-stage" onClick={() => setSelectedPart(null)}>
          <div className="pl-stage-bar pl-no-print" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={`btn xs ${cloneMode ? 'primary' : ''}`}
              onClick={() => setCloneMode(!cloneMode)}
              title="Bật để sửa 1 ô tự nhân bản ra cả trang, tắt để sửa riêng từng ô"
            >
              {cloneMode ? '👯 Nhân bản cả trang' : `✏️ Sửa riêng Ô #${effectiveSlotIdx + 1}`}
            </button>

            {!cloneMode && slotCountForLayout > 1 && (
              <div style={{ display: 'inline-flex', gap: 3 }}>
                {Array.from({ length: slotCountForLayout }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`btn xs ${effectiveSlotIdx === idx ? 'primary' : 'ghost'}`}
                    onClick={() => setActiveSlotIdx(idx)}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>
            )}

            <span style={{ color: 'var(--border2)' }}>|</span>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 4, cursor: 'pointer', fontWeight: 600 }}>
              <input type="checkbox" checked={snapEnabled} onChange={(e) => setSnapEnabled(e.target.checked)} />
              Đường gióng
            </label>

            <span style={{ color: 'var(--border2)' }}>|</span>

            <button type="button" className="btn xs ghost" onClick={() => setPreviewZoom((z) => Math.max(0.32, Number((z - 0.07).toFixed(2))))}>−</button>
            <span style={{ minWidth: 36, textAlign: 'center', fontWeight: 700 }}>{Math.round(previewZoom * 100)}%</span>
            <input
              type="range"
              min={0.32}
              max={1.15}
              step={0.02}
              value={previewZoom}
              onChange={(e) => setPreviewZoom(Number(e.target.value))}
              style={{ width: isMobile ? 64 : 80 }}
            />
            <button type="button" className="btn xs ghost" onClick={() => setPreviewZoom((z) => Math.min(1.15, Number((z + 0.07).toFixed(2))))}>+</button>
            <button
              type="button"
              className="btn xs"
              onClick={() => {
                if (isMobile) {
                  const baseW = orientation === 'landscape' ? 1122 : 794
                  setPreviewZoom(Math.max(0.32, Math.min(0.48, Number(((window.innerWidth - 36) / baseW).toFixed(2)))))
                } else {
                  setPreviewZoom(orientation === 'landscape' ? 0.54 : 0.65)
                }
              }}
            >
              Vừa khung
            </button>

            <span style={{ color: 'var(--border2)' }}>|</span>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {sheets.map((sh, idx) => (
                <div key={sh.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                  <button
                    type="button"
                    className={`btn xs ${activeSheetIdx === idx ? 'primary' : 'ghost'}`}
                    onClick={() => setActiveSheetIdx(idx)}
                  >
                    T{idx + 1}
                  </button>
                  {sheets.length > 1 && (
                    <button type="button" className="btn xs ghost" onClick={() => handleRemoveSheet(idx)} title="Xóa trang">✕</button>
                  )}
                </div>
              ))}
              <button type="button" className="btn xs" onClick={handleAddSheet}>+ Trang A4</button>
            </div>
          </div>

          <div
            className="pl-sheet-scaler"
            style={{ transform: `scale(${previewZoom})` }}
          >
            {sheets.map((sheet, sIdx) => (
              <div
                key={sheet.id}
                data-pl-sheet-id={sheet.id}
                ref={(el) => { sheetRefs.current[sheet.id] = el }}
                className={`pl-a4-sheet layout-${layoutMode} orient-${orientation}`}
                style={{
                  '--sheet-pad': `${sheetPaddingMm}mm`,
                  '--sheet-pad-x': `${Math.max(6, sheetPaddingMm + 1)}mm`
                }}
              >
                {/* Dashed cut lines */}
                {showCutLines && layoutMode === '2up' && orientation === 'portrait' && (
                  <div className="pl-cut-guide-h" style={{ top: '50%' }} />
                )}
                {showCutLines && layoutMode === '2up' && orientation === 'landscape' && (
                  <div className="pl-cut-guide-v" style={{ left: '50%' }} />
                )}
                {showCutLines && layoutMode === '4up' && (
                  <>
                    <div className="pl-cut-guide-h" style={{ top: '50%' }} />
                    <div className="pl-cut-guide-v" style={{ left: '50%' }} />
                  </>
                )}
                {showCutLines && layoutMode === '6up' && orientation === 'portrait' && (
                  <>
                    <div className="pl-cut-guide-h" style={{ top: '33.33%' }} />
                    <div className="pl-cut-guide-h" style={{ top: '66.66%' }} />
                    <div className="pl-cut-guide-v" style={{ left: '50%' }} />
                  </>
                )}
                {showCutLines && layoutMode === '6up' && orientation === 'landscape' && (
                  <>
                    <div className="pl-cut-guide-h" style={{ top: '50%' }} />
                    <div className="pl-cut-guide-v" style={{ left: '33.33%' }} />
                    <div className="pl-cut-guide-v" style={{ left: '66.66%' }} />
                  </>
                )}

                {Array.from({ length: slotCountForLayout }).map((_, slotIdx) => {
                  const lbl = cloneMode ? sheet.slots[0] : (sheet.slots[slotIdx] || createDefaultLabel())
                  const isSlotSelected = sIdx === activeSheetIdx && (cloneMode ? slotIdx === 0 : slotIdx === effectiveSlotIdx)
                  const selectedElementPart =
                    selectedPart && selectedPart.sheetIdx === sIdx && selectedPart.slotIdx === slotIdx
                      ? selectedPart.part
                      : null
                  const targetSlot = cloneMode ? 0 : slotIdx

                  return (
                    <LabelCard
                      key={(lbl.id || sIdx) + '_' + slotIdx}
                      lbl={lbl}
                      layoutMode={layoutMode}
                      cloneMode={cloneMode}
                      slotIdx={slotIdx}
                      isSlotSelected={isSlotSelected}
                      selectedElementPart={selectedElementPart}
                      showCardBorder={showCardBorder}
                      previewZoom={previewZoom}
                      snapEnabled={snapEnabled}
                      onSelectSlot={() => {
                        setActiveSheetIdx(sIdx)
                        if (!cloneMode) setActiveSlotIdx(slotIdx)
                      }}
                      onSelectElement={(part) => {
                        setActiveSheetIdx(sIdx)
                        if (!cloneMode) setActiveSlotIdx(slotIdx)
                        setSelectedPart(part ? { sheetIdx: sIdx, slotIdx, part } : null)
                        if (isMobile && part) {
                          setDrawerCollapsed(true)
                          setMobileInspectorOpen(true)
                        }
                      }}
                      onBeginDrag={handleBeginDrag}
                      onLiveUpdateLabel={(patch) => updateLabelLiveAt(sIdx, targetSlot, patch)}
                      onEndDrag={handleEndDrag}
                      onUpdateLabel={(patch) => updateLabelAt(sIdx, targetSlot, patch)}
                      onRequestUploadLogo={() => logoFileInputRef.current?.click()}
                      onRequestPasteLogo={() => readClipboardImageTo('logo')}
                      onDropExternalFile={handleDropExternalFile}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* 4. RIGHT CONTEXTUAL INSPECTOR PANEL */}
        <div className="pl-inspector pl-no-print">
          {isMobile && (
            <div className="pl-mobile-sheet-head">
              <strong style={{ fontSize: 13 }}>{activePartName ? 'Chỉnh phần tử' : 'Thuộc tính tem'}</strong>
              <button type="button" className="btn xs ghost" onClick={() => setMobileInspectorOpen(false)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <X size={15} />
                <span>Đóng</span>
              </button>
            </div>
          )}
          {/* CASE A: NOTHING SELECTED -> GLOBAL CARD INSPECTOR */}
          {!activePartName && (
            <>
              <div className="pl-inspector-header">
                <div className="pl-inspector-title">🎨 Thuộc Tính Chung Của Tem</div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Màu Chủ Đạo &amp; Font Tem</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {BRAND_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() => updateActiveLabel({ headerColor: c.color })}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: c.color,
                        border: activeLabel.headerColor === c.color ? '3px solid var(--text)' : '1px solid var(--border2)',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    value={activeLabel.headerColor || '#315f9b'}
                    onChange={(e) => updateActiveLabel({ headerColor: e.target.value })}
                    style={{ width: 28, height: 24, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                  />
                </div>
                <div className="pl-chip-row">
                  {FONT_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`pl-chip ${(activeLabel.fontId || 'sans') === f.id ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ fontId: f.id })}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Thao Tác Bố Cục Nhanh</span></div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(activeLabel.swapSides)} onChange={(e) => updateActiveLabel({ swapSides: e.target.checked })} />
                  ⇄ Đảo bên: Ảnh Trái ↔ Bảng Phải
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(activeLabel.tintKeyCol)} onChange={(e) => updateActiveLabel({ tintKeyCol: e.target.checked })} />
                  Tô nền cột tên thông số
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(activeLabel.zebraRows)} onChange={(e) => updateActiveLabel({ zebraRows: e.target.checked })} />
                  Kẻ dòng xen kẽ (Zebra)
                </label>
                <button type="button" className="btn xs" onClick={resetAllCorePositions}>
                  ↺ Đưa Mọi Khối Về Vị Trí Căn Giữa Chuẩn
                </button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>💡 Mẹo Chỉnh Tự Do Như Canva</span></div>
                <div style={{ fontSize: 11.5, color: 'var(--text2)', lineHeight: 1.5 }}>
                  • <strong>Bấm trực tiếp</strong> vào Tiêu đề, Bảng thông số, Ảnh bơm, Nhãn góc hoặc Chữ trên tem để hiện bảng chỉnh chi tiết tại đây.<br />
                  • <strong>Nháy đúp</strong> vào bất kỳ dòng chữ nào trên tem để gõ sửa trực tiếp.<br />
                  • Dùng 4 phím <strong>↑ ↓ ← →</strong> để dịch chuyển chính xác từng milimet.
                </div>
              </div>
            </>
          )}

          {/* CASE B: HEADER / LOGO SELECTED */}
          {(activePartName === 'header' || activePartName === 'logo') && (
            <>
              <div className="pl-inspector-header">
                <div className="pl-inspector-title">🏷️ Tiêu Đề / Logo Hãng</div>
                <button type="button" className="btn xs ghost" onClick={() => setSelectedPart(null)}>Đóng</button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Lấy Ảnh Logo Từ Ngoài / Dán Đè</span></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <button type="button" className="btn xs primary" onClick={() => readClipboardImageTo('logo')}>
                    Dán Thay Logo Hãng
                  </button>
                  <button type="button" className="btn xs" onClick={() => logoFileInputRef.current?.click()}>
                    Chọn File Từ Máy
                  </button>
                </div>
                <button type="button" className="btn xs" onClick={() => readClipboardImageTo('overlay')}>
                  Dán Đè Thành Lớp Nổi (Giữ Khung Oval Dưới)
                </button>
                <div style={{ fontSize: 11, color: 'var(--text2)' }}>
                  Mẹo: Chụp ảnh logo bất kỳ bằng <strong>Win+Shift+S</strong> (hoặc Copy ảnh từ Web/Zalo), bấm vào tiêu đề này rồi nhấn <strong>Ctrl+V</strong>!
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Kiểu Hiển Thị Đầu Tem</span></div>
                <div className="pl-chip-row">
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'pill' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'pill' })}>Oval Đôi</button>
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'bar' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'bar' })}>Thanh Ngang</button>
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'image' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'image' })}>Logo Ảnh</button>
                </div>

                {activeLabel.headerMode === 'image' ? (
                  <>
                    <div className="pl-chip-row">
                      {LOGO_IMAGE_PRESETS.map((lg) => (
                        <button
                          key={lg.id}
                          type="button"
                          className={`pl-chip ${activeLabel.headerLogoSrc === lg.src ? 'active' : ''}`}
                          onClick={() => updateActiveLabel({ headerLogoSrc: lg.src, logoX: 0, logoY: 0 })}
                        >
                          {lg.label}
                        </button>
                      ))}
                    </div>
                    <div className="pl-slider-row">
                      <span>Cỡ Logo:</span>
                      <input type="range" min={35} max={400} value={activeLabel.logoScale ?? 145} onChange={(e) => updateActiveLabel({ logoScale: Number(e.target.value) })} />
                      <span>{activeLabel.logoScale ?? 145}%</span>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, cursor: 'pointer' }}>
                      <input type="checkbox" checked={activeLabel.logoRemoveWhiteBg ?? true} onChange={(e) => updateActiveLabel({ logoRemoveWhiteBg: e.target.checked })} />
                      🪄 Tự tách nền trắng logo
                    </label>
                    <button type="button" className="btn xs" onClick={() => logoFileInputRef.current?.click()}>📤 Đổi ảnh logo khác</button>
                  </>
                ) : (
                  <>
                    <input
                      className="input"
                      value={activeLabel.brandText}
                      onChange={(e) => updateActiveLabel({ brandText: e.target.value })}
                      placeholder="Tên thương hiệu"
                    />
                    <div className="pl-slider-row">
                      <span>Cỡ chữ Hãng:</span>
                      <input type="range" min={55} max={180} value={activeLabel.headerSizeScale || 100} onChange={(e) => updateActiveLabel({ headerSizeScale: Number(e.target.value) })} />
                      <span>{activeLabel.headerSizeScale || 100}%</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {BRAND_COLORS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => updateActiveLabel({ headerColor: c.color })}
                          style={{
                            width: 22, height: 22, borderRadius: '50%', background: c.color,
                            border: activeLabel.headerColor === c.color ? '2.5px solid var(--text)' : '1px solid var(--border2)', cursor: 'pointer'
                          }}
                        />
                      ))}
                      <input type="color" value={activeLabel.headerColor || '#315f9b'} onChange={(e) => updateActiveLabel({ headerColor: e.target.value })} style={{ width: 26, height: 22, border: 'none', padding: 0 }} />
                    </div>
                  </>
                )}
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Vị Trí &amp; Góc Xoay</span></div>
                <div className="pl-slider-row">
                  <span>Góc xoay:</span>
                  <input type="range" min={-45} max={45} value={activeLabel.headerRotate || 0} onChange={(e) => updateActiveLabel({ headerRotate: Number(e.target.value) })} />
                  <span>{activeLabel.headerRotate || 0}°</span>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="btn xs" onClick={() => updateActiveLabel({ headerX: 0, headerY: 0, logoX: 0, logoY: 0, headerRotate: 0 })}>🎯 Căn giữa</button>
                  <button type="button" className="btn xs" onClick={() => updateActiveLabel({ headerLocked: !activeLabel.headerLocked })}>
                    {activeLabel.headerLocked ? '🔒 Đang khóa' : '🔓 Khóa vị trí'}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* CASE C: SPEC TABLE SELECTED */}
          {activePartName === 'table' && (
            <>
              <div className="pl-inspector-header">
                <div className="pl-inspector-title">📋 Bảng Thông Số</div>
                <button type="button" className="btn xs ghost" onClick={() => setSelectedPart(null)}>Đóng</button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Kích Thước &amp; Đường Viền</span></div>
                <div className="pl-slider-row">
                  <span>Cỡ chữ bảng:</span>
                  <input type="range" min={65} max={165} value={activeLabel.tableSizeScale || 100} onChange={(e) => updateActiveLabel({ tableSizeScale: Number(e.target.value) })} />
                  <span>{activeLabel.tableSizeScale || 100}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>Độ rộng bảng:</span>
                  <input type="range" min={65} max={130} value={activeLabel.tableWidthPct ?? 100} onChange={(e) => updateActiveLabel({ tableWidthPct: Number(e.target.value) })} />
                  <span>{activeLabel.tableWidthPct ?? 100}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>Bo góc bảng:</span>
                  <input type="range" min={0} max={22} value={activeLabel.tableRadius ?? 10} onChange={(e) => updateActiveLabel({ tableRadius: Number(e.target.value) })} />
                  <span>{activeLabel.tableRadius ?? 10}px</span>
                </div>
                <div className="pl-slider-row">
                  <span>Độ dày viền:</span>
                  <input type="range" min={0.5} max={3.5} step={0.25} value={activeLabel.tableBorderWidth ?? 1.5} onChange={(e) => updateActiveLabel({ tableBorderWidth: Number(e.target.value) })} />
                  <span>{activeLabel.tableBorderWidth ?? 1.5}px</span>
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Màu Bảng Tùy Chỉnh</span></div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 11.5 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="color" value={activeLabel.tableBgColor || '#ffffff'} onChange={(e) => updateActiveLabel({ tableBgColor: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                    Nền bảng
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="color" value={activeLabel.tableTextColor || '#0f172a'} onChange={(e) => updateActiveLabel({ tableTextColor: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                    Màu chữ
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="color" value={activeLabel.tableBorderColor || '#1e293b'} onChange={(e) => updateActiveLabel({ tableBorderColor: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                    Màu viền
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <input type="color" value={activeLabel.tableKeyBgColor || '#f1f5f9'} onChange={(e) => updateActiveLabel({ tintKeyCol: true, tableKeyBgColor: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                    Cột trái
                  </label>
                </div>
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <button type="button" className="btn xs" onClick={() => updateActiveLabel({ tableX: 0, tableY: 0, tableWidthPct: 100, tableRotate: 0 })}>🎯 Về vị trí gốc</button>
                  <button type="button" className="btn xs ghost" onClick={() => updateActiveLabel({ tableBgColor: '#ffffff', tableTextColor: '#0f172a', tableBorderColor: '' })}>Màu chuẩn</button>
                </div>
              </div>
            </>
          )}

          {/* CASE D: PUMP IMAGE SELECTED */}
          {activePartName === 'pump' && (
            <>
              <div className="pl-inspector-header">
                <div className="pl-inspector-title">⚙️ Ảnh Máy Bơm</div>
                <button type="button" className="btn xs ghost" onClick={() => setSelectedPart(null)}>Đóng</button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Xử Lý Ảnh &amp; Tách Nền</span></div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(activeLabel.removeWhiteBg)} onChange={(e) => updateActiveLabel({ removeWhiteBg: e.target.checked })} />
                  🪄 Tự tách nền trắng trong suốt
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(activeLabel.pumpShadow)} onChange={(e) => updateActiveLabel({ pumpShadow: e.target.checked })} />
                  ✨ Đổ bóng nổi 3D dưới chân bơm
                </label>

                <div className="pl-slider-row">
                  <span>Phóng to:</span>
                  <input type="range" min={35} max={300} value={activeLabel.imageScale ?? 112} onChange={(e) => updateActiveLabel({ imageScale: Number(e.target.value) })} />
                  <span>{activeLabel.imageScale ?? 112}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>Xoay góc:</span>
                  <input type="range" min={-180} max={180} value={activeLabel.imageRotate || 0} onChange={(e) => updateActiveLabel({ imageRotate: Number(e.target.value) })} />
                  <span>{activeLabel.imageRotate || 0}°</span>
                </div>
                <div className="pl-slider-row">
                  <span>Cắt trên:</span>
                  <input type="range" min={0} max={42} value={activeLabel.cropTop || 0} onChange={(e) => updateActiveLabel({ cropTop: Number(e.target.value) })} />
                  <span>{activeLabel.cropTop || 0}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>Cắt dưới:</span>
                  <input type="range" min={0} max={42} value={activeLabel.cropBottom || 0} onChange={(e) => updateActiveLabel({ cropBottom: Number(e.target.value) })} />
                  <span>{activeLabel.cropBottom || 0}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>Cắt trái/phải:</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input type="range" min={0} max={35} value={activeLabel.cropLeft || 0} onChange={(e) => updateActiveLabel({ cropLeft: Number(e.target.value) })} style={{ width: '50%' }} />
                    <input type="range" min={0} max={35} value={activeLabel.cropRight || 0} onChange={(e) => updateActiveLabel({ cropRight: Number(e.target.value) })} style={{ width: '50%' }} />
                  </div>
                  <span>{activeLabel.cropLeft || 0}/{activeLabel.cropRight || 0}</span>
                </div>
                <div className="pl-slider-row">
                  <span>Sáng / Nét:</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input type="range" min={80} max={135} value={activeLabel.imgBrightness || 103} onChange={(e) => updateActiveLabel({ imgBrightness: Number(e.target.value) })} style={{ width: '50%' }} />
                    <input type="range" min={80} max={140} value={activeLabel.imgContrast || 106} onChange={(e) => updateActiveLabel({ imgContrast: Number(e.target.value) })} style={{ width: '50%' }} />
                  </div>
                  <span>{activeLabel.imgBrightness || 103}%</span>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="btn xs" onClick={() => updateActiveLabel({ imageFlip: !activeLabel.imageFlip })}>⇄ Lật ngang</button>
                  <button type="button" className="btn xs" onClick={() => fileInputRef.current?.click()}>📤 Đổi ảnh</button>
                  <button
                    type="button"
                    className="btn xs ghost"
                    onClick={() => updateActiveLabel({ cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0, imageRotate: 0, imageScale: 112 })}
                  >
                    ↺ Reset
                  </button>
                </div>
              </div>
            </>
          )}

          {/* CASE E: RIBBON OR FOOTER SELECTED */}
          {(activePartName === 'ribbon' || activePartName === 'footer') && (
            <>
              <div className="pl-inspector-header">
                <div className="pl-inspector-title">{activePartName === 'ribbon' ? '🔖 Nhãn Góc Nổi Bật' : '🏅 Chân Tem & Chứng Nhận'}</div>
                <button type="button" className="btn xs ghost" onClick={() => setSelectedPart(null)}>Đóng</button>
              </div>
              {activePartName === 'ribbon' ? (
                <div className="pl-section">
                  <input
                    className="input"
                    value={activeLabel.cornerRibbon || ''}
                    onChange={(e) => updateActiveLabel({ cornerRibbon: e.target.value })}
                    placeholder="Nội dung nhãn góc..."
                  />
                  <div className="pl-chip-row">
                    {[
                      { id: 'outline', label: 'Viền khung' },
                      { id: 'solid', label: 'Nền đặc' },
                      { id: 'pill', label: 'Bo tròn' }
                    ].map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`pl-chip ${(activeLabel.ribbonStyle || 'outline') === st.id ? 'active' : ''}`}
                        onClick={() => updateActiveLabel({ ribbonStyle: st.id })}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5 }}>
                    <span>Màu nhãn:</span>
                    <input type="color" value={activeLabel.ribbonColor || '#dc2626'} onChange={(e) => updateActiveLabel({ ribbonColor: e.target.value })} style={{ width: 28, height: 24, border: 'none', padding: 0 }} />
                  </div>
                  <div className="pl-slider-row">
                    <span>Kích cỡ:</span>
                    <input type="range" min={65} max={185} value={activeLabel.ribbonScale || 100} onChange={(e) => updateActiveLabel({ ribbonScale: Number(e.target.value) })} />
                    <span>{activeLabel.ribbonScale || 100}%</span>
                  </div>
                  <div className="pl-slider-row">
                    <span>Xoay góc:</span>
                    <input type="range" min={-45} max={45} value={activeLabel.ribbonRotate || 0} onChange={(e) => updateActiveLabel({ ribbonRotate: Number(e.target.value) })} />
                    <span>{activeLabel.ribbonRotate || 0}°</span>
                  </div>
                  <button type="button" className="btn xs ghost" onClick={() => updateActiveLabel({ cornerRibbon: '' })}>🗑️ Xóa nhãn góc</button>
                </div>
              ) : (
                <div className="pl-section">
                  <input className="input" value={activeLabel.footerText || ''} onChange={(e) => updateActiveLabel({ footerText: e.target.value })} placeholder="Chữ chân tem..." />
                  <input className="input" value={activeLabel.hotlineBadge || ''} onChange={(e) => updateActiveLabel({ hotlineBadge: e.target.value })} placeholder="SĐT / Hotline..." />
                  <div className="pl-slider-row">
                    <span>Phóng to:</span>
                    <input type="range" min={70} max={165} value={activeLabel.footerScale || 100} onChange={(e) => updateActiveLabel({ footerScale: Number(e.target.value) })} />
                    <span>{activeLabel.footerScale || 100}%</span>
                  </div>
                  <button type="button" className="btn xs" onClick={() => updateActiveLabel({ footerX: 0, footerY: 0, footerScale: 100 })}>🎯 Về vị trí gốc</button>
                </div>
              )}
            </>
          )}

          {/* CASE F: FREE-FORM CUSTOM ELEMENT SELECTED */}
          {activeCustomElement && (
            <>
              <div className="pl-inspector-header">
                <div className="pl-inspector-title">
                  {activeCustomElement.type === 'text' && '🔤 Chỉnh Ô Chữ Tự Do'}
                  {activeCustomElement.type === 'sticker' && '✨ Chỉnh Icon / Con Dấu'}
                  {activeCustomElement.type === 'shape' && '🔷 Chỉnh Hình Khối / Kẻ'}
                  {activeCustomElement.type === 'qr' && '📱 Chỉnh Mã QR'}
                  {activeCustomElement.type === 'image' && '🖼️ Chỉnh Lớp Ảnh Phụ'}
                </div>
                <button type="button" className="btn xs ghost" onClick={() => setSelectedPart(null)}>Đóng</button>
              </div>

              {activeCustomElement.type === 'text' && (
                <div className="pl-section">
                  <textarea
                    className="input"
                    rows={2}
                    style={{ fontSize: 12.5, resize: 'vertical' }}
                    value={activeCustomElement.text || ''}
                    onChange={(e) => updateActiveCustomEl({ text: e.target.value })}
                    placeholder="Nhập nội dung chữ..."
                  />
                  <div className="pl-chip-row">
                    {FONT_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`pl-chip ${(activeCustomElement.fontId || 'sans') === f.id ? 'active' : ''}`}
                        onClick={() => updateActiveCustomEl({ fontId: f.id })}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <div className="pl-slider-row">
                    <span>Cỡ chữ:</span>
                    <input type="range" min={7} max={56} step={0.5} value={activeCustomElement.fontSize || 14} onChange={(e) => updateActiveCustomEl({ fontSize: Number(e.target.value) })} />
                    <span>{activeCustomElement.fontSize || 14}px</span>
                  </div>
                  <div className="pl-chip-row">
                    <button type="button" className={`pl-chip ${(activeCustomElement.fontWeight || 700) >= 800 ? 'active' : ''}`} onClick={() => updateActiveCustomEl({ fontWeight: (activeCustomElement.fontWeight || 700) >= 800 ? 500 : 800 })}>
                      <strong>B</strong> Đậm
                    </button>
                    <button type="button" className={`pl-chip ${activeCustomElement.italic ? 'active' : ''}`} onClick={() => updateActiveCustomEl({ italic: !activeCustomElement.italic })}>
                      <em>I</em> Nghiêng
                    </button>
                    <button type="button" className={`pl-chip ${activeCustomElement.underline ? 'active' : ''}`} onClick={() => updateActiveCustomEl({ underline: !activeCustomElement.underline })}>
                      <u>U</u> Gạch
                    </button>
                    <button type="button" className={`pl-chip ${activeCustomElement.uppercase ? 'active' : ''}`} onClick={() => updateActiveCustomEl({ uppercase: !activeCustomElement.uppercase })}>
                      AA Hoa
                    </button>
                  </div>
                  <div className="pl-chip-row">
                    {[
                      { id: 'left', label: 'Căn Trái' },
                      { id: 'center', label: 'Căn Giữa' },
                      { id: 'right', label: 'Căn Phải' }
                    ].map((al) => (
                      <button
                        key={al.id}
                        type="button"
                        className={`pl-chip ${(activeCustomElement.align || 'center') === al.id ? 'active' : ''}`}
                        onClick={() => updateActiveCustomEl({ align: al.id })}
                      >
                        {al.label}
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 11.5 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="color" value={activeCustomElement.color || '#0f172a'} onChange={(e) => updateActiveCustomEl({ color: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                      Màu chữ
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input
                        type="color"
                        value={activeCustomElement.bgColor && activeCustomElement.bgColor !== 'transparent' ? activeCustomElement.bgColor : '#eff6ff'}
                        onChange={(e) => updateActiveCustomEl({ bgColor: e.target.value, bgOpacity: Math.max(85, activeCustomElement.bgOpacity || 0) })}
                        style={{ width: 24, height: 22, border: 'none', padding: 0 }}
                      />
                      Màu nền hộp
                    </label>
                  </div>

                  <div className="pl-slider-row">
                    <span>Độ rõ nền hộp:</span>
                    <input type="range" min={0} max={100} value={activeCustomElement.bgOpacity ?? 0} onChange={(e) => updateActiveCustomEl({ bgOpacity: Number(e.target.value) })} />
                    <span>{activeCustomElement.bgOpacity ?? 0}%</span>
                  </div>
                  <div className="pl-slider-row">
                    <span>Viền khung:</span>
                    <input type="range" min={0} max={4} step={0.5} value={activeCustomElement.borderWidth || 0} onChange={(e) => updateActiveCustomEl({ borderWidth: Number(e.target.value) })} />
                    <span>{activeCustomElement.borderWidth || 0}px</span>
                  </div>
                  <div className="pl-slider-row">
                    <span>Bo góc hộp:</span>
                    <input type="range" min={0} max={30} value={Math.min(30, activeCustomElement.borderRadius ?? 6)} onChange={(e) => updateActiveCustomEl({ borderRadius: Number(e.target.value) })} />
                    <span>{Math.min(30, activeCustomElement.borderRadius ?? 6)}px</span>
                  </div>
                </div>
              )}

              {activeCustomElement.type === 'sticker' && (
                <div className="pl-section">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11.5 }}>Màu sắc Icon:</span>
                    {['#2563eb', '#dc2626', '#16a34a', '#eab308', '#0284c7', '#b45309', '#0f172a', '#ffffff'].map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => updateActiveCustomEl({ color: col })}
                        style={{
                          width: 22, height: 22, borderRadius: '50%', background: col,
                          border: activeCustomElement.color === col ? '2.5px solid var(--text)' : '1px solid var(--border2)', cursor: 'pointer'
                        }}
                      />
                    ))}
                    <input type="color" value={activeCustomElement.color || '#2563eb'} onChange={(e) => updateActiveCustomEl({ color: e.target.value })} style={{ width: 26, height: 22, border: 'none', padding: 0 }} />
                  </div>
                </div>
              )}

              {activeCustomElement.type === 'shape' && (
                <div className="pl-section">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 11.5 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="color" value={activeCustomElement.fill && activeCustomElement.fill !== 'transparent' ? activeCustomElement.fill : '#eff6ff'} onChange={(e) => updateActiveCustomEl({ fill: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                      Màu tô trong
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="color" value={activeCustomElement.stroke || '#2563eb'} onChange={(e) => updateActiveCustomEl({ stroke: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                      Màu nét viền
                    </label>
                  </div>
                  <div className="pl-slider-row">
                    <span>Độ đậm nền:</span>
                    <input type="range" min={0} max={100} value={activeCustomElement.fillOpacity ?? 85} onChange={(e) => updateActiveCustomEl({ fillOpacity: Number(e.target.value) })} />
                    <span>{activeCustomElement.fillOpacity ?? 85}%</span>
                  </div>
                  <div className="pl-slider-row">
                    <span>Độ dày nét:</span>
                    <input type="range" min={0} max={8} step={0.5} value={activeCustomElement.strokeWidth ?? 2} onChange={(e) => updateActiveCustomEl({ strokeWidth: Number(e.target.value) })} />
                    <span>{activeCustomElement.strokeWidth ?? 2}px</span>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                    <input type="checkbox" checked={Boolean(activeCustomElement.dashed)} onChange={(e) => updateActiveCustomEl({ dashed: e.target.checked })} />
                    Viền nét đứt (Dashed)
                  </label>
                </div>
              )}

              {activeCustomElement.type === 'qr' && (
                <div className="pl-section">
                  <label style={{ fontSize: 11.5, fontWeight: 700 }}>Nội dung / Link Mã QR:</label>
                  <input
                    className="input"
                    value={activeCustomElement.qrValue || ''}
                    onChange={(e) => updateActiveCustomEl({ qrValue: e.target.value })}
                    placeholder="https://..."
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: 11.5 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="color" value={activeCustomElement.color || '#0f172a'} onChange={(e) => updateActiveCustomEl({ color: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                      Màu QR
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input type="color" value={activeCustomElement.bgColor || '#ffffff'} onChange={(e) => updateActiveCustomEl({ bgColor: e.target.value })} style={{ width: 24, height: 22, border: 'none', padding: 0 }} />
                      Nền QR
                    </label>
                  </div>
                </div>
              )}

              {activeCustomElement.type === 'image' && (
                <div className="pl-section">
                  <div className="pl-section-title"><span>Xử Lý Ảnh / Logo Dán Đè</span></div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(activeCustomElement.removeWhiteBg)}
                      onChange={(e) => updateActiveCustomEl({ removeWhiteBg: e.target.checked })}
                    />
                    Tự tách nền trắng thành trong suốt
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={Boolean(activeCustomElement.opaqueBg)}
                      onChange={(e) => updateActiveCustomEl({ opaqueBg: e.target.checked })}
                    />
                    Đặt hộp nền đặc che đè lớp bên dưới
                  </label>
                  {activeCustomElement.opaqueBg && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5 }}>
                      <span>Màu hộp che:</span>
                      <input
                        type="color"
                        value={activeCustomElement.bgColor || '#ffffff'}
                        onChange={(e) => updateActiveCustomEl({ bgColor: e.target.value })}
                        style={{ width: 28, height: 22, border: 'none', padding: 0 }}
                      />
                      <span>Bo góc:</span>
                      <input
                        type="range"
                        min={0}
                        max={30}
                        value={activeCustomElement.borderRadius ?? 6}
                        onChange={(e) => updateActiveCustomEl({ borderRadius: Number(e.target.value) })}
                        style={{ width: 70 }}
                      />
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn xs" onClick={() => readClipboardImageTo('replace_custom_img')}>
                      Dán ảnh mới từ Clipboard
                    </button>
                    <button type="button" className="btn xs" onClick={() => extraLayerImgRef.current?.click()}>
                      Thêm ảnh khác
                    </button>
                  </div>
                </div>
              )}

              {/* Common Transform & Layer Controls for Any Custom Element */}
              <div className="pl-section">
                <div className="pl-section-title"><span>Xoay, Độ Mờ &amp; Thứ Tự Lớp</span></div>
                <div className="pl-slider-row">
                  <span>Xoay góc:</span>
                  <input type="range" min={-180} max={180} value={activeCustomElement.rotate || 0} onChange={(e) => updateActiveCustomEl({ rotate: Number(e.target.value) })} />
                  <span>{activeCustomElement.rotate || 0}°</span>
                </div>
                <div className="pl-slider-row">
                  <span>Độ rõ:</span>
                  <input type="range" min={15} max={100} value={activeCustomElement.opacity ?? 100} onChange={(e) => updateActiveCustomEl({ opacity: Number(e.target.value) })} />
                  <span>{activeCustomElement.opacity ?? 100}%</span>
                </div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  <button type="button" className="btn xs" onClick={() => updateActiveCustomEl({ z: Math.min(30, (activeCustomElement.z ?? 8) + 1) })}>⬆ Lên lớp</button>
                  <button type="button" className="btn xs" onClick={() => updateActiveCustomEl({ z: Math.max(1, (activeCustomElement.z ?? 8) - 1) })}>⬇ Xuống lớp</button>
                  <button
                    type="button"
                    className="btn xs"
                    onClick={() => {
                      const copy = { ...activeCustomElement, id: uid(), x: (activeCustomElement.x || 0) + 12, y: (activeCustomElement.y || 0) + 12 }
                      updateActiveLabel({ customElements: [...(activeLabel.customElements || []), copy] })
                      setSelectedPart({ sheetIdx: activeSheetIdx, slotIdx: effectiveSlotIdx, part: `custom:${copy.id}` })
                    }}
                  >
                    ⧉ Nhân bản
                  </button>
                  <button
                    type="button"
                    className="btn xs"
                    onClick={() => updateActiveCustomEl({ locked: !activeCustomElement.locked })}
                  >
                    {activeCustomElement.locked ? '🔒 Mở khóa' : '🔓 Khóa'}
                  </button>
                  <button
                    type="button"
                    className="btn xs"
                    style={{ color: '#dc2626' }}
                    onClick={() => {
                      updateActiveLabel({ customElements: (activeLabel.customElements || []).filter((el) => el.id !== activeCustomElement.id) })
                      setSelectedPart(null)
                    }}
                  >
                    🗑️ Xóa
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
