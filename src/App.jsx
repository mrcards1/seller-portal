import { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

const AuthPage = lazy(() => import('./pages/AuthPage'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const CardForm = lazy(() => import('./pages/CardForm'))
const PublicCard = lazy(() => import('./pages/PublicCard'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400 text-xs tracking-wide">
      Loading...
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/create" element={<CardForm />} />
          <Route path="/edit/:id" element={<CardForm />} />
          <Route path="/c/:slug" element={<PublicCard />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
