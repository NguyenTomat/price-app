import { useState, useEffect, useCallback } from 'react'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ThemeProvider } from './hooks/useTheme'
import { ToastProvider } from './components/Toast'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import PriceListsPage from './pages/PriceListsPage'
import MyPricesPage from './pages/MyPricesPage'
import AdminImportPage from './pages/AdminImportPage'
import AdminUsersPage from './pages/AdminUsersPage'
import DashboardPage from './pages/DashboardPage'
import OrdersPage from './pages/OrdersPage'
import CostPricesPage from './pages/CostPricesPage'
import InventoryPage from './pages/InventoryPage'
import CatalogPage from './pages/CatalogPage'
import TechnicalDossiersPage from './pages/TechnicalDossiersPage'
import RevenuePage from './pages/RevenuePage'
import BusPage from './pages/BusPage'
import AccountPage from './pages/AccountPage'
import AiSolverPage from './pages/AiSolverPage'
import PumpLabelPage from './pages/PumpLabelPage'
import Spotlight from './components/Spotlight'
import UpdateBanner from './components/UpdateBanner'
import PwaUpdateBanner from './components/PwaUpdateBanner'
import PwaInstallPrompt from './components/PwaInstallPrompt'
import WebManagePage from './pages/WebManagePage'
import WebOrderNotifier from './components/WebOrderNotifier'
import { getPriceLists, getProducts } from './firebase/firebase'
import './index.css'

function AppContent() {
  const { user, loading } = useAuth()

  // Đồng bộ trang với URL hash và browser history để nút Back hoạt động chính xác
  const [page, setPageInternal] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '')
    const validPages = [
      'dashboard', 'lists', 'my-prices', 'orders', 'ai-solver', 'cost-prices',
      'inventory', 'catalog', 'technical-dossiers', 'revenue', 'bus',
      'pump-labels', 'web-manage', 'admin-import', 'admin-users', 'account'
    ]
    if (hash && validPages.includes(hash)) return hash
    return localStorage.getItem('price_app_page') || 'dashboard'
  })

  const setPage = useCallback((newPage) => {
    setPageInternal(prev => {
      if (prev === newPage) return prev
      try {
        window.history.pushState({ page: newPage }, '', '#' + newPage)
      } catch (e) {
        console.warn('history pushState error:', e)
      }
      return newPage
    })
  }, [])

  // Xử lý nút Back/Forward của trình duyệt và điện thoại
  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state?.modal) return
      const hash = window.location.hash.replace(/^#\/?/, '')
      const target = e.state?.page || hash || 'dashboard'
      setPageInternal(target)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const [allProducts, setAllProducts] = useState([])
  // extra = product to auto-open from spotlight
  const [spotlightTarget, setSpotlightTarget] = useState(null)
  const [pendingWebOrdersCount, setPendingWebOrdersCount] = useState(0)
  const [webManageTab, setWebManageTab] = useState('products')

  const handleOpenWebOrder = useCallback((order) => {
    setWebManageTab('orders')
    setPage('web-manage')
  }, [setPage])

  // Lưu trang hiện tại vào localStorage để không bị nhảy về dashboard khi reload/memory sleep trên điện thoại
  useEffect(() => {
    localStorage.setItem('price_app_page', page)
  }, [page])

  // Reset trang về dashboard khi đăng xuất
  useEffect(() => {
    if (!user) {
      localStorage.removeItem('price_app_page')
      setPage('dashboard')
    }
  }, [user])

  // Load all products for spotlight search (runs once after login)
  useEffect(() => {
    if (!user) return
    let cancelled = false
    ;(async () => {
      try {
        const lists = await getPriceLists()
        const chunks = await Promise.all(lists.map(l => getProducts(l.id).then(ps => ps.map(p => ({ ...p, listId: l.id, listName: l.name })))))
        if (!cancelled) setAllProducts(chunks.flat())
      } catch {}
    })()
    return () => { cancelled = true }
  }, [user])

  // Ctrl+K / Cmd+K global shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setSpotlightOpen(s => !s)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleSpotlightNavigate = useCallback((p, extra) => {
    setPage(p)
    if (extra) setSpotlightTarget(extra)
  }, [])

  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <span className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }}/>
          <div style={{ marginTop: 14, color: 'var(--text2)', fontSize: 14 }}>Đang tải...</div>
        </div>
      </div>
    )
  }

  if (!user) return <LoginPage/>

  const pageMap = {
    'dashboard':    <DashboardPage setPage={setPage}/>,
    'lists':        <PriceListsPage spotlightTarget={spotlightTarget} clearSpotlightTarget={() => setSpotlightTarget(null)}/>,
    'my-prices':    <MyPricesPage/>,
    'orders':       <OrdersPage/>,
    'ai-solver':    <AiSolverPage setPage={setPage}/>,
    'cost-prices':  <CostPricesPage/>,
    'inventory':    <InventoryPage/>,
    'catalog':      <CatalogPage/>,
    'technical-dossiers': <TechnicalDossiersPage/>,
    'revenue':      <RevenuePage/>,
    'bus':          <BusPage/>,
    'pump-labels':  <PumpLabelPage/>,
    'web-manage':   <WebManagePage initialTab={webManageTab} onTabChange={setWebManageTab} />,
    'admin-import': <AdminImportPage/>,
    'admin-users':  <AdminUsersPage/>,
    'account':      <AccountPage setPage={setPage}/>,
  }

  return (
    <>
      <Layout
        page={page}
        setPage={setPage}
        pendingWebOrdersCount={pendingWebOrdersCount}
        onSpotlight={() => setSpotlightOpen(true)}
      >
        {pageMap[page] || <DashboardPage setPage={setPage}/>}
      </Layout>

      <WebOrderNotifier
        onOpenOrder={handleOpenWebOrder}
        onUpdatePendingCount={setPendingWebOrdersCount}
      />

      {spotlightOpen && (
        <Spotlight
          allProducts={allProducts}
          onNavigate={handleSpotlightNavigate}
          onClose={() => setSpotlightOpen(false)}
        />
      )}
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppContent/>
          <UpdateBanner/>
          <PwaUpdateBanner/>
          <PwaInstallPrompt/>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
