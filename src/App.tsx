import { useEffect, useState } from 'react'
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { TabBar } from './components/TabBar'
import { Toaster } from './components/Toaster'
import { StoreContext, useSnapshot, useStore } from './hooks/useStore'
import { useAuth } from './hooks/useAuth'
import { createLocalDb } from './lib/localDb'
import { Store } from './lib/store'
import { createSupabaseDb, supabase } from './lib/supabase'
import { Compare } from './pages/Compare'
import { Costs } from './pages/Costs'
import { Home } from './pages/Home'
import { HouseDetail } from './pages/HouseDetail'
import { HouseList } from './pages/HouseList'
import { Items } from './pages/Items'
import { Login } from './pages/Login'
import { Papers } from './pages/Papers'
import { Schedule } from './pages/Schedule'

const Layout = () => {
  const store = useStore()
  const { data, loadFailed, hasError } = useSnapshot()
  const { pathname } = useLocation()
  const isDetail = pathname.startsWith('/houses/')

  // 최신 Chrome의 scrollTo는 Promise를 돌려주므로 effect 밖으로 내보내지 않는다
  useEffect(() => {
    void window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className={isDetail ? 'app is-detail' : 'app'}>
      <TabBar />
      <main>
        {!supabase && (
          <p className="banner">이 브라우저에만 저장돼요. Supabase를 연결하면 폰과 PC에서 함께 볼 수 있어요.</p>
        )}
        {hasError && !isDetail && (
          <p className="banner is-error" role="alert">
            저장하지 못한 내용이 있어요. 적은 값은 그대로 있어요.
            <button type="button" onClick={() => void store.flushAll()}>
              다시 저장
            </button>
          </p>
        )}
        {data ? (
          <Outlet />
        ) : loadFailed ? (
          <div className="page empty">
            <p>기록을 불러오지 못했어요. 인터넷을 확인해 주세요.</p>
            <button type="button" className="button is-primary" onClick={() => void store.load()}>
              다시 불러오기
            </button>
          </div>
        ) : (
          <p className="page empty" role="status">
            불러오는 중
          </p>
        )}
      </main>
      <Toaster />
    </div>
  )
}

const Main = ({ userId }: { userId: string }) => {
  const [store] = useState(() => new Store(supabase ? createSupabaseDb(supabase, userId) : createLocalDb()))

  useEffect(() => {
    void store.load()
    // 다른 기기에서 고친 내용을 보려고 화면으로 돌아올 때 다시 불러온다
    const onVisible = () => (document.hidden ? void store.flushAll() : void store.load())
    const onOnline = () => void store.flushAll().then(() => store.load())
    const onLeave = (e: BeforeUnloadEvent) => {
      if (!store.hasPending()) return
      void store.flushAll()
      e.preventDefault()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onOnline)
    window.addEventListener('beforeunload', onLeave)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('beforeunload', onLeave)
    }
  }, [store])

  return (
    <StoreContext value={store}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/houses" element={<HouseList />} />
          <Route path="/houses/:id" element={<HouseDetail />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/papers" element={<Papers />} />
          <Route path="/items" element={<Items />} />
          <Route path="/furniture" element={<Navigate to="/items" replace />} />
          <Route path="/costs" element={<Costs />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </StoreContext>
  )
}

const App = () => {
  const userId = useAuth()
  if (userId === undefined) return null
  return (
    <HashRouter>
      {userId ? (
        <Main key={userId} userId={userId} />
      ) : (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </HashRouter>
  )
}

export default App
