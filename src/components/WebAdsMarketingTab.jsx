import { useState, useEffect, useMemo } from 'react'
import { getWebAdsConfig, saveWebAdsConfig } from '../firebase/firebase'
import { useToast } from './Toast'
import {
  TrendingUp,
  Target,
  Search,
  Plus,
  Copy,
  ExternalLink,
  Trash2,
  CheckCircle,
  SlidersHorizontal,
  Tag,
  Save,
  Eye,
  Phone,
  MessageSquare,
} from './LucideIcons'

const fmtNum = (n) => Number(n || 0).toLocaleString('vi-VN')
const fmtMoney = (n) => Number(n || 0).toLocaleString('vi-VN') + ' đ'

const DEFAULT_CONFIG = {
  conversionId: 'AW-18042418669',
  customerId: '238-079-0535',
  callLabel: 'xVQMCIeg4ZccEO3rpZtD',
  zaloLabel: 'qcZbCK3d5fMcEO3rpZtD',
  orderLabel: '',
  baseUrl: 'https://maybomtandt.com.vn/',
  campaigns: [
    {
      id: 'camp_default_1',
      name: '[T&T] - Search - Bom Chim Nuoc Thai & Hoa Tien',
      status: 'active',
      dailyBudget: 300000,
      biddingStrategy: 'Maximize Conversions',
      adGroup: 'Bơm Chìm & Hỏa Tiễn',
      utmCampaign: 'bom-chim-hoa-tien',
      targetUrl: 'https://maybomtandt.com.vn/',
      headline1: 'Máy Bơm Chìm & Hỏa Tiễn T&T',
      headline2: 'Giá Kho Đầy Đủ CO/CQ - Giao Toàn Quốc',
      description: 'Tổng kho phân phối bơm hỏa tiễn, bơm chìm nước thải công nghiệp. Bảo hành 12 tháng. Hotline 0984 273 806.',
      createdAt: Date.now(),
    },
    {
      id: 'camp_default_2',
      name: '[T&T] - Search - Bom Truc Dung & Truc Ngang',
      status: 'active',
      dailyBudget: 250000,
      biddingStrategy: 'Maximize Conversions',
      adGroup: 'Bơm Trục Đứng & Trục Ngang',
      utmCampaign: 'bom-truc-dung-ngang',
      targetUrl: 'https://maybomtandt.com.vn/',
      headline1: 'Bơm Ly Tâm Trục Đứng & Ngang T&T',
      headline2: 'Chính Hãng Selanni, UPTI, Pentax',
      description: 'Bơm ly tâm trục đứng đa tầng cánh, trục ngang công nghiệp. Đầy đủ CO/CQ, giao hàng toàn quốc.',
      createdAt: Date.now(),
    },
  ],
  keywords: [
    { id: 'kw_1', keyword: 'máy bơm hỏa tiễn', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6500, status: 'active' },
    { id: 'kw_2', keyword: 'bơm hỏa tiễn giếng khoan', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6500, status: 'active' },
    { id: 'kw_3', keyword: 'giá máy bơm hỏa tiễn', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 7000, status: 'active' },
    { id: 'kw_4', keyword: 'bơm chìm giếng khoan 4 inch', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6000, status: 'active' },
    { id: 'kw_5', keyword: 'bơm chìm nước thải công nghiệp', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 7000, status: 'active' },
    { id: 'kw_6', keyword: 'bơm chìm nước thải 3 pha', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 7000, status: 'active' },
    { id: 'kw_7', keyword: 'bơm chìm hút bùn', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6500, status: 'active' },
    { id: 'kw_8', keyword: 'bơm chìm inox 304', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6500, status: 'active' },
    { id: 'kw_9', keyword: 'máy bơm chìm mastra', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6000, status: 'active' },
    { id: 'kw_10', keyword: 'máy bơm chìm wq', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6000, status: 'active' },
    { id: 'kw_11', keyword: 'bơm ly tâm trục đứng cdlf', matchType: 'Exact', campaignId: 'camp_default_2', maxCpc: 8000, status: 'active' },
    { id: 'kw_12', keyword: 'máy bơm trục đứng đa tầng cánh', matchType: 'Phrase', campaignId: 'camp_default_2', maxCpc: 7500, status: 'active' },
    { id: 'kw_13', keyword: 'bơm bù áp trục đứng', matchType: 'Phrase', campaignId: 'camp_default_2', maxCpc: 7500, status: 'active' },
    { id: 'kw_14', keyword: 'bơm ly tâm trục ngang công nghiệp', matchType: 'Phrase', campaignId: 'camp_default_2', maxCpc: 7000, status: 'active' },
    { id: 'kw_15', keyword: 'máy bơm selanni', matchType: 'Phrase', campaignId: 'camp_default_2', maxCpc: 6500, status: 'active' },
    { id: 'kw_16', keyword: 'máy bơm upti pump', matchType: 'Phrase', campaignId: 'camp_default_2', maxCpc: 6000, status: 'active' },
    { id: 'kw_17', keyword: 'bơm tăng áp biến tần', matchType: 'Phrase', campaignId: 'camp_default_2', maxCpc: 6500, status: 'active' },
    { id: 'kw_18', keyword: 'máy thổi khí con sò', matchType: 'Phrase', campaignId: 'camp_default_1', maxCpc: 6000, status: 'active' },
    { id: 'kw_19', keyword: 'sửa máy bơm cũ', matchType: 'Negative', campaignId: 'camp_default_1', maxCpc: 0, status: 'active' },
    { id: 'kw_20', keyword: 'thanh lý máy bơm cũ', matchType: 'Negative', campaignId: 'camp_default_1', maxCpc: 0, status: 'active' },
    { id: 'kw_21', keyword: 'tuyển dụng thợ sửa bơm', matchType: 'Negative', campaignId: 'camp_default_1', maxCpc: 0, status: 'active' },
    { id: 'kw_22', keyword: 'cách quấn motor máy bơm', matchType: 'Negative', campaignId: 'camp_default_1', maxCpc: 0, status: 'active' },
  ],
}

export default function WebAdsMarketingTab({
  analyticsDaily = [],
  analyticsLogs = [],
  allProducts = [],
  analyticsDays = 14,
  onChangeAnalyticsDays,
  onRefreshAnalytics,
}) {
  const toast = useToast()
  const [subTab, setSubTab] = useState('overview') // 'overview' | 'campaigns' | 'keywords' | 'settings'
  const [config, setConfig] = useState(DEFAULT_CONFIG)
  const [loadingCfg, setLoadingCfg] = useState(true)
  const [savingCfg, setSavingCfg] = useState(false)

  // New campaign form
  const [showNewCamp, setShowNewCamp] = useState(false)
  const [campForm, setCampForm] = useState({
    name: '',
    dailyBudget: 300000,
    biddingStrategy: 'Maximize Conversions',
    adGroup: '',
    utmCampaign: '',
    targetUrl: 'https://maybomtandt.com.vn/',
    headline1: '',
    headline2: '',
    description: '',
  })

  // New keyword form
  const [kwInput, setKwInput] = useState('')
  const [kwMatchType, setKwMatchType] = useState('Phrase')
  const [kwCampId, setKwCampId] = useState('')
  const [kwMaxCpc, setKwMaxCpc] = useState(6000)
  const [kwFilter, setKwFilter] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      setLoadingCfg(true)
      const saved = await getWebAdsConfig()
      if (active && saved) {
        setConfig({
          ...DEFAULT_CONFIG,
          ...saved,
          campaigns: Array.isArray(saved.campaigns) && saved.campaigns.length > 0 ? saved.campaigns : DEFAULT_CONFIG.campaigns,
          keywords: Array.isArray(saved.keywords) ? saved.keywords : DEFAULT_CONFIG.keywords,
        })
      }
      if (active) setLoadingCfg(false)
    })()
    return () => { active = false }
  }, [])

  const persistConfig = async (nextConfig, silent = false) => {
    setConfig(nextConfig)
    setSavingCfg(true)
    try {
      await saveWebAdsConfig(nextConfig)
      if (!silent) toast('Đã lưu cấu hình Google Ads & Từ khóa', 'success')
    } catch (e) {
      toast('Lỗi lưu cấu hình: ' + e.message, 'error')
    } finally {
      setSavingCfg(false)
    }
  }

  // Aggregate real Google Ads & Search/Title stats from analyticsDaily + analyticsLogs
  const stats = useMemo(() => {
    let totalViews = 0
    let adsViews = 0
    let adsConversions = 0
    let zaloClicks = 0
    let callClicks = 0
    let orderCount = 0
    let searchCount = 0
    let productViews = 0

    const kwMap = new Map()
    const prodMap = new Map()

    analyticsDaily.forEach((day) => {
      totalViews += day.totalViews || 0
      let dayAdsViews = day.adsViews || 0
      if (!dayAdsViews && day.topSources && typeof day.topSources === 'object') {
        Object.values(day.topSources).forEach((s) => {
          if (s?.name && s.name.toLowerCase().includes('google ads')) {
            dayAdsViews += s.count || 0
          }
        })
      }
      adsViews += dayAdsViews
      adsConversions += day.adsConversions || 0
      zaloClicks += day.zaloClicks || 0
      callClicks += day.callClicks || 0
      orderCount += day.orderCount || 0
      searchCount += day.searchCount || 0
      productViews += day.productViews || 0

      if (day.topKeywords && typeof day.topKeywords === 'object') {
        Object.values(day.topKeywords).forEach((item) => {
          if (!item?.keyword) return
          const k = item.keyword.trim().toLowerCase()
          const cur = kwMap.get(k) || { keyword: item.keyword, count: 0, adsCount: 0 }
          cur.count += item.count || 0
          cur.adsCount += item.adsCount || 0
          kwMap.set(k, cur)
        })
      }

      if (day.topProducts && typeof day.topProducts === 'object') {
        Object.values(day.topProducts).forEach((item) => {
          if (!item?.name) return
          const k = (item.code || item.name).trim().toLowerCase()
          const cur = prodMap.get(k) || { name: item.name, code: item.code || '', brand: item.brand || '', count: 0 }
          cur.count += item.count || 0
          prodMap.set(k, cur)
        })
      }
    })

    // Also inspect live logs for UTM campaign performance, product views, & recent searches
    const campPerfMap = new Map()
    analyticsLogs.forEach((log) => {
      const isAds = log.source === 'Google Ads' || log.gclid || (log.utmSource || '').toLowerCase().includes('google')
      if (isAds) {
        const campKey = log.utmCampaign || '(Chưa gắn utm_campaign)'
        const cur = campPerfMap.get(campKey) || { name: campKey, visits: 0, conversions: 0, lastSeen: 0 }
        cur.visits += 1
        if (log.type === 'zalo_click' || log.type === 'call_click' || log.type === 'order_created') {
          cur.conversions += 1
        }
        cur.lastSeen = Math.max(cur.lastSeen, log.createdAt || 0)
        campPerfMap.set(campKey, cur)
      }
      if (log.type === 'product_view' && (log.name || log.title)) {
        const pName = log.name || log.title
        const k = (log.code || pName).trim().toLowerCase()
        if (!prodMap.has(k)) {
          prodMap.set(k, { name: pName, code: log.code || '', brand: log.brand || '', count: 1 })
        }
      }
      if ((log.type === 'search' || log.utmTerm) && (log.keyword || log.utmTerm)) {
        const kw = (log.keyword || log.utmTerm).trim()
        const k = kw.toLowerCase()
        if (!kwMap.has(k)) {
          kwMap.set(k, { keyword: kw, count: 1, adsCount: isAds ? 1 : 0 })
        }
      }
    })

    const topKeywords = Array.from(kwMap.values()).sort((a, b) => b.count - a.count).slice(0, 25)
    const topTitles = Array.from(prodMap.values()).sort((a, b) => b.count - a.count).slice(0, 25)
    const campaignStats = Array.from(campPerfMap.values()).sort((a, b) => b.visits - a.visits)
    const totalConversions = zaloClicks + callClicks + orderCount
    const adsCr = adsViews > 0 ? ((adsConversions / adsViews) * 100).toFixed(1) : '0.0'

    return {
      totalViews,
      adsViews,
      adsConversions,
      adsCr,
      totalConversions,
      zaloClicks,
      callClicks,
      orderCount,
      searchCount,
      productViews,
      topKeywords,
      topTitles,
      campaignStats,
    }
  }, [analyticsDaily, analyticsLogs])

  const buildTrackingUrl = (camp) => {
    const base = (camp.targetUrl || config.baseUrl || 'https://maybomtandt.com.vn/').trim()
    const sep = base.includes('?') ? '&' : '?'
    const utmCamp = encodeURIComponent((camp.utmCampaign || camp.name || 'tandt-ads').trim().toLowerCase().replace(/\s+/g, '-'))
    return `${base}${sep}utm_source=google&utm_medium=cpc&utm_campaign=${utmCamp}&utm_term={keyword}`
  }

  const copyText = async (text, label = 'Đã sao chép') => {
    try {
      await navigator.clipboard.writeText(text)
      toast(label, 'success')
    } catch {
      toast('Không thể sao chép tự động, hãy copy thủ công', 'warning')
    }
  }

  const handleAddCampaign = (e) => {
    e.preventDefault()
    if (!campForm.name.trim()) {
      toast('Nhập tên chiến dịch', 'warning')
      return
    }
    const newCamp = {
      id: 'camp_' + Date.now(),
      name: campForm.name.trim(),
      status: 'active',
      dailyBudget: Number(campForm.dailyBudget) || 300000,
      biddingStrategy: campForm.biddingStrategy || 'Maximize Conversions',
      adGroup: campForm.adGroup.trim() || campForm.name.trim(),
      utmCampaign: (campForm.utmCampaign || campForm.name).trim().toLowerCase().replace(/\s+/g, '-'),
      targetUrl: campForm.targetUrl.trim() || config.baseUrl || 'https://maybomtandt.com.vn/',
      headline1: campForm.headline1.trim() || 'Máy Bơm Chính Hãng T&T',
      headline2: campForm.headline2.trim() || 'Giá Kho Toàn Quốc - CO/CQ Đầy Đủ',
      description: campForm.description.trim() || 'Tổng kho máy bơm nước công nghiệp & dân dụng. Bảo hành 12 tháng. Hotline 0984 273 806.',
      createdAt: Date.now(),
    }
    const next = { ...config, campaigns: [newCamp, ...config.campaigns] }
    persistConfig(next)
    setShowNewCamp(false)
    setCampForm({
      name: '',
      dailyBudget: 300000,
      biddingStrategy: 'Maximize Conversions',
      adGroup: '',
      utmCampaign: '',
      targetUrl: config.baseUrl || 'https://maybomtandt.com.vn/',
      headline1: '',
      headline2: '',
      description: '',
    })
  }

  const handleToggleCampStatus = (campId) => {
    const next = {
      ...config,
      campaigns: config.campaigns.map((c) =>
        c.id === campId ? { ...c, status: c.status === 'active' ? 'paused' : 'active' } : c
      ),
    }
    persistConfig(next)
  }

  const handleDeleteCamp = (campId) => {
    const next = {
      ...config,
      campaigns: config.campaigns.filter((c) => c.id !== campId),
    }
    persistConfig(next)
  }

  const handleAddKeyword = (kwText, match = kwMatchType) => {
    const clean = (kwText || '').trim()
    if (!clean) {
      toast('Nhập từ khóa cần thêm', 'warning')
      return
    }
    const exists = config.keywords.some((k) => k.keyword.toLowerCase() === clean.toLowerCase() && k.matchType === match)
    if (exists) {
      toast('Từ khóa này đã có trong danh sách', 'info')
      return
    }
    const newKw = {
      id: 'kw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      keyword: clean,
      matchType: match,
      campaignId: kwCampId || config.campaigns[0]?.id || '',
      maxCpc: match === 'Negative' ? 0 : Number(kwMaxCpc) || 6000,
      status: 'active',
    }
    const next = { ...config, keywords: [newKw, ...config.keywords] }
    persistConfig(next)
    setKwInput('')
  }

  const handleDeleteKeyword = (id) => {
    const next = { ...config, keywords: config.keywords.filter((k) => k.id !== id) }
    persistConfig(next)
  }

  const handleAutoGenerateKeywords = () => {
    const existingSet = new Set(config.keywords.map((k) => k.keyword.toLowerCase()))
    const targetCamp = kwCampId || config.campaigns[0]?.id || 'camp_default_1'
    const candidates = []

    DEFAULT_CONFIG.keywords.forEach((dk) => {
      if (!existingSet.has(dk.keyword.toLowerCase())) {
        candidates.push({ ...dk, id: 'kw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6) })
        existingSet.add(dk.keyword.toLowerCase())
      }
    })

    const webProds = allProducts.filter((p) => p && p.showOnWeb)
    const groups = [...new Set(webProds.map((p) => (p.group || '').trim()).filter(Boolean))]
    groups.slice(0, 15).forEach((g) => {
      const kw = g.toLowerCase()
      if (!existingSet.has(kw) && kw.length >= 4) {
        candidates.push({
          id: 'kw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          keyword: kw,
          matchType: 'Phrase',
          campaignId: targetCamp,
          maxCpc: 6500,
          status: 'active',
        })
        existingSet.add(kw)
      }
    })

    webProds.filter((p) => p.code).slice(0, 20).forEach((p) => {
      const kw = `bơm ${String(p.code).trim().toLowerCase()}`
      if (!existingSet.has(kw)) {
        candidates.push({
          id: 'kw_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          keyword: kw,
          matchType: 'Exact',
          campaignId: targetCamp,
          maxCpc: 6000,
          status: 'active',
        })
        existingSet.add(kw)
      }
    })

    if (candidates.length === 0) {
      toast('Tất cả từ khóa gợi ý đã có trong danh sách!', 'info')
      return
    }
    const next = { ...config, keywords: [...candidates, ...config.keywords] }
    persistConfig(next)
    toast(`Đã tạo thêm ${candidates.length} từ khóa chuẩn từ kho & ngành bơm!`, 'success')
  }

  const handleExportGoogleAdsCsv = () => {
    const rows = [
      ['Campaign', 'Campaign Daily Budget', 'Bid Strategy Type', 'Ad Group', 'Keyword', 'Criterion Type', 'Max CPC', 'Final URL', 'Headline 1', 'Headline 2', 'Description'],
    ]
    const campMap = new Map(config.campaigns.map((c) => [c.id, c]))
    config.keywords.forEach((kw) => {
      const c = campMap.get(kw.campaignId) || config.campaigns[0]
      if (!c) return
      rows.push([
        c.name,
        c.dailyBudget,
        c.biddingStrategy,
        c.adGroup || c.name,
        kw.keyword,
        kw.matchType === 'Negative' ? 'Negative Broad' : kw.matchType,
        kw.maxCpc || 0,
        buildTrackingUrl(c),
        c.headline1 || '',
        c.headline2 || '',
        c.description || '',
      ])
    })
    const csvContent = '\uFEFF' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `google-ads-tandt-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast('Đã xuất file CSV chuẩn Google Ads Editor!', 'success')
  }

  const filteredKeywords = useMemo(() => {
    const q = kwFilter.trim().toLowerCase()
    if (!q) return config.keywords
    return config.keywords.filter((k) => k.keyword.toLowerCase().includes(q) || k.matchType.toLowerCase().includes(q))
  }, [config.keywords, kwFilter])

  const SUB_TABS = [
    { id: 'overview', label: 'Hiệu quả Google Ads', Icon: TrendingUp },
    { id: 'campaigns', label: `Chiến dịch & Link UTM (${config.campaigns.length})`, Icon: Target },
    { id: 'keywords', label: `Từ khóa & Top Tiêu đề (${config.keywords.length})`, Icon: Search },
    { id: 'settings', label: 'Kết nối Tag & ID', Icon: SlidersHorizontal },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div
        className="card"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          padding: '16px 20px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--text)' }}>
              Google Ads &amp; Quản Lý Từ Khóa Web
            </h2>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 6,
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                border: '1px solid rgba(16, 185, 129, 0.3)',
              }}
            >
              Tag: {config.conversionId || 'AW-18042418669'}
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text2)' }}>
            Theo dõi chuyển đổi thực tế từ Google Ads (Hotline, Zalo, Đơn hàng), thống kê từ khóa &amp; tiêu đề được tìm nhiều nhất, tạo chiến dịch &amp; xuất file Google Ads Editor.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <select
            className="select"
            value={analyticsDays}
            onChange={(e) => onChangeAnalyticsDays?.(Number(e.target.value))}
            style={{ fontSize: 12, padding: '6px 10px' }}
          >
            <option value={7}>7 ngày qua</option>
            <option value={14}>14 ngày qua</option>
            <option value={30}>30 ngày qua</option>
          </select>
          <button type="button" className="btn sm" onClick={onRefreshAnalytics}>
            Làm mới số liệu
          </button>
          <button type="button" className="btn sm primary" onClick={handleExportGoogleAdsCsv}>
            Xuất CSV Google Ads Editor
          </button>
          <a
            href="https://ads.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, textDecoration: 'none' }}
          >
            <ExternalLink size={14} />
            <span>Mở Google Ads</span>
          </a>
        </div>
      </div>

      {/* Sub-navigation */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {SUB_TABS.map((t) => {
          const TabIcon = t.Icon
          const active = subTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 8,
                border: '1px solid ' + (active ? 'var(--accent)' : 'var(--border)'),
                background: active ? 'var(--accent)' : 'var(--surface)',
                color: active ? '#fff' : 'var(--text)',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <TabIcon size={15} />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: OVERVIEW / GOOGLE ADS PERFORMANCE */}
      {subTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>
                Truy cập từ Google Ads ({analyticsDays}d)
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--accent)', marginTop: 6 }}>
                {fmtNum(stats.adsViews)}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text2)', marginTop: 4 }}>
                Tổng lượt xem toàn web: {fmtNum(stats.totalViews)}
              </div>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>
                Chuyển đổi từ Quảng cáo
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#059669', marginTop: 6 }}>
                {fmtNum(stats.adsConversions)}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text2)', marginTop: 4 }}>
                Tỷ lệ chuyển đổi (CR): <strong>{stats.adsCr}%</strong>
              </div>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>
                Tổng Chuyển Đổi Toàn Web
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--text)', marginTop: 6 }}>
                {fmtNum(stats.totalConversions)}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text2)', marginTop: 4 }}>
                Zalo: {fmtNum(stats.zaloClicks)} • Gọi: {fmtNum(stats.callClicks)} • Đơn: {fmtNum(stats.orderCount)}
              </div>
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase' }}>
                Tìm Kiếm &amp; Xem Sản Phẩm
              </div>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#d97706', marginTop: 6 }}>
                {fmtNum(stats.searchCount + stats.productViews)}
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--text2)', marginTop: 4 }}>
                Tìm từ khóa: {fmtNum(stats.searchCount)} • Xem SP: {fmtNum(stats.productViews)}
              </div>
            </div>
          </div>

          {/* Campaign Performance from UTM */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ fontSize: 14 }}>Hiệu quả theo từng chiến dịch (UTM / GCLID)</strong>
              <span style={{ fontSize: 11.5, color: 'var(--text3)' }}>
                Dựa trên {analyticsLogs.length} phiên truy cập gần nhất
              </span>
            </div>

            {stats.campaignStats.length === 0 ? (
              <div style={{ padding: 20, textAlign: 'center', fontSize: 12.5, color: 'var(--text3)', background: 'var(--bg)', borderRadius: 8 }}>
                Chưa ghi nhận phiên truy cập có tham số Google Ads (<code>gclid</code> hoặc <code>utm_source=google</code>). Hãy dùng link tracking trong tab <strong>Chiến dịch &amp; Link UTM</strong> để đo lường từng chiến dịch.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table" style={{ width: '100%', fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th>Chiến dịch (utm_campaign)</th>
                      <th>Lượt click / xem</th>
                      <th>Chuyển đổi (Zalo/Gọi/Đơn)</th>
                      <th>Tỷ lệ chuyển đổi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.campaignStats.map((c) => (
                      <tr key={c.name}>
                        <td><strong>{c.name}</strong></td>
                        <td>{fmtNum(c.visits)}</td>
                        <td style={{ color: '#059669', fontWeight: 700 }}>{fmtNum(c.conversions)}</td>
                        <td>{c.visits > 0 ? ((c.conversions / c.visits) * 100).toFixed(1) : '0.0'}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Quick Side-by-Side Top Keywords & Top Titles */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 14 }}>
            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong style={{ fontSize: 14 }}>Top Từ Khóa Khách Tìm Nhiều Nhất</strong>
                <button type="button" className="btn xs" onClick={() => setSubTab('keywords')}>Quản lý</button>
              </div>
              {stats.topKeywords.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text3)', padding: 12 }}>
                  Hệ thống đã bật theo dõi từ khóa tìm kiếm trên Web. Khi khách tìm kiếm hoặc vào từ Google Ads (<code>utm_term</code>), bảng xếp hạng sẽ tự cập nhật tại đây.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {stats.topKeywords.slice(0, 8).map((item, idx) => (
                    <div key={item.keyword} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '7px 10px', background: 'var(--bg)', borderRadius: 8, fontSize: 12.5 }}>
                      <span style={{ fontWeight: 600 }}>
                        <span style={{ color: 'var(--text3)', marginRight: 6 }}>#{idx + 1}</span>
                        {item.keyword}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="badge badge-blue">{item.count} lượt</span>
                        <button type="button" className="btn xs" onClick={() => handleAddKeyword(item.keyword, 'Phrase')}>+ Ads</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <strong style={{ fontSize: 14 }}>Top Tiêu Đề / Mã Bơm Xem Nhiều Nhất</strong>
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>{analyticsDays} ngày</span>
              </div>
              {stats.topTitles.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--text3)', padding: 12 }}>
                  Chưa có dữ liệu lượt xem sản phẩm trong khoảng thời gian này.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {stats.topTitles.slice(0, 8).map((item, idx) => (
                    <div key={item.name + idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '7px 10px', background: 'var(--bg)', borderRadius: 8, fontSize: 12.5 }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          #{idx + 1} {item.name}
                        </div>
                        {item.code && <div style={{ fontSize: 11, color: 'var(--text3)' }}>{item.code} {item.brand ? `• ${item.brand}` : ''}</div>}
                      </div>
                      <span className="badge badge-green">{item.count} xem</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CAMPAIGN BUILDER & UTM TRACKING */}
      {subTab === 'campaigns' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 12.5, color: 'var(--text2)' }}>
              Tạo cấu trúc chiến dịch, mẫu tiêu đề quảng cáo và link tracking UTM ngay tại đây, sau đó copy link hoặc bấm <strong>Xuất CSV Google Ads Editor</strong> để nạp hàng loạt lên Google Ads.
            </div>
            <button
              type="button"
              className="btn sm primary"
              onClick={() => setShowNewCamp((v) => !v)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
            >
              <Plus size={15} />
              <span>Tạo chiến dịch mới</span>
            </button>
          </div>

          {showNewCamp && (
            <form onSubmit={handleAddCampaign} className="card" style={{ padding: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Tên chiến dịch *</label>
                <input className="input" required placeholder="VD: Bom_Chinh_Hang_2026" value={campForm.name} onChange={(e) => setCampForm({ ...campForm, name: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Ngân sách / ngày (VNĐ)</label>
                <input type="number" className="input" value={campForm.dailyBudget} onChange={(e) => setCampForm({ ...campForm, dailyBudget: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Chiến lược giá thầu</label>
                <select className="select" value={campForm.biddingStrategy} onChange={(e) => setCampForm({ ...campForm, biddingStrategy: e.target.value })}>
                  <option value="Maximize Conversions">Tối đa hóa lượt chuyển đổi</option>
                  <option value="Maximize Clicks">Tối đa hóa lượt nhấp</option>
                  <option value="Target CPA">CPA mục tiêu</option>
                  <option value="Manual CPC">CPC thủ công</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Nhóm quảng cáo (Ad Group)</label>
                <input className="input" placeholder="VD: Bơm Chìm Nước Thải" value={campForm.adGroup} onChange={(e) => setCampForm({ ...campForm, adGroup: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Mã UTM Campaign</label>
                <input className="input" placeholder="bom-chim-nuoc-thai" value={campForm.utmCampaign} onChange={(e) => setCampForm({ ...campForm, utmCampaign: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Link đích Website</label>
                <input className="input" value={campForm.targetUrl} onChange={(e) => setCampForm({ ...campForm, targetUrl: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Tiêu đề QC 1 (tối đa 30 ký tự)</label>
                <input className="input" maxLength={45} placeholder="Máy Bơm T&T Chính Hãng" value={campForm.headline1} onChange={(e) => setCampForm({ ...campForm, headline1: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Tiêu đề QC 2</label>
                <input className="input" maxLength={45} placeholder="Giá Kho - Đầy Đủ CO/CQ" value={campForm.headline2} onChange={(e) => setCampForm({ ...campForm, headline2: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Mô tả mẫu quảng cáo</label>
                <input className="input" placeholder="Tổng kho máy bơm nước công nghiệp..." value={campForm.description} onChange={(e) => setCampForm({ ...campForm, description: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn sm" onClick={() => setShowNewCamp(false)}>Hủy</button>
                <button type="submit" className="btn sm primary">Lưu chiến dịch</button>
              </div>
            </form>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {config.campaigns.map((camp) => {
              const trackUrl = buildTrackingUrl(camp)
              const kwCount = config.keywords.filter((k) => k.campaignId === camp.id).length
              return (
                <div key={camp.id} className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong style={{ fontSize: 15 }}>{camp.name}</strong>
                        <span className={`badge ${camp.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                          {camp.status === 'active' ? 'Đang chạy' : 'Tạm dừng'}
                        </span>
                        <span className="badge badge-blue">{kwCount} từ khóa</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4 }}>
                        Ngân sách: <strong>{fmtMoney(camp.dailyBudget)}/ngày</strong> • Giá thầu: {camp.biddingStrategy} • Nhóm: {camp.adGroup}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" className="btn xs" onClick={() => handleToggleCampStatus(camp.id)}>
                        {camp.status === 'active' ? 'Tạm dừng' : 'Bật chạy'}
                      </button>
                      <button type="button" className="btn xs" onClick={() => copyText(trackUrl, 'Đã copy link tracking UTM Google Ads!')}>
                        Copy Link Ads
                      </button>
                      <button type="button" className="btn xs danger" onClick={() => handleDeleteCamp(camp.id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Ad Preview & Tracking URL */}
                  <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 2 }}>Xem trước mẫu quảng cáo Google Search:</div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#1d4ed8' }}>
                      {camp.headline1} | {camp.headline2}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{camp.description}</div>
                    <div style={{ fontSize: 11, color: '#059669', marginTop: 6, wordBreak: 'break-all', fontFamily: 'monospace' }}>
                      {trackUrl}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB 3: KEYWORD MANAGER & TOP SEARCHED TITLES */}
      {subTab === 'keywords' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Add Keyword Bar */}
          <div className="card" style={{ padding: 14, display: 'grid', gridTemplateColumns: 'minmax(220px, 2fr) minmax(160px, 1fr) minmax(180px, 1.2fr) 100px auto', gap: 8, alignItems: 'center' }}>
            <input
              className="input"
              placeholder="Nhập từ khóa mới (VD: bơm chìm 3 pha 2.2kw)..."
              value={kwInput}
              onChange={(e) => setKwInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddKeyword(kwInput)}
            />
            <select className="select" value={kwMatchType} onChange={(e) => setKwMatchType(e.target.value)}>
              <option value="Phrase">Đối sánh cụm từ ("...")</option>
              <option value="Exact">Đối sánh chính xác ([...])</option>
              <option value="Broad">Đối sánh mở rộng</option>
              <option value="Negative">Từ khóa phủ định (-)</option>
            </select>
            <select className="select" value={kwCampId} onChange={(e) => setKwCampId(e.target.value)}>
              {config.campaigns.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="number"
              className="input"
              placeholder="Max CPC"
              value={kwMaxCpc}
              onChange={(e) => setKwMaxCpc(e.target.value)}
            />
            <button type="button" className="btn sm primary" onClick={() => handleAddKeyword(kwInput)} style={{ whiteSpace: 'nowrap' }}>
              + Thêm từ khóa
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 14 }}>
            {/* Saved Keywords Table */}
            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 14 }}>Bộ Từ Khóa Quảng Cáo ({filteredKeywords.length})</strong>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <button type="button" className="btn xs" onClick={handleAutoGenerateKeywords}>
                    + Tạo nhanh từ kho ({allProducts.filter((p) => p.showOnWeb).length} SP)
                  </button>
                  <input
                    className="input"
                    style={{ width: 150, padding: '5px 8px', fontSize: 12 }}
                    placeholder="Lọc từ khóa..."
                    value={kwFilter}
                    onChange={(e) => setKwFilter(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 440, overflowY: 'auto' }}>
                {filteredKeywords.map((kw) => (
                  <div key={kw.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: 'var(--bg)', borderRadius: 8, fontSize: 12.5 }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 700 }}>{kw.keyword}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>
                        {kw.matchType} • Max CPC: {kw.matchType === 'Negative' ? 'Phủ định' : fmtMoney(kw.maxCpc)}
                      </div>
                    </div>
                    <button type="button" className="btn xs danger" onClick={() => handleDeleteKeyword(kw.id)}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Searched Keywords + Top Viewed Titles from Web */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="card" style={{ padding: 16 }}>
                <strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Từ khóa khách tìm nhiều nhất trên Web
                </strong>
                {stats.topKeywords.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>
                    Chưa có lượt tìm kiếm mới. Gợi ý thêm nhanh từ khóa từ các mã sản phẩm nổi bật bên dưới:
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 210, overflowY: 'auto' }}>
                    {stats.topKeywords.map((item) => (
                      <div key={item.keyword} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: 'var(--bg)', borderRadius: 8, fontSize: 12 }}>
                        <span><strong>{item.keyword}</strong> ({item.count} lượt)</span>
                        <button type="button" className="btn xs" onClick={() => handleAddKeyword(item.keyword, 'Phrase')}>+ Thêm Ads</button>
                      </div>
                    ))}
                  </div>
                )}

                {allProducts.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text3)', marginBottom: 6 }}>
                      Gợi ý nhanh từ kho ({allProducts.filter((p) => p.showOnWeb).length} SP đang đăng Web):
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {allProducts
                        .filter((p) => p.showOnWeb && p.code)
                        .slice(0, 8)
                        .map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            className="btn xs"
                            onClick={() => handleAddKeyword(`máy bơm ${p.code}`, 'Phrase')}
                          >
                            + {p.code}
                          </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="card" style={{ padding: 16 }}>
                <strong style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>
                  Tiêu đề / Sản phẩm được xem nhiều nhất
                </strong>
                {stats.topTitles.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--text3)' }}>Chưa có dữ liệu lượt xem sản phẩm.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
                    {stats.topTitles.map((item, i) => (
                      <div key={item.name + i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '6px 10px', background: 'var(--bg)', borderRadius: 8, fontSize: 12 }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          #{i + 1} <strong>{item.name}</strong>
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          <span className="badge badge-green">{item.count}</span>
                          <button type="button" className="btn xs" onClick={() => handleAddKeyword(item.code || item.name, 'Exact')}>+ Ads</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GOOGLE ADS CONNECTION SETTINGS */}
      {subTab === 'settings' && (
        <div className="card" style={{ padding: 18, maxWidth: 680 }}>
          <strong style={{ fontSize: 15, display: 'block', marginBottom: 6 }}>
            Cấu hình kết nối Google Ads Tag &amp; Chuyển đổi
          </strong>
          <p style={{ fontSize: 12.5, color: 'var(--text2)', marginTop: 0, marginBottom: 14 }}>
            Mã Tag Google Ads hiện đang gắn trực tiếp trên web là <code>AW-18042418669</code> (đo tự động khi khách bấm gọi Hotline, Chat Zalo và Đặt hàng). Lưu ý: Để đẩy chiến dịch tự động trực tiếp lên Google Ads API cần tài khoản Developer Token + server OAuth; app hiện hỗ trợ đo lường realtime qua Tag + UTM và xuất file CSV chuẩn Google Ads Editor.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Google Ads Conversion ID</label>
              <input className="input" value={config.conversionId} onChange={(e) => setConfig({ ...config, conversionId: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Google Ads Customer ID</label>
              <input className="input" placeholder="VD: 123-456-7890" value={config.customerId} onChange={(e) => setConfig({ ...config, customerId: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Conversion Label (Hotline / Liên hệ)</label>
              <input className="input" value={config.callLabel} onChange={(e) => setConfig({ ...config, callLabel: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Conversion Label (Zalo / Báo giá)</label>
              <input className="input" value={config.zaloLabel} onChange={(e) => setConfig({ ...config, zaloLabel: e.target.value })} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ fontSize: 11.5, fontWeight: 700, display: 'block', marginBottom: 4 }}>Tên miền Web chính</label>
              <input className="input" value={config.baseUrl} onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })} />
            </div>
          </div>

          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn sm primary" disabled={savingCfg} onClick={() => persistConfig(config)}>
              {savingCfg ? 'Đang lưu...' : 'Lưu cấu hình kết nối'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
