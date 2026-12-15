import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import CardForm from './pages/CardForm'
import PublicCard from './pages/PublicCard'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create" element={<CardForm />} />
        <Route path="/edit/:id" element={<CardForm />} />
        <Route path="/c/:slug" element={<PublicCard />} />
      </Routes>
    </BrowserRouter>
  )
}
