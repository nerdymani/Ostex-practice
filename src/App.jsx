import React, { Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { useApp } from './context/AppContext'
import Sidebar from './components/layout/Sidebar'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ToastContainer from './components/ui/Toast'
import { SkeletonCard } from './components/ui/LoadingSpinner'

const Dashboard        = React.lazy(() => import('./pages/Dashboard'))
const ClinicalAssistant = React.lazy(() => import('./pages/ClinicalAssistant'))
const DawaCheck         = React.lazy(() => import('./pages/DawaCheck'))
const CaseLibrary       = React.lazy(() => import('./pages/CaseLibrary'))
const Settings          = React.lazy(() => import('./pages/Settings'))

function PageLoader() {
  return (
    <div className="space-y-4">
      <SkeletonCard />
      <SkeletonCard lines={5} />
      <SkeletonCard lines={2} />
    </div>
  )
}

export default function App() {
  const { sidebarOpen } = useApp()

  return (
    <div className="min-h-screen bg-navy-light">
      <Sidebar />

      <div
        className="transition-all duration-300 min-h-screen flex flex-col"
        style={{ marginLeft: typeof window !== 'undefined' && window.innerWidth >= 1024 ? (sidebarOpen ? 256 : 64) : 0 }}
      >
        <Navbar />

        <main id="main-content" className="flex-1 pt-16">
          <div className="p-4 sm:p-6 lg:p-8">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/"         element={<Dashboard />} />
                <Route path="/clinical" element={<ClinicalAssistant />} />
                <Route path="/pharmacy" element={<DawaCheck />} />
                <Route path="/library"  element={<CaseLibrary />} />
                <Route path="/settings" element={<Settings />} />
              </Routes>
            </Suspense>
          </div>
          <Footer />
        </main>
      </div>

      <ToastContainer />
    </div>
  )
}
