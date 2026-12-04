import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import html2canvas from 'html2canvas'
import { useToast } from '../components/Toast'
import './pumpLabel.css'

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
  { id: 'classic', name: 'Chuẩn UPTI Oval', desc: 'Khung Oval viền đôi giống mẫu chuẩn' },
  { id: 'industrial', name: 'Kỹ Thuật Hiện Đại', desc: 'Thanh tiêu đề nổi + viền đậm' },
  { id: 'metal', name: 'Mác Kim Loại', desc: 'Khung 4 đinh tán chuẩn mác máy' },
  { id: 'minimal', name: 'Đen Trắng Laser', desc: 'Siêu nét, tiết kiệm mực in' }
]

const FONT_OPTIONS = [
  { id: 'sans', label: 'Be Vietnam Pro', family: "'Be Vietnam Pro', 'Inter', Arial, sans-serif", headerFamily: "Georgia, 'Times New Roman', serif" },
  { id: 'serif', label: 'Cổ Điển (Georgia)', family: "Georgia, 'Times New Roman', serif", headerFamily: "Georgia, 'Times New Roman', serif" },
  { id: 'jakarta', label: 'Plus Jakarta', family: "'Plus Jakarta Sans', 'Be Vietnam Pro', sans-serif", headerFamily: "'Plus Jakarta Sans', sans-serif" },
  { id: 'mono', label: 'Kỹ Thuật (Mono)', family: "'JetBrains Mono', monospace", headerFamily: "'JetBrains Mono', monospace" }
]

const BRAND_COLORS = [
  { id: 'upti_blue', label: 'Xanh UPTI', color: '#315f9b' },
  { id: 'navy', label: 'Xanh Đậm', color: '#1e3a8a' },
  { id: 'sky', label: 'Xanh Biển', color: '#0284c7' },
  { id: 'red_pccc', label: 'Đỏ PCCC', color: '#b91c1c' },
  { id: 'teal', label: 'Xanh Ngọc', color: '#0f766e' },
  { id: 'bw', label: 'Đen Trắng', color: '#111827' }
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

const CERT_BADGES = ['QC PASSED', '100% DÂY ĐỒNG', 'ISO 9001', 'CE', 'IP68', 'IP55', 'BH 12 THÁNG']
const RIBBON_PRESETS = ['', 'HÀNG SẴN KHO', 'HÀNG DỰ ÁN', '3 PHA 380V', '1 PHA 220V', 'BẢO HÀNH 12T']

const SVG_HEX_PATTERN =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='49' viewBox='0 0 28 49'%3E%3Cg fill-rule='evenodd'%3E%3Cg fill='%233b82f6' fill-opacity='0.08'%3E%3Cpath d='M13.99 9.25l13 7.5v15l-13 7.5L1 31.75v-15l12.99-7.5zM3 17.9v12.7l10.99 6.34 11-6.35V17.9l-11-6.34L3 17.9zM0 15l12.98-7.5V0h-2v6.35L0 12.69v2.3zm0 18.5L12.98 41v8h-2v-6.85L0 35.81v-2.3zM15 0v7.5L27.99 15H28v-2.31h-.01L17 6.35V0h-2zm0 49v-8l12.99-7.5H28v2.31h-.01L17 42.15V49h-2z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"

const SVG_WAVE_BLUE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500' preserveAspectRatio='none'%3E%3Cdefs%3E%3ClinearGradient id='g1' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23eff6ff'/%3E%3Cstop offset='100%25' stop-color='%23ffffff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='500' fill='url(%23g1)'/%3E%3Cpath d='M0,390 C220,330 420,460 800,360 L800,500 L0,500 Z' fill='%232563eb' fill-opacity='0.14'/%3E%3Cpath d='M0,430 C260,380 510,480 800,405 L800,500 L0,500 Z' fill='%231d4ed8' fill-opacity='0.22'/%3E%3Cpath d='M0,0 L800,0 L800,55 C520,105 260,15 0,70 Z' fill='%233b82f6' fill-opacity='0.12'/%3E%3C/svg%3E"

const CARD_BG_PRESETS = [
  // Clean & Minimal
  { id: 'white', label: 'Trắng tinh', style: { backgroundColor: '#ffffff' } },
  {
    id: 'dots',
    label: 'Chấm bi mịn',
    style: {
      backgroundColor: '#ffffff',
      backgroundImage: 'radial-gradient(rgba(30, 58, 138, 0.14) 1px, transparent 1px)',
      backgroundSize: '11px 11px'
    }
  },
  {
    id: 'grid',
    label: 'Lưới kỹ thuật',
    style: {
      backgroundColor: '#f8fafc',
      backgroundImage: 'linear-gradient(to right, rgba(37,99,235,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.09) 1px, transparent 1px)',
      backgroundSize: '14px 14px'
    }
  },
  // Metallic Brushed
  {
    id: 'silver',
    label: 'Nhôm bạc 45°',
    style: { background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 32%, #f8fafc 60%, #cbd5e1 100%)' }
  },
  {
    id: 'inox_h',
    label: 'Inox xước ngang',
    style: {
      backgroundColor: '#eef2f6',
      backgroundImage: 'linear-gradient(180deg, #ffffff 0%, #e2e8f0 22%, #f8fafc 48%, #cbd5e1 76%, #f1f5f9 100%), repeating-linear-gradient(0deg, rgba(15,23,42,0.04) 0px, rgba(15,23,42,0.04) 1px, transparent 1px, transparent 4px)'
    }
  },
  {
    id: 'titanium',
    label: 'Thép Titan',
    style: { background: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 48%, #cbd5e1 75%, #f1f5f9 100%)' }
  },
  {
    id: 'silver_glow',
    label: 'Hào quang bạc',
    style: { background: 'radial-gradient(circle at 72% 55%, #ffffff 0%, #e2e8f0 55%, #cbd5e1 100%)' }
  },
  {
    id: 'gold',
    label: 'Nhũ vàng đồng',
    style: { background: 'linear-gradient(135deg, #fffdf5 0%, #fef3c7 45%, #fde68a 82%, #fef9c3 100%)' }
  },
  {
    id: 'stripe',
    label: 'Sọc bạc mờ',
    style: {
      backgroundColor: '#ffffff',
      backgroundImage: 'repeating-linear-gradient(0deg, rgba(15,23,42,0.04) 0px, rgba(15,23,42,0.04) 1px, transparent 1px, transparent 9px)'
    }
  },
  // Gradients & Hydraulic Themes
  {
    id: 'ice',
    label: 'Xanh băng',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #eff6ff 55%, #bfdbfe 100%)' }
  },
  {
    id: 'wave_blue',
    label: 'Sóng thủy lực',
    style: {
      backgroundColor: '#ffffff',
      backgroundImage: `url("${SVG_WAVE_BLUE}")`,
      backgroundSize: '100% 100%'
    }
  },
  {
    id: 'emerald',
    label: 'Ngọc lục bảo',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #ecfdf5 55%, #a7f3d0 100%)' }
  },
  {
    id: 'amber',
    label: 'Cam ánh nắng',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 55%, #fed7aa 100%)' }
  },
  {
    id: 'hex_tech',
    label: 'Tổ ong công nghệ',
    style: {
      backgroundColor: '#f8fafc',
      backgroundImage: `url("${SVG_HEX_PATTERN}")`,
      backgroundSize: '28px 49px'
    }
  },
  {
    id: 'diag_hatch',
    label: 'Gạch chéo tech',
    style: {
      backgroundColor: '#ffffff',
      backgroundImage: 'repeating-linear-gradient(-45deg, rgba(37, 99, 235, 0.05) 0px, rgba(37, 99, 235, 0.05) 2px, transparent 2px, transparent 12px)'
    }
  },
  // Sport / Corner Accent Themes
  {
    id: 'corner_blue',
    label: 'Góc chéo Xanh',
    style: {
      background: 'linear-gradient(135deg, #2563eb 0%, #2563eb 7%, #60a5fa 7%, #60a5fa 9.5%, #ffffff 9.5%, #ffffff 90.5%, #60a5fa 90.5%, #60a5fa 93%, #1e40af 93%, #1e40af 100%)'
    }
  },
  {
    id: 'corner_red',
    label: 'Góc chéo PCCC',
    style: {
      background: 'linear-gradient(135deg, #dc2626 0%, #dc2626 7%, #f87171 7%, #f87171 9.5%, #ffffff 9.5%, #ffffff 90.5%, #f87171 90.5%, #f87171 93%, #991b1b 93%, #991b1b 100%)'
    }
  },
  // Luxury Dark Themes
  {
    id: 'dark_pro',
    label: 'Đen than Pro',
    isDark: true,
    style: { background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#f8fafc' }
  },
  {
    id: 'carbon',
    label: 'Carbon Sợi Dệt',
    isDark: true,
    style: {
      backgroundColor: '#111827',
      backgroundImage:
        'linear-gradient(27deg, #151515 5px, transparent 5px) 0 5px, linear-gradient(207deg, #151515 5px, transparent 5px) 10px 0px, linear-gradient(27deg, #222 5px, transparent 5px) 0px 10px, linear-gradient(207deg, #222 5px, transparent 5px) 10px 5px, linear-gradient(90deg, #1b1b1b 10px, transparent 10px), linear-gradient(#1d1d1d 25%, #1a1a1a 25%, #1a1a1a 50%, transparent 50%, transparent 75%, #242424 75%, #242424)',
      backgroundSize: '20px 20px',
      color: '#f8fafc'
    }
  },
  {
    id: 'blueprint_dark',
    label: 'Bản vẽ Blueprint',
    isDark: true,
    style: {
      backgroundColor: '#0c2d57',
      backgroundImage: 'linear-gradient(to right, rgba(147,197,253,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(147,197,253,0.16) 1px, transparent 1px)',
      backgroundSize: '15px 15px',
      color: '#f8fafc'
    }
  },
  {
    id: 'gold_dark',
    label: 'Đen Vàng VIP',
    isDark: true,
    style: {
      background: 'linear-gradient(135deg, #09090b 0%, #18181b 70%, #422006 100%)',
      boxShadow: 'inset 0 0 0 2.5px #eab308',
      color: '#fef08a'
    }
  }
]

const ROW_TEMPLATES_EN = ['Model', 'Flow rate', 'Head', 'Power', 'Voltage']
const ROW_TEMPLATES_VI = ['Model', 'Lưu lượng', 'Cột áp', 'Công suất', 'Điện áp']

const uid = () => `id_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

const createDefaultLabel = (overrides = {}) => ({
  id: uid(),
  templateId: 'classic',
  brandText: 'UPTI PUMP',
  brandSubtitle: '',
  headerMode: 'pill', // 'pill' | 'image'
  headerColor: '#315f9b',
  headerLogoSrc: '/logo_upti.png',
  logoScale: 135,
  logoX: 0,
  logoY: 0,
  logoRemoveWhiteBg: true,
  logoTrimBg: true,
  fontId: 'sans',
  headerSizeScale: 100,
  tableSizeScale: 100,
  tableRadius: 10,
  tableBorderWidth: 1.5,
  tintKeyCol: false,
  zebraRows: false,
  swapSides: false,
  cardBgMode: 'white',
  cardBgColor: '#f1f5f9',
  cardBgImage: '',
  cardBgOpacity: 100,
  rows: [
    { key: 'Model', value: '3M50-200/22' },
    { key: 'Flow rate', value: '50 – 70 m³/h' },
    { key: 'Head', value: '62 – 71 m' },
    { key: 'Power', value: '22 kW – 30 HP' },
    { key: 'Voltage', value: '380V / 50Hz' }
  ],
  imageSrc: '/product_images/p_CwJ78zu5sbKMT8ruwSDm_0.jpg',
  catalogGallery: [],
  imageScale: 108,
  imageX: 0,
  imageY: 0,
  imageRotate: 0,
  imageFlip: false,
  cropTop: 0,
  cropBottom: 0,
  cropLeft: 0,
  cropRight: 0,
  removeWhiteBg: true,
  imgBrightness: 103,
  imgContrast: 106,
  badges: [],
  cornerRibbon: '',
  hotlineBadge: '',
  footerText: '',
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
      headerColor: '#1e3a8a',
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

/**
 * Offscreen canvas processor for crop + transparent white-bg removal + auto-trim + brightness/contrast.
 * Output works identically across live DOM, window.print() PDF, and html2canvas PNG export!
 */
function useProcessedImage({
  src = '',
  cropTop = 0,
  cropBottom = 0,
  cropLeft = 0,
  cropRight = 0,
  removeWhiteBg = false,
  trimTransparent = false,
  brightness = 100,
  contrast = 100
}) {
  const needsProcessing =
    cropTop > 0 ||
    cropBottom > 0 ||
    cropLeft > 0 ||
    cropRight > 0 ||
    removeWhiteBg ||
    trimTransparent ||
    brightness !== 100 ||
    contrast !== 100

  const [processedUrl, setProcessedUrl] = useState(src)

  useEffect(() => {
    if (!src) {
      setProcessedUrl('')
      return
    }
    if (!needsProcessing) {
      setProcessedUrl(src)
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
        if (!w || !h) return setProcessedUrl(src)

        const sx = Math.round((w * Math.min(45, cropLeft)) / 100)
        const sy = Math.round((h * Math.min(45, cropTop)) / 100)
        const ex = Math.round(w - (w * Math.min(45, cropRight)) / 100)
        const ey = Math.round(h - (h * Math.min(45, cropBottom)) / 100)
        const sw = Math.max(8, ex - sx)
        const sh = Math.max(8, ey - sy)

        const scale = Math.min(1, 900 / Math.max(sw, sh))
        const cw = Math.max(1, Math.round(sw * scale))
        const ch = Math.max(1, Math.round(sh * scale))

        const canvas = document.createElement('canvas')
        canvas.width = cw
        canvas.height = ch
        const ctx = canvas.getContext('2d')
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch)
        ctx.filter = 'none'

        if (removeWhiteBg) {
          const imgData = ctx.getImageData(0, 0, cw, ch)
          const d = imgData.data
          for (let i = 0; i < d.length; i += 4) {
            const r = d[i]
            const g = d[i + 1]
            const b = d[i + 2]
            const minC = Math.min(r, g, b)
            const maxC = Math.max(r, g, b)
            if (minC > 224 && maxC - minC < 28) {
              const alphaRatio = Math.max(0, Math.min(1, (245 - minC) / 21))
              d[i + 3] = Math.round(d[i + 3] * alphaRatio)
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
        if (!cancelled) setProcessedUrl(src)
      }
    }
    img.onerror = () => {
      if (!cancelled) setProcessedUrl(src)
    }
    img.src = src
    return () => { cancelled = true }
  }, [src, cropTop, cropBottom, cropLeft, cropRight, removeWhiteBg, trimTransparent, brightness, contrast, needsProcessing])

  return processedUrl || src
}

const resolveCardBgStyle = (lbl) => {
  const mode = lbl.cardBgMode || 'white'
  if (mode === 'solid') return { backgroundColor: lbl.cardBgColor || '#ffffff' }
  if (mode === 'image' && lbl.cardBgImage) {
    return {
      backgroundColor: '#ffffff'
    }
  }
  const preset = CARD_BG_PRESETS.find(p => p.id === mode)
  return preset ? preset.style : { backgroundColor: '#ffffff' }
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
  onSelectSlot,
  onSelectElement,
  onBeginDrag,
  onLiveUpdateLabel,
  onEndDrag,
  onUpdateLabel
}) {
  const processedImg = useProcessedImage({
    src: lbl.imageSrc,
    cropTop: lbl.cropTop,
    cropBottom: lbl.cropBottom,
    cropLeft: lbl.cropLeft,
    cropRight: lbl.cropRight,
    removeWhiteBg: lbl.removeWhiteBg,
    brightness: lbl.imgBrightness ?? 100,
    contrast: lbl.imgContrast ?? 100
  })

  const processedLogo = useProcessedImage({
    src: lbl.headerLogoSrc,
    removeWhiteBg: lbl.logoRemoveWhiteBg ?? true,
    trimTransparent: lbl.logoTrimBg ?? true
  })

  const fontOpt = FONT_OPTIONS.find(f => f.id === lbl.fontId) || FONT_OPTIONS[0]
  const tpl = lbl.templateId || 'classic'

  const [editing, setEditing] = useState(null)
  const [editVal, setEditVal] = useState('')

  const basePillSize = layoutMode === '1up' ? 42 : layoutMode === '4up' ? 20 : layoutMode === '6up' ? 16 : 34
  const pillFontSize = Math.round(basePillSize * ((lbl.headerSizeScale || 100) / 100))

  const baseTableSize = layoutMode === '1up' ? 21 : layoutMode === '4up' ? 11.5 : layoutMode === '6up' ? 9.5 : 17.5
  const tableFontSize = Number((baseTableSize * ((lbl.tableSizeScale || 100) / 100)).toFixed(1))

  const baseLogoH = layoutMode === '1up' ? 22 : layoutMode === '4up' ? 10.5 : layoutMode === '6up' ? 8.5 : 14
  const logoScale = lbl.logoScale ?? 135
  const logoHeightMm = Number((baseLogoH * (logoScale / 100)).toFixed(2))

  const basePumpBoxPct = Math.min(130, Math.max(40, Math.round((lbl.imageScale ?? 108) * 0.85)))

  const commitInlineEdit = () => {
    if (!editing) return
    if (editing.type === 'brand') {
      onUpdateLabel({ brandText: editVal })
    } else if (editing.type === 'row') {
      const nextRows = lbl.rows.map((r, idx) => idx === editing.rowIdx ? { ...r, [editing.field]: editVal } : r)
      onUpdateLabel({ rows: nextRows })
    }
    setEditing(null)
  }

  const startDragMove = (e, part) => {
    e.stopPropagation()
    onSelectElement(part)
    const snap = onBeginDrag()
    const startX = e.clientX
    const startY = e.clientY
    const origX = part === 'logo' ? (lbl.logoX || 0) : (lbl.imageX || 0)
    const origY = part === 'logo' ? (lbl.logoY || 0) : (lbl.imageY || 0)
    const scaleFactor = previewZoom || 1

    const onMove = (ev) => {
      const dx = Math.round((ev.clientX - startX) / scaleFactor)
      const dy = Math.round((ev.clientY - startY) / scaleFactor)
      if (part === 'logo') onLiveUpdateLabel({ logoX: origX + dx, logoY: origY + dy })
      else onLiveUpdateLabel({ imageX: origX + dx, imageY: origY + dy })
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      onEndDrag(snap)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const startCornerResize = (e, part, corner) => {
    e.stopPropagation()
    onSelectElement(part)
    const snap = onBeginDrag()
    const startX = e.clientX
    const startY = e.clientY
    const origScale = part === 'logo' ? (lbl.logoScale ?? 135) : (lbl.imageScale ?? 108)
    const scaleFactor = previewZoom || 1
    const dirX = corner.includes('e') ? 1 : -1
    const dirY = corner.includes('s') ? 1 : -1

    const onMove = (ev) => {
      const dx = ((ev.clientX - startX) * dirX) / scaleFactor
      const dy = ((ev.clientY - startY) * dirY) / scaleFactor
      const delta = (dx + dy) * 0.75
      if (part === 'logo') {
        const nextScale = Math.max(40, Math.min(380, Math.round(origScale + delta)))
        onLiveUpdateLabel({ logoScale: nextScale })
      } else {
        const nextScale = Math.max(35, Math.min(240, Math.round(origScale + delta)))
        onLiveUpdateLabel({ imageScale: nextScale })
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
  const modelVal = lbl.rows.find(r => /model/i.test(r.key))?.value || lbl.rows[0]?.value || ''
  const isDarkBg = CARD_BG_PRESETS.some(p => p.id === lbl.cardBgMode && p.isDark)
  const cardBgStyle = resolveCardBgStyle(lbl)

  const isLogoSelected = selectedElementPart === 'logo'
  const isPumpSelected = selectedElementPart === 'pump'

  const renderPumpBox = () => (
    <div className="pl-pump-img-box">
      <div
        className={`pl-selectable-wrap ${isPumpSelected ? 'is-active' : ''}`}
        style={{
          width: `${basePumpBoxPct}%`,
          height: `${basePumpBoxPct}%`,
          transform: `translate(${lbl.imageX || 0}px, ${lbl.imageY || 0}px)`
        }}
        onMouseDown={(e) => startDragMove(e, 'pump')}
        onClick={(e) => {
          e.stopPropagation()
          onSelectElement('pump')
        }}
        title="Bấm chọn, kéo để di chuyển hoặc kéo 4 góc để phóng to/thu nhỏ"
      >
        {processedImg && (
          <img
            src={processedImg}
            alt="Pump"
            className="pl-pump-img"
            style={{
              transform: `rotate(${lbl.imageRotate || 0}deg) scaleX(${lbl.imageFlip ? -1 : 1})`
            }}
          />
        )}

        {isPumpSelected && (
          <>
            <div className="pl-resize-handle nw pl-no-print" onMouseDown={(e) => startCornerResize(e, 'pump', 'nw')} />
            <div className="pl-resize-handle ne pl-no-print" onMouseDown={(e) => startCornerResize(e, 'pump', 'ne')} />
            <div className="pl-resize-handle sw pl-no-print" onMouseDown={(e) => startCornerResize(e, 'pump', 'sw')} />
            <div className="pl-resize-handle se pl-no-print" onMouseDown={(e) => startCornerResize(e, 'pump', 'se')} />

            <div className="pl-img-mini-bar pl-no-print" onMouseDown={e => e.stopPropagation()}>
              <button type="button" onClick={() => onUpdateLabel({ imageScale: Math.max(35, (lbl.imageScale ?? 108) - 10) })} title="Thu nhỏ">🔍-</button>
              <span style={{ color: '#93c5fd', fontSize: 10.5, fontWeight: 700, padding: '0 3px' }}>{lbl.imageScale ?? 108}%</span>
              <button type="button" onClick={() => onUpdateLabel({ imageScale: Math.min(240, (lbl.imageScale ?? 108) + 10) })} title="Phóng to">🔍+</button>
              <button type="button" onClick={() => onUpdateLabel({ imageFlip: !lbl.imageFlip })} title="Lật hướng">⇄</button>
              <button type="button" onClick={() => onUpdateLabel({ imageRotate: ((lbl.imageRotate || 0) + 15) % 360 })} title="Xoay +15°">🔄</button>
              <button type="button" onClick={() => onUpdateLabel({ imageX: 0, imageY: 0, imageRotate: 0, imageScale: 108 })} title="Reset">↺</button>
            </div>
          </>
        )}
      </div>
    </div>
  )

  return (
    <div
      className={`pl-label-card tpl-${tpl} ${!cloneMode ? 'selectable' : ''} ${!cloneMode && isSlotSelected ? 'selected-slot' : ''} ${showCardBorder && tpl === 'classic' ? 'with-card-border' : ''}`}
      style={{
        fontFamily: fontOpt.family,
        '--brand-color': brandColor,
        ...cardBgStyle
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelectSlot()
      }}
    >
      {/* Optional custom background image */}
      {lbl.cardBgMode === 'image' && lbl.cardBgImage && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `url(${lbl.cardBgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: (lbl.cardBgOpacity ?? 100) / 100,
            borderRadius: 'inherit',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
      )}

      {!cloneMode && isSlotSelected && (
        <span className="pl-slot-tag pl-no-print">Đang sửa Ô #{slotIdx + 1}</span>
      )}

      {tpl === 'metal' && (
        <>
          <span className="pl-rivet tl" />
          <span className="pl-rivet tr" />
          <span className="pl-rivet bl" />
          <span className="pl-rivet br" />
        </>
      )}

      {lbl.cornerRibbon && (
        <div className="pl-corner-ribbon" style={{ color: tpl === 'minimal' ? '#111827' : '#dc2626' }}>
          {lbl.cornerRibbon}
        </div>
      )}

      {/* Header */}
      <div className="pl-brand-header" style={{ position: 'relative', zIndex: 2 }}>
        {lbl.headerMode === 'image' && lbl.headerLogoSrc ? (
          <div
            className={`pl-selectable-wrap ${isLogoSelected ? 'is-active' : ''}`}
            style={{
              height: `${logoHeightMm}mm`,
              maxWidth: '92%',
              transform: `translate(${lbl.logoX || 0}px, ${lbl.logoY || 0}px)`
            }}
            onMouseDown={(e) => startDragMove(e, 'logo')}
            onClick={(e) => {
              e.stopPropagation()
              onSelectElement('logo')
            }}
            title="Bấm chọn logo, kéo 4 góc để phóng to/thu nhỏ hoặc kéo để di chuyển"
          >
            <img
              src={processedLogo}
              alt={lbl.brandText}
              className="pl-logo-img-el"
              style={{ height: '100%', width: 'auto', maxWidth: '100%' }}
            />

            {isLogoSelected && (
              <>
                <div className="pl-resize-handle nw pl-no-print" onMouseDown={(e) => startCornerResize(e, 'logo', 'nw')} />
                <div className="pl-resize-handle ne pl-no-print" onMouseDown={(e) => startCornerResize(e, 'logo', 'ne')} />
                <div className="pl-resize-handle sw pl-no-print" onMouseDown={(e) => startCornerResize(e, 'logo', 'sw')} />
                <div className="pl-resize-handle se pl-no-print" onMouseDown={(e) => startCornerResize(e, 'logo', 'se')} />

                <div className="pl-img-mini-bar pl-no-print" onMouseDown={e => e.stopPropagation()}>
                  <button type="button" onClick={() => onUpdateLabel({ logoScale: Math.max(40, (lbl.logoScale ?? 135) - 15) })} title="Thu nhỏ logo">🔍-</button>
                  <span style={{ color: '#93c5fd', fontSize: 10.5, fontWeight: 700, padding: '0 3px' }}>{lbl.logoScale ?? 135}%</span>
                  <button type="button" onClick={() => onUpdateLabel({ logoScale: Math.min(380, (lbl.logoScale ?? 135) + 15) })} title="Phóng to logo">🔍+</button>
                  <button type="button" onClick={() => onUpdateLabel({ logoRemoveWhiteBg: !(lbl.logoRemoveWhiteBg ?? true) })} title="Bật/tắt tách nền trắng logo">🪄</button>
                  <button type="button" onClick={() => onUpdateLabel({ logoX: 0, logoY: 0, logoScale: 135 })} title="Reset logo">↺</button>
                </div>
              </>
            )}
          </div>
        ) : tpl === 'industrial' ? (
          <div className="pl-brand-bar" style={{ backgroundColor: brandColor }}>
            <span
              style={{ fontFamily: fontOpt.headerFamily, fontSize: Math.round(pillFontSize * 0.78) }}
              onDoubleClick={(e) => {
                e.stopPropagation()
                setEditing({ type: 'brand' })
                setEditVal(lbl.brandText)
              }}
              title="Nháy đúp để sửa nhanh"
            >
              {editing?.type === 'brand' ? (
                <input
                  autoFocus
                  value={editVal}
                  onChange={e => setEditVal(e.target.value)}
                  onBlur={commitInlineEdit}
                  onKeyDown={e => e.key === 'Enter' && commitInlineEdit()}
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
            title="Nháy đúp để sửa tên Hãng"
          >
            {editing?.type === 'brand' ? (
              <input
                autoFocus
                value={editVal}
                onChange={e => setEditVal(e.target.value)}
                onBlur={commitInlineEdit}
                onKeyDown={e => e.key === 'Enter' && commitInlineEdit()}
                style={{ font: 'inherit', color: '#fff', background: 'transparent', border: '1px dashed #fff', outline: 'none', textAlign: 'center', width: '100%' }}
              />
            ) : (lbl.brandText || 'UPTI PUMP')}
          </div>
        )}

        {lbl.brandSubtitle && (
          <div className="pl-brand-subtitle" style={isDarkBg ? { color: '#cbd5e1' } : undefined}>{lbl.brandSubtitle}</div>
        )}
      </div>

      {/* Body */}
      <div className={`pl-label-body ${lbl.swapSides ? 'swapped' : ''}`} style={{ position: 'relative', zIndex: 1 }}>
        {lbl.swapSides && renderPumpBox()}

        <div
          className="pl-spec-table"
          style={{
            borderRadius: `${lbl.tableRadius ?? 10}px`,
            borderWidth: `${lbl.tableBorderWidth ?? 1.5}px`,
            borderColor: tpl === 'industrial' ? brandColor : '#1e293b'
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
                  borderRightWidth: `${Math.max(1, (lbl.tableBorderWidth ?? 1.5) - 0.2)}px`
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation()
                  setEditing({ type: 'row', rowIdx: rIdx, field: 'key' })
                  setEditVal(r.key)
                }}
                title="Nháy đúp để sửa trực tiếp"
              >
                {editing?.type === 'row' && editing.rowIdx === rIdx && editing.field === 'key' ? (
                  <input
                    autoFocus
                    value={editVal}
                    onChange={e => setEditVal(e.target.value)}
                    onBlur={commitInlineEdit}
                    onKeyDown={e => e.key === 'Enter' && commitInlineEdit()}
                    style={{ font: 'inherit', width: '100%', border: '1px solid #2563eb', outline: 'none', background: '#eff6ff' }}
                  />
                ) : r.key}
              </div>
              <div
                className="pl-spec-val"
                style={{ fontSize: tableFontSize + 0.5 }}
                onDoubleClick={(e) => {
                  e.stopPropagation()
                  setEditing({ type: 'row', rowIdx: rIdx, field: 'value' })
                  setEditVal(r.value)
                }}
                title="Nháy đúp để sửa trực tiếp"
              >
                {editing?.type === 'row' && editing.rowIdx === rIdx && editing.field === 'value' ? (
                  <input
                    autoFocus
                    value={editVal}
                    onChange={e => setEditVal(e.target.value)}
                    onBlur={commitInlineEdit}
                    onKeyDown={e => e.key === 'Enter' && commitInlineEdit()}
                    style={{ font: 'inherit', width: '100%', border: '1px solid #2563eb', outline: 'none', background: '#eff6ff' }}
                  />
                ) : r.value}
              </div>
            </div>
          ))}
        </div>

        {!lbl.swapSides && renderPumpBox()}
      </div>

      {/* Bottom Badges / Hotline / Footer */}
      {(lbl.badges?.length > 0 || lbl.footerText || lbl.hotlineBadge) && (
        <div className="pl-label-bottom" style={{ position: 'relative', zIndex: 2 }}>
          {lbl.badges?.length > 0 && (
            <div className="pl-badges-strip">
              {lbl.badges.map(b => (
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
    </div>
  )
}

export default function PumpLabelPage() {
  const toast = useToast()
  const fileInputRef = useRef(null)
  const logoFileInputRef = useRef(null)
  const bgFileInputRef = useRef(null)
  const sheetRefs = useRef({})

  // Active Canva left tool drawer tab
  const [toolTab, setToolTab] = useState('layout') // 'layout' | 'catalog' | 'content' | 'style' | 'image'
  const [selectedPart, setSelectedPart] = useState(null) // null | { sheetIdx, slotIdx, part: 'logo' | 'pump' }

  // Sheet layout & print configuration
  const [layoutMode, setLayoutMode] = useState('2up') // '2up' | '4up' | '6up' | '1up'
  const [orientation, setOrientation] = useState('portrait') // 'portrait' | 'landscape'
  const [sheetPaddingMm, setSheetPaddingMm] = useState(9)
  const [cloneMode, setCloneMode] = useState(true)
  const [showCutLines, setShowCutLines] = useState(true)
  const [showCardBorder, setShowCardBorder] = useState(false)
  const [previewZoom, setPreviewZoom] = useState(0.68)
  const [exporting, setExporting] = useState(false)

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

  // Saved templates
  const [savedTemplates, setSavedTemplates] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVED)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DRAFT, JSON.stringify(sheets))
    } catch {}
  }, [sheets])

  useEffect(() => {
    let cancelled = false
    fetch('/web_catalog.json')
      .then(r => (r.ok ? r.json() : []))
      .then(data => {
        if (!cancelled && Array.isArray(data)) setCatalogItems(data)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const commitSheetsChange = useCallback((updater) => {
    setSheets(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      setHistoryPast(h => [...h.slice(-24), prev])
      setHistoryFuture([])
      return next
    })
  }, [])

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0) return
    const previous = historyPast[historyPast.length - 1]
    setHistoryPast(h => h.slice(0, -1))
    setHistoryFuture(f => [sheets, ...f])
    setSheets(previous)
  }, [historyPast, sheets])

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0) return
    const next = historyFuture[0]
    setHistoryFuture(f => f.slice(1))
    setHistoryPast(h => [...h, sheets])
    setSheets(next)
  }, [historyFuture, sheets])

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y / Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSelectedPart(null)
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (document.activeElement?.tagName === 'INPUT') return
        e.preventDefault()
        handleUndo()
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        if (document.activeElement?.tagName === 'INPUT') return
        e.preventDefault()
        handleRedo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleUndo, handleRedo])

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
            return { ...slot, ...patch, id: slot.id }
          }
          return slot
        })
      }
    })

  const updateLabelAt = useCallback((sheetIndex, slotIndex, patch) => {
    commitSheetsChange(prev => applyPatchToSheets(prev, sheetIndex, slotIndex, patch))
  }, [cloneMode, commitSheetsChange])

  const updateLabelLiveAt = useCallback((sheetIndex, slotIndex, patch) => {
    setSheets(prev => applyPatchToSheets(prev, sheetIndex, slotIndex, patch))
  }, [cloneMode])

  const handleBeginDrag = useCallback(() => sheets, [sheets])

  const handleEndDrag = useCallback((snapshotBeforeDrag) => {
    if (!snapshotBeforeDrag) return
    setSheets(cur => {
      if (cur !== snapshotBeforeDrag) {
        setHistoryPast(h => [...h.slice(-24), snapshotBeforeDrag])
        setHistoryFuture([])
      }
      return cur
    })
  }, [])

  const updateActiveLabel = useCallback((patch) => {
    updateLabelAt(activeSheetIdx, effectiveSlotIdx, patch)
  }, [updateLabelAt, activeSheetIdx, effectiveSlotIdx])

  useEffect(() => {
    const onPaste = (e) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (const it of items) {
        if (it.type.startsWith('image/')) {
          const file = it.getAsFile()
          if (!file) continue
          const reader = new FileReader()
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              updateActiveLabel({ imageSrc: reader.result, cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0 })
              toast('📋 Đã dán ảnh máy bơm từ Clipboard!', 'success')
            }
          }
          reader.readAsDataURL(file)
          break
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [updateActiveLabel, toast])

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
    if (activeLabel.rows.length >= 8) return toast('Tối đa 8 dòng thông số!', 'warning')
    updateActiveLabel({ rows: [...activeLabel.rows, { key: 'Pipe', value: 'DN50 / Ø60' }] })
  }

  const handleRemoveRow = (rowIdx) => {
    if (activeLabel.rows.length <= 2) return toast('Cần ít nhất 2 dòng thông số!', 'warning')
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

  const handleUploadPumpImage = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateActiveLabel({ imageSrc: reader.result, cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0 })
        toast('🖼️ Đã tải ảnh bơm lên tem!', 'success')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleUploadLogoImage = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateActiveLabel({ headerMode: 'image', headerLogoSrc: reader.result, logoScale: 135, logoX: 0, logoY: 0 })
        toast('🏷️ Đã dùng ảnh logo riêng!', 'success')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleUploadBgImage = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateActiveLabel({ cardBgMode: 'image', cardBgImage: reader.result, cardBgOpacity: 100 })
        toast('🌄 Đã đặt ảnh nền cho tem!', 'success')
      }
    }
    reader.readAsDataURL(file)
  }

  const handleAddSheet = () => {
    const base = activeLabel
    commitSheetsChange(prev => [
      ...prev,
      {
        id: uid(),
        slots: Array.from({ length: 6 }, () => ({
          ...base,
          id: uid(),
          rows: base.rows.map(r => ({ ...r }))
        }))
      }
    ])
    setActiveSheetIdx(sheets.length)
    toast('📄 Đã thêm trang A4 mới!', 'success')
  }

  const handleRemoveSheet = (idx) => {
    if (sheets.length <= 1) return
    commitSheetsChange(prev => prev.filter((_, i) => i !== idx))
    setActiveSheetIdx(Math.max(0, idx - 1))
  }

  const handleSaveTemplate = () => {
    const modelVal = activeLabel.rows.find(r => /model/i.test(r.key))?.value || activeLabel.rows[0]?.value || 'Tem mới'
    const name = `${activeLabel.brandText} — ${modelVal}`
    const next = [{ id: uid(), name, label: { ...activeLabel, rows: activeLabel.rows.map(r => ({ ...r })) } }, ...savedTemplates].slice(0, 20)
    setSavedTemplates(next)
    try {
      localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(next))
    } catch {}
    toast(`💾 Đã lưu mẫu "${name}"!`, 'success')
  }

  const handleDeleteSavedTemplate = (id) => {
    const next = savedTemplates.filter(t => t.id !== id)
    setSavedTemplates(next)
    try {
      localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(next))
    } catch {}
  }

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase()
    if (!q) return catalogItems.slice(0, 15)
    return catalogItems
      .filter(it =>
        (it.code || '').toLowerCase().includes(q)
        || (it.name || '').toLowerCase().includes(q)
        || (it.webBrand || '').toLowerCase().includes(q)
      )
      .slice(0, 30)
  }, [catalogItems, catalogSearch])

  const captureActiveSheetCanvas = async () => {
    const node = sheetRefs.current[currentSheet.id]
    if (!node) throw new Error('Không tìm thấy khung A4!')
    const scaler = node.closest('.pl-sheet-scaler')
    const prevTransform = scaler ? scaler.style.transform : ''
    if (scaler) scaler.style.transform = 'none'
    try {
      return await html2canvas(node, {
        scale: 3,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        ignoreElements: (el) => Boolean(el.classList?.contains('pl-no-print'))
      })
    } finally {
      if (scaler) scaler.style.transform = prevTransform
    }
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
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
      if (!blob || !navigator.clipboard?.write) {
        throw new Error('Trình duyệt không hỗ trợ copy ảnh trực tiếp, hãy dùng nút Tải PNG!')
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      toast('📋 Đã copy ảnh tờ A4! Mở Zalo Ctrl+V gửi luôn!', 'success')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setExporting(false)
    }
  }

  const toggleBadge = (b) => {
    const cur = activeLabel.badges || []
    const next = cur.includes(b) ? cur.filter(x => x !== b) : [...cur, b]
    updateActiveLabel({ badges: next })
  }

  return (
    <div className="pl-page-wrap">
      <style>{`@media print { @page { size: A4 ${orientation}; margin: 0; } }`}</style>

      {/* Top Canva Studio Toolbar */}
      <div className="pl-topbar pl-no-print">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🏷️</span>
          <div>
            <h2 style={{ margin: 0, fontSize: 16.5, fontWeight: 800 }}>Studio Tem Bơm A4</h2>
            <div style={{ fontSize: 11.5, color: 'var(--text2)' }}>
              Bấm Logo / Ảnh bơm để kéo 4 góc chỉnh cỡ • Kéo giữa để di chuyển • Nháy đúp chữ để sửa • Ctrl+V dán ảnh
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button type="button" className="btn xs" disabled={historyPast.length === 0} onClick={handleUndo} title="Hoàn tác (Ctrl+Z)">
            ↩️ Hoàn tác
          </button>
          <button type="button" className="btn xs" disabled={historyFuture.length === 0} onClick={handleRedo} title="Làm lại (Ctrl+Y)">
            ↪️ Làm lại
          </button>
          <span style={{ color: 'var(--border2)' }}>|</span>
          <button type="button" className="btn sm" onClick={handleSaveTemplate}>
            💾 Lưu mẫu
          </button>
          <button type="button" className="btn sm" onClick={handleCopyPng} disabled={exporting}>
            📋 {exporting ? 'Đang xử lý...' : 'Copy Ảnh Zalo'}
          </button>
          <button type="button" className="btn sm" onClick={handleDownloadPng} disabled={exporting}>
            🖼️ Tải PNG A4
          </button>
          <button type="button" className="btn primary sm" onClick={() => window.print()}>
            🖨️ In / Xuất PDF A4
          </button>
        </div>
      </div>

      {/* Main 3-Pane Canva Studio */}
      <div className="pl-studio">
        {/* LEFT ICON RAIL */}
        <div className="pl-rail pl-no-print">
          {[
            { id: 'layout', icon: '📐', label: 'Mẫu & A4' },
            { id: 'catalog', icon: '🔎', label: 'Bảng giá' },
            { id: 'content', icon: '📝', label: 'Nội dung' },
            { id: 'style', icon: '🎨', label: 'Chữ & Màu' },
            { id: 'image', icon: '🖼️', label: 'Ảnh & Tem' }
          ].map(t => (
            <button
              key={t.id}
              type="button"
              className={`pl-rail-btn ${toolTab === t.id ? 'active' : ''}`}
              onClick={() => setToolTab(t.id)}
            >
              <span style={{ fontSize: 19 }}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* DRAWER PANEL */}
        <div className="pl-drawer pl-no-print">
          {/* TAB 1: MẪU & BỐ CỤC A4 */}
          {toolTab === 'layout' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Phong Cách Khung Tem</span>
                </div>
                <div className="pl-template-grid">
                  {TEMPLATES.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      className={`pl-template-card ${(activeLabel.templateId || 'classic') === t.id ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ templateId: t.id })}
                    >
                      <strong style={{ fontSize: 12 }}>{t.name}</strong>
                      <span style={{ fontSize: 10.5, color: 'var(--text2)' }}>{t.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Bố Cục Khổ Giấy A4</span>
                  <span className="badge badge-blue">{orientation === 'portrait' ? '210×297mm' : '297×210mm'}</span>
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
                    { id: '2up', label: '2 tem / A4 (Chuẩn)' },
                    { id: '4up', label: '4 tem / A4 (2×2)' },
                    { id: '6up', label: '6 tem / A4 (Nhỏ)' },
                    { id: '1up', label: '1 tem / A4 (Đại)' }
                  ].map(m => (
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
                  <input type="range" min={4} max={18} value={sheetPaddingMm} onChange={e => setSheetPaddingMm(Number(e.target.value))} />
                  <span>{sheetPaddingMm}mm</span>
                </div>

                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 12, color: 'var(--text2)' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input type="checkbox" checked={showCutLines} onChange={e => setShowCutLines(e.target.checked)} />
                    Đường cắt đứt nét
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                    <input type="checkbox" checked={showCardBorder} onChange={e => setShowCardBorder(e.target.checked)} />
                    Viền khung ngoài tem
                  </label>
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Chế Độ Ô &amp; Nhiều Trang A4</span>
                </div>
                <div className="pl-chip-row">
                  <button type="button" className={`pl-chip ${cloneMode ? 'active' : ''}`} onClick={() => setCloneMode(true)}>
                    👯 Nhân bản cả trang
                  </button>
                  <button type="button" className={`pl-chip ${!cloneMode ? 'active' : ''}`} onClick={() => setCloneMode(false)}>
                    ✏️ Sửa từng ô riêng
                  </button>
                </div>
                {!cloneMode && slotCountForLayout > 1 && (
                  <div className="pl-chip-row">
                    {Array.from({ length: slotCountForLayout }).map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`pl-chip ${effectiveSlotIdx === idx ? 'active' : ''}`}
                        onClick={() => setActiveSlotIdx(idx)}
                      >
                        Ô #{idx + 1}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="btn xs"
                      onClick={() => {
                        const src = currentSheet.slots[0]
                        commitSheetsChange(prev => prev.map((sh, sIdx) => sIdx === activeSheetIdx ? {
                          ...sh,
                          slots: sh.slots.map(sl => ({ ...src, id: sl.id, rows: src.rows.map(r => ({ ...r })) }))
                        } : sh))
                        toast('Đã chép Ô #1 sang toàn bộ các ô!', 'success')
                      }}
                    >
                      📋 Chép Ô #1 → tất cả
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  {sheets.map((sh, idx) => (
                    <div key={sh.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      <button
                        type="button"
                        className={`pl-chip ${activeSheetIdx === idx ? 'active' : ''}`}
                        onClick={() => setActiveSheetIdx(idx)}
                      >
                        Trang {idx + 1}
                      </button>
                      {sheets.length > 1 && (
                        <button type="button" className="btn xs ghost" onClick={() => handleRemoveSheet(idx)}>✕</button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="btn xs primary" onClick={handleAddSheet}>
                    + Thêm trang A4
                  </button>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: TÌM BẢNG GIÁ & KHO MẪU */}
          {toolTab === 'catalog' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Nạp Tự Động Từ Bảng Giá T&amp;T</span>
                  <span className="badge badge-green">{catalogItems.length} mã</span>
                </div>
                <input
                  className="input"
                  placeholder="🔍 Gõ mã bơm (VD: 3M50, CDLF, GB, SHM...)"
                  value={catalogSearch}
                  onChange={e => setCatalogSearch(e.target.value)}
                />
                <div className="pl-catalog-dropdown">
                  {filteredCatalog.map(it => (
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

              <div className="pl-section">
                <div className="pl-section-title"><span>Mẫu Có Sẵn Nhanh</span></div>
                <div className="pl-chip-row">
                  {STARTER_TEMPLATES.map(st => (
                    <button
                      key={st.name}
                      type="button"
                      className="btn xs"
                      onClick={() => {
                        updateActiveLabel({ ...st.label, rows: st.label.rows.map(r => ({ ...r })) })
                        toast(`Đã nạp mẫu ${st.name}`, 'success')
                      }}
                    >
                      ⚡ {st.name}
                    </button>
                  ))}
                </div>
              </div>

              {savedTemplates.length > 0 && (
                <div className="pl-section">
                  <div className="pl-section-title"><span>💾 Mẫu Đã Lưu Của Bạn</span></div>
                  <div className="pl-chip-row">
                    {savedTemplates.map(st => (
                      <div key={st.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                        <button
                          type="button"
                          className="btn xs"
                          onClick={() => updateActiveLabel({ ...st.label, rows: st.label.rows.map(r => ({ ...r })) })}
                        >
                          {st.name}
                        </button>
                        <button type="button" className="btn xs ghost" onClick={() => handleDeleteSavedTemplate(st.id)}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 3: NỘI DUNG HÃNG & BẢNG THÔNG SỐ */}
          {toolTab === 'content' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title"><span>Tên Hãng &amp; Phụ Đề</span></div>
                <input
                  className="input"
                  value={activeLabel.brandText}
                  onChange={e => updateActiveLabel({ brandText: e.target.value })}
                  placeholder="Tên hãng (VD: UPTI PUMP)"
                />
                <div className="pl-chip-row">
                  {BRAND_PRESETS.map(b => (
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
                  style={{ fontSize: 12.5 }}
                  value={activeLabel.brandSubtitle || ''}
                  onChange={e => updateActiveLabel({ brandSubtitle: e.target.value })}
                  placeholder="Phụ đề nhỏ dưới hãng (tùy chọn, VD: TAIWAN TECHNOLOGY)"
                />
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Bảng Thông Số</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button type="button" className="btn xs" onClick={() => handleSwitchRowLang('en')}>EN</button>
                    <button type="button" className="btn xs" onClick={() => handleSwitchRowLang('vi')}>VI</button>
                    <button type="button" className="btn xs primary" onClick={handleAddRow}>+ Dòng</button>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {activeLabel.rows.map((row, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '98px 1fr auto', gap: 4, alignItems: 'center' }}>
                      <input
                        className="input"
                        style={{ padding: '6px 7px', fontSize: 12.5 }}
                        value={row.key}
                        onChange={e => handleRowChange(idx, 'key', e.target.value)}
                        placeholder="Mục"
                      />
                      <input
                        className="input"
                        style={{ padding: '6px 7px', fontSize: 12.5, fontWeight: 600 }}
                        value={row.value}
                        onChange={e => handleRowChange(idx, 'value', e.target.value)}
                        placeholder="Giá trị"
                      />
                      <div style={{ display: 'flex', gap: 1 }}>
                        <button type="button" className="btn xs ghost" onClick={() => handleMoveRow(idx, -1)} title="Lên">↑</button>
                        <button type="button" className="btn xs ghost" onClick={() => handleMoveRow(idx, 1)} title="Xuống">↓</button>
                        <button type="button" className="btn xs ghost" onClick={() => handleRemoveRow(idx)} title="Xóa">✕</button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Quick kW -> HP converter helper */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'var(--text2)', paddingTop: 4, borderTop: '1px solid var(--border)' }}>
                  <span>⚡ Đổi nhanh kW→HP:</span>
                  {['2.2', '4', '7.5', '11', '15', '22'].map(kw => (
                    <button
                      key={kw}
                      type="button"
                      className="btn xs"
                      onClick={() => {
                        const pIdx = activeLabel.rows.findIndex(r => /power|công suất/i.test(r.key))
                        if (pIdx >= 0) handleRowChange(pIdx, 'value', formatKwHp(kw))
                      }}
                    >
                      {kw}kW
                    </button>
                  ))}
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title"><span>Chân Tem &amp; Hotline</span></div>
                <input
                  className="input"
                  style={{ fontSize: 12.5 }}
                  value={activeLabel.footerText || ''}
                  onChange={e => updateActiveLabel({ footerText: e.target.value })}
                  placeholder="Chữ chân tem (VD: TAIWAN STANDARD — để trống cho gọn)"
                />
                <input
                  className="input"
                  style={{ fontSize: 12.5 }}
                  value={activeLabel.hotlineBadge || ''}
                  onChange={e => updateActiveLabel({ hotlineBadge: e.target.value })}
                  placeholder="Góc SĐT / Hotline (VD: 0984.273.806 — để trống nếu không cần)"
                />
              </div>
            </>
          )}

          {/* TAB 4: CHỮ, MÀU SẮC & KIỂU BẢNG */}
          {toolTab === 'style' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title"><span>Màu Chủ Đạo &amp; Font Chữ</span></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                  {BRAND_COLORS.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() => updateActiveLabel({ headerColor: c.color })}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: c.color,
                        border: activeLabel.headerColor === c.color ? '3px solid var(--text)' : '1px solid var(--border2)',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    value={activeLabel.headerColor}
                    onChange={e => updateActiveLabel({ headerColor: e.target.value })}
                    style={{ width: 32, height: 28, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer' }}
                    title="Màu tự chọn"
                  />
                </div>

                <div className="pl-chip-row">
                  {FONT_OPTIONS.map(f => (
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
                <div className="pl-section-title"><span>Kích Thước Chữ &amp; Khung Bảng</span></div>
                <div className="pl-slider-row">
                  <span>Cỡ chữ Hãng:</span>
                  <input type="range" min={70} max={135} value={activeLabel.headerSizeScale || 100} onChange={e => updateActiveLabel({ headerSizeScale: Number(e.target.value) })} />
                  <span>{activeLabel.headerSizeScale || 100}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>Cỡ chữ Bảng:</span>
                  <input type="range" min={75} max={130} value={activeLabel.tableSizeScale || 100} onChange={e => updateActiveLabel({ tableSizeScale: Number(e.target.value) })} />
                  <span>{activeLabel.tableSizeScale || 100}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>Bo góc bảng:</span>
                  <input type="range" min={0} max={18} value={activeLabel.tableRadius ?? 10} onChange={e => updateActiveLabel({ tableRadius: Number(e.target.value) })} />
                  <span>{activeLabel.tableRadius ?? 10}px</span>
                </div>
                <div className="pl-slider-row">
                  <span>Độ dày viền:</span>
                  <input type="range" min={1} max={3} step={0.25} value={activeLabel.tableBorderWidth ?? 1.5} onChange={e => updateActiveLabel({ tableBorderWidth: Number(e.target.value) })} />
                  <span>{activeLabel.tableBorderWidth ?? 1.5}px</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12, color: 'var(--text2)', paddingTop: 4 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={Boolean(activeLabel.tintKeyCol)} onChange={e => updateActiveLabel({ tintKeyCol: e.target.checked })} />
                    Tô nền xám nhẹ cột bên trái bảng
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={Boolean(activeLabel.zebraRows)} onChange={e => updateActiveLabel({ zebraRows: e.target.checked })} />
                    Tô xen kẽ từng dòng (Zebra)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input type="checkbox" checked={Boolean(activeLabel.swapSides)} onChange={e => updateActiveLabel({ swapSides: e.target.checked })} />
                    Đảo vị trí: Ảnh bên trái ↔ Bảng bên phải
                  </label>
                </div>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>🎨 Background Nền Tem</span>
                  {activeLabel.cardBgMode !== 'white' && (
                    <button type="button" className="btn xs ghost" onClick={() => updateActiveLabel({ cardBgMode: 'white' })}>Trắng mặc định</button>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                  {CARD_BG_PRESETS.map(bg => (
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
                      <span style={{ background: bg.isDark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.78)', padding: '1px 4px', borderRadius: 4 }}>
                        {bg.label}
                      </span>
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>Màu đơn tùy ý:</span>
                  <input
                    type="color"
                    value={activeLabel.cardBgColor || '#f1f5f9'}
                    onChange={e => updateActiveLabel({ cardBgMode: 'solid', cardBgColor: e.target.value })}
                    style={{ width: 32, height: 26, border: '1px solid var(--border2)', borderRadius: 6, padding: 0, cursor: 'pointer' }}
                  />
                  <button
                    type="button"
                    className={`pl-chip ${activeLabel.cardBgMode === 'solid' ? 'active' : ''}`}
                    onClick={() => updateActiveLabel({ cardBgMode: 'solid' })}
                  >
                    Áp màu đơn
                  </button>
                </div>

                <input ref={bgFileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleUploadBgImage(e.target.files?.[0])} />
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="btn xs" onClick={() => bgFileInputRef.current?.click()}>
                    🌄 Tải ảnh nền riêng...
                  </button>
                  {activeLabel.cardBgImage && (
                    <button
                      type="button"
                      className={`pl-chip ${activeLabel.cardBgMode === 'image' ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ cardBgMode: 'image' })}
                    >
                      Dùng ảnh nền đã tải
                    </button>
                  )}
                </div>

                {activeLabel.cardBgMode === 'image' && activeLabel.cardBgImage && (
                  <div className="pl-slider-row">
                    <span>Độ đậm nền:</span>
                    <input type="range" min={10} max={100} value={activeLabel.cardBgOpacity ?? 100} onChange={e => updateActiveLabel({ cardBgOpacity: Number(e.target.value) })} />
                    <span>{activeLabel.cardBgOpacity ?? 100}%</span>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 5: ẢNH BƠM, CẮT VIỀN, TẨY NỀN & STICKER */}
          {toolTab === 'image' && (
            <>
              <div className="pl-section">
                <div className="pl-section-title">
                  <span>Chọn Ảnh Bơm / Tải Lên</span>
                  <span style={{ fontSize: 10.5, fontWeight: 600 }}>Hoặc Ctrl+V</span>
                </div>

                {activeLabel.catalogGallery?.length > 0 && (
                  <>
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)' }}>Ảnh của mã đang chọn:</div>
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

                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)' }}>Kho ảnh bơm nền trắng:</div>
                <div className="pl-thumb-grid">
                  {PUMP_IMAGE_PRESETS.map(p => (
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

                <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleUploadPumpImage(e.target.files?.[0])} />
                <button type="button" className="btn sm primary" onClick={() => fileInputRef.current?.click()}>
                  📤 Tải Ảnh Máy Bơm Từ Máy (hoặc Ctrl+V)
                </button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>✂️ Cắt Viền &amp; Tách Nền Trắng (Canva)</span>
                  <button
                    type="button"
                    className="btn xs ghost"
                    onClick={() => updateActiveLabel({ cropTop: 0, cropBottom: 0, cropLeft: 0, cropRight: 0, imageX: 0, imageY: 0, imageRotate: 0, imageScale: 108, imgBrightness: 103, imgContrast: 106 })}
                  >
                    ↺ Reset ảnh
                  </button>
                </div>

                <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--text)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={Boolean(activeLabel.removeWhiteBg)} onChange={e => updateActiveLabel({ removeWhiteBg: e.target.checked })} />
                  🪄 Tự tách nền trắng thành trong suốt (PNG)
                </label>

                <div className="pl-slider-row">
                  <span>✂️ Cắt mép trên:</span>
                  <input type="range" min={0} max={42} value={activeLabel.cropTop || 0} onChange={e => updateActiveLabel({ cropTop: Number(e.target.value) })} />
                  <span>{activeLabel.cropTop || 0}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>✂️ Cắt mép dưới:</span>
                  <input type="range" min={0} max={42} value={activeLabel.cropBottom || 0} onChange={e => updateActiveLabel({ cropBottom: Number(e.target.value) })} />
                  <span>{activeLabel.cropBottom || 0}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>✂️ Cắt trái / phải:</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input type="range" min={0} max={35} value={activeLabel.cropLeft || 0} onChange={e => updateActiveLabel({ cropLeft: Number(e.target.value) })} style={{ width: '50%' }} />
                    <input type="range" min={0} max={35} value={activeLabel.cropRight || 0} onChange={e => updateActiveLabel({ cropRight: Number(e.target.value) })} style={{ width: '50%' }} />
                  </div>
                  <span>{activeLabel.cropLeft || 0}/{activeLabel.cropRight || 0}</span>
                </div>

                <div className="pl-slider-row">
                  <span>🔍 Phóng to ảnh:</span>
                  <input type="range" min={35} max={240} value={activeLabel.imageScale ?? 108} onChange={e => updateActiveLabel({ imageScale: Number(e.target.value) })} />
                  <span>{activeLabel.imageScale ?? 108}%</span>
                </div>
                <div className="pl-slider-row">
                  <span>🔄 Xoay góc:</span>
                  <input type="range" min={-180} max={180} value={activeLabel.imageRotate || 0} onChange={e => updateActiveLabel({ imageRotate: Number(e.target.value) })} />
                  <span>{activeLabel.imageRotate || 0}°</span>
                </div>
                <div className="pl-slider-row">
                  <span>☀️ Sáng / Nét:</span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <input type="range" min={80} max={135} value={activeLabel.imgBrightness || 103} onChange={e => updateActiveLabel({ imgBrightness: Number(e.target.value) })} style={{ width: '50%' }} />
                    <input type="range" min={80} max={140} value={activeLabel.imgContrast || 106} onChange={e => updateActiveLabel({ imgContrast: Number(e.target.value) })} style={{ width: '50%' }} />
                  </div>
                  <span>{activeLabel.imgBrightness || 103}/{activeLabel.imgContrast || 106}</span>
                </div>
                <button type="button" className="btn xs" onClick={() => updateActiveLabel({ imageFlip: !activeLabel.imageFlip })}>
                  ⇄ Lật hướng trái ↔ phải
                </button>
              </div>

              <div className="pl-section">
                <div className="pl-section-title">
                  <span>✨ Logo Ảnh &amp; Sticker Chứng Nhận</span>
                </div>
                <div className="pl-chip-row">
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'pill' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'pill' })}>
                    Khung Oval Chữ
                  </button>
                  <button type="button" className={`pl-chip ${activeLabel.headerMode === 'image' ? 'active' : ''}`} onClick={() => updateActiveLabel({ headerMode: 'image' })}>
                    Dùng Logo Ảnh
                  </button>
                </div>

                {activeLabel.headerMode === 'image' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    <div className="pl-chip-row">
                      {LOGO_IMAGE_PRESETS.map(lg => (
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
                      <span>📏 Cỡ Logo:</span>
                      <input type="range" min={40} max={380} value={activeLabel.logoScale ?? 135} onChange={e => updateActiveLabel({ logoScale: Number(e.target.value) })} />
                      <span>{activeLabel.logoScale ?? 135}%</span>
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 11.5, color: 'var(--text2)' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                        <input type="checkbox" checked={activeLabel.logoRemoveWhiteBg ?? true} onChange={e => updateActiveLabel({ logoRemoveWhiteBg: e.target.checked })} />
                        🪄 Tách nền trắng logo
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                        <input type="checkbox" checked={activeLabel.logoTrimBg ?? true} onChange={e => updateActiveLabel({ logoTrimBg: e.target.checked })} />
                        ✂️ Cắt sát viền thừa
                      </label>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <input ref={logoFileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={e => handleUploadLogoImage(e.target.files?.[0])} />
                      <button type="button" className="btn xs" onClick={() => logoFileInputRef.current?.click()}>📤 Tải ảnh logo riêng</button>
                      <button type="button" className="btn xs ghost" onClick={() => updateActiveLabel({ logoX: 0, logoY: 0, logoScale: 135 })}>↺ Reset vị trí logo</button>
                    </div>
                  </div>
                )}

                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginTop: 2 }}>Tem chứng nhận cuối khung:</div>
                <div className="pl-chip-row">
                  {CERT_BADGES.map(b => (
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

                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginTop: 2 }}>Nhãn góc nổi bật:</div>
                <div className="pl-chip-row">
                  {RIBBON_PRESETS.map(rb => (
                    <button
                      key={rb || 'none'}
                      type="button"
                      className={`pl-chip ${(activeLabel.cornerRibbon || '') === rb ? 'active' : ''}`}
                      onClick={() => updateActiveLabel({ cornerRibbon: rb })}
                    >
                      {rb || 'Không dùng'}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* RIGHT: LIVE CANVA A4 STAGE */}
        <div className="pl-stage" onClick={() => setSelectedPart(null)}>
          <div className="pl-stage-bar pl-no-print" onClick={e => e.stopPropagation()}>
            <span>
              📄 Trang <strong>{activeSheetIdx + 1}/{sheets.length}</strong>
              {!cloneMode && ` • Ô #${effectiveSlotIdx + 1}`}
            </span>
            <span style={{ color: 'var(--border2)' }}>|</span>
            <button type="button" className="btn xs ghost" onClick={() => setPreviewZoom(z => Math.max(0.4, Number((z - 0.08).toFixed(2))))}>➖</button>
            <span>{Math.round(previewZoom * 100)}%</span>
            <input
              type="range"
              min={0.4}
              max={1.15}
              step={0.02}
              value={previewZoom}
              onChange={e => setPreviewZoom(Number(e.target.value))}
              style={{ width: 95 }}
            />
            <button type="button" className="btn xs ghost" onClick={() => setPreviewZoom(z => Math.min(1.15, Number((z + 0.08).toFixed(2))))}>➕</button>
            <button type="button" className="btn xs" onClick={() => setPreviewZoom(orientation === 'landscape' ? 0.56 : 0.68)}>Vừa khung</button>
            <button type="button" className="btn xs" onClick={handleAddSheet}>+ Trang A4</button>
          </div>

          <div
            className="pl-sheet-scaler"
            style={{ transform: `scale(${previewZoom})` }}
          >
            {sheets.map((sheet, sIdx) => (
              <div
                key={sheet.id}
                ref={el => { sheetRefs.current[sheet.id] = el }}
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
                      onSelectSlot={() => {
                        setActiveSheetIdx(sIdx)
                        if (!cloneMode) setActiveSlotIdx(slotIdx)
                        setSelectedPart(null)
                      }}
                      onSelectElement={(part) => {
                        setActiveSheetIdx(sIdx)
                        if (!cloneMode) setActiveSlotIdx(slotIdx)
                        setSelectedPart({ sheetIdx: sIdx, slotIdx, part })
                      }}
                      onBeginDrag={handleBeginDrag}
                      onLiveUpdateLabel={(patch) => updateLabelLiveAt(sIdx, targetSlot, patch)}
                      onEndDrag={handleEndDrag}
                      onUpdateLabel={(patch) => updateLabelAt(sIdx, targetSlot, patch)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
