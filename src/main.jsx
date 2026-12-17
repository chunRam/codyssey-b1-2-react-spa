import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { SessionProvider, useSession } from './hooks/session'
import Layout from './components/Layout'
import { Account, NotFound } from './pages/Account'
import Library from './pages/Library'
import { Detail, Editor } from './pages/Record'
import '@fontsource-variable/noto-sans-kr'
import './styles.css'

function Protected() {
  const location = useLocation()
  return useSession() ? (
    <Layout />
  ) : (
    <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  )
}
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <SessionProvider>
        <Routes>
          <Route path="/login" element={<Account />} />
          <Route path="/" element={<Navigate to="/films" replace />} />
          <Route element={<Protected />}>
            <Route path="/profile" element={<Account />} />
            <Route path="/films" element={<Library />} />
            <Route path="/favorites" element={<Library favorites />} />
            <Route path="/films/new" element={<Editor />} />
            <Route path="/films/:id" element={<Detail />} />
            <Route path="/films/:id/edit" element={<Editor edit />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  </StrictMode>,
)
