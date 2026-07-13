import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './app/shell/AppShell'
import { DashboardPage } from './features/dashboard/pages/DashboardPage'

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}
