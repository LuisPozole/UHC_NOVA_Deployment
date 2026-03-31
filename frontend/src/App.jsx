import { BrowserRouter as Router, Routes, Route, Outlet, Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { Toaster } from 'sileo';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';

// 1. Creamos un Layout para las páginas que SÍ llevan Navbar completo
const MainLayout = () => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 relative z-10">
      <Outlet />
    </main>
  </div>
);

// 2. Layout Minimalista para el Dashboard (solo logo)
const DashboardLayout = () => (
  <div className="flex flex-col min-h-screen">
    <div className="p-6 pb-2 z-50">
      <div className="max-w-7xl mx-auto flex">
        <div className="flex items-center gap-2 group cursor-default">
          <Gamepad2 className="w-8 h-8 text-red-500 transition" />
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-amber-500">
            UHC NOVA
          </span>
        </div>
      </div>
    </div>
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-4 relative z-10">
      <Outlet />
    </main>
  </div>
);

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Router>
        <Routes>
        {/* --- RUTAS SIN NAVBAR --- */}
        {/* Login y Register ahora ocuparán toda la pantalla sin interferencias */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* --- RUTAS CON NAVBAR --- */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
        </Route>
        
        {/* --- RUTAS PANEL PRINCIPAL --- */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </Router>
    </>
  );
}

export default App;