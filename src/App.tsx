import './demo.css'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Information from './pages/Information';
import NotFound from './pages/NotFound';
import AppKiosk from './pages/kiosk/AppTailwind';
import AppDashboard from './pages/Dashboard/AppDash';
import Appevents from "./pages/Events/Appevents"
import CrowdManagement from './pages/Heatmap/CrowdManagement';
import Dashboard from './pages/Maps/Dashboard';

import Visitor from './pages/Visitor'
import Operations from './pages/Dashboard/Operations'
function AppContent() {
  const location = useLocation();
  const isKiosk = location.pathname.startsWith('/kiosk');
  const isDashboard = location.pathname.startsWith('/dashboard');
  const isAuth = location.pathname === '/auth';
  const isProfile = location.pathname === '/profile';
  const isLogout = location.pathname === '/logout';

  return (
    <div className="App">
      {!isDashboard && !isKiosk && !isAuth && !isProfile && !isLogout && <Navbar />}
      <main style={{ minHeight: 'calc(100vh - 140px)', paddingTop: !isDashboard && !isKiosk && !isAuth && !isProfile && !isLogout ? '70px' : '0' }}>
        <aside className="relative z-[110] bg-amber-50 text-amber-950 text-center text-xs sm:text-sm leading-5 py-1">
          {location.pathname === "/map"
            ? "Local demo · Simulated campus starting point"
            : "Local demo · Synthetic events and visitor counts"}
        </aside>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/crowd-management" element={<CrowdManagement />} />
          <Route path="/information" element={<Information />} />
          <Route path="/kiosk" element={<AppKiosk />} />
          <Route path="/dashboard/*" element={<AppDashboard />} />
          <Route path="/auth" element={<Visitor mode="auth"/>} />
          <Route path="/profile" element={<Visitor mode="profile"/>} />
          <Route path="/logout" element={<Visitor mode="logout"/>} />
          <Route path="*" element={<NotFound />} />
          <Route path="/events/*" element={<Appevents />} />
          <Route path="/map" element={<Dashboard kiosk_mode={false}/>} />
          <Route path="/notifications" element={<div className="max-w-4xl mx-auto p-5"><Operations key="notifications" view="notifications" publicView/></div>} />
          <Route path="/memories" element={<div className="max-w-4xl mx-auto p-5"><Operations key="memories" view="memories" publicView/></div>} />
        </Routes>
      </main>
      {!isDashboard && !isKiosk && !isAuth && !isProfile && !isLogout && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;