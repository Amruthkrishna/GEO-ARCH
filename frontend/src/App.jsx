import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Footer from './components/Footer'
import Dashboard from './pages/Dashboard'
import ProspectivityData from './pages/ProspectivityData'
import ProductionForecast from './pages/ProductionForecast'
import Recommendation from './pages/Recommendation'
import Reports from './pages/Reports'
import Settings from './pages/Settings'
import './App.css'

export default function App() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-wrapper">
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/prospectivity-data" element={<ProspectivityData />} />
            <Route path="/prospectivity" element={<Navigate to="/prospectivity-data" replace />} />
            <Route path="/production-forecast" element={<ProductionForecast />} />
            <Route path="/recommendation" element={<Recommendation />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  )
}
