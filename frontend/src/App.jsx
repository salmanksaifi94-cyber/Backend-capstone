import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Navbar, ProtectedGate } from './components.jsx';
import { HomePage, ServicesPage, FindPage, ProviderPage, AuthPage, ForgotPage, ResetPage, DashboardPage } from './pages.jsx';

export default function App() {
  const location = useLocation();
  const dashboard = location.pathname === '/dashboard';
  return <div className="app-shell"><Navbar /><main>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/find" element={<FindPage />} />
      <Route path="/professionals/:id" element={<ProviderPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/forgot-password" element={<ForgotPage />} />
      <Route path="/reset-password/:token" element={<ResetPage />} />
      <Route path="/dashboard" element={<ProtectedGate><DashboardPage /></ProtectedGate>} />
      <Route path="*" element={<div className="container empty-state"><h2>Page not found</h2><p>The page you’re looking for has moved or doesn’t exist.</p><a className="button" href="/">Back home</a></div>} />
    </Routes>
  </main>{!dashboard && <Footer />}</div>;
}
