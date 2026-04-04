import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

import StylishDock from '@/components/ui/magicdock';
import { LayoutDashboard, Shield, Sword, BookOpen, User as UserIcon, LogOut, AlertTriangle, MonitorDot, Loader2 } from 'lucide-react';

import HomeTab from '../components/dashboard/HomeTab';
import TeamTab from '../components/dashboard/TeamTab';
import PublicTeamsTab from '../components/dashboard/PublicTeamsTab';
import RulesTab from '../components/dashboard/RulesTab';
import ProfileTab from '../components/dashboard/ProfileTab';
import AdminTab from '../components/dashboard/AdminTab';

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('home');
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDockHidden, setIsDockHidden] = useState(false);
  
  const [team, setTeam] = useState(null);
  const [invitations, setInvitations] = useState([]);
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  
  const token = localStorage.getItem('token');

  const fetchDashboardData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      // Fetch User
      const resUser = await fetch('/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const userData = await resUser.json();
      if (!userData.error) {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      }

      // Fetch Team & Invitations
      const resTeam = await fetch('/api/teams/mine', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const teamData = await resTeam.json();
      
      if (!teamData || teamData.error) {
        setTeam(null);
        const resInv = await fetch('/api/invitations', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const invData = await resInv.json();
        setInvitations(invData);
      } else {
        setTeam(teamData);
        setInvitations([]);
      }
    } catch (err) {
      console.error("Error conectando con el Nexo:", err);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchDashboardData();
  }, [navigate, token, fetchDashboardData]);

  const handleProfileUpdated = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const dockItems = [
    {
      id: 'home',
      icon: <LayoutDashboard size={24} />,
      label: 'Resumen',
      description: 'Panel Principal',
      onClick: () => setActiveTab('home'),
    },
    {
      id: 'team',
      icon: <Shield size={24} />,
      label: 'Comandancia',
      description: 'Mi Escuadrón',
      onClick: () => setActiveTab('team'),
    },
    {
      id: 'public',
      icon: <Sword size={24} />,
      label: 'Barracones',
      description: 'Ver Contrincantes',
      onClick: () => setActiveTab('public'),
    },
    {
      id: 'rules',
      icon: <BookOpen size={24} />,
      label: 'Códex',
      description: 'Reglamento Técnico',
      onClick: () => setActiveTab('rules'),
    },
    {
      id: 'profile',
      icon: <UserIcon size={24} />,
      label: 'Expediente',
      description: 'Perfil y Operativa',
      onClick: () => setActiveTab('profile'),
    },
    {
      id: 'logout',
      icon: <LogOut size={24} className="text-red-400 drop-shadow-[0_0_8px_rgba(248,113,113,0.8)]" />,
      label: 'Desconexión',
      description: 'Abandonar el Nexo',
      onClick: () => setIsLogoutOpen(true),
    },
  ];

  if (user?.role === 'ADMIN') {
    dockItems.splice(dockItems.length - 1, 0, {
      id: 'admin',
      icon: <MonitorDot size={24} className="text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" />,
      label: 'Mando',
      description: 'Panel de Administrador',
      onClick: () => setActiveTab('admin'),
    });
  }

  // Animaciones de Framer Motion
  const pageVariants = {
    initial: { opacity: 0, y: 15, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { opacity: 0, y: -15, scale: 0.98, transition: { duration: 0.2, ease: "easeIn" } }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#05050A] text-white overflow-hidden selection:bg-cyan-500/30">
      
      {/* Fondo Animado Estilo "Nova" */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-600/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-[0.03] mix-blend-overlay" />
      </div>

      {/* Contenido Principal */}
      <div className="relative z-10 w-full min-h-[calc(100vh-6rem)] min-h-[calc(100dvh-6rem)] pb-28 md:pb-32 px-3 md:px-8 pt-4 md:pt-8">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
            <Loader2 className="w-12 h-12 text-cyan-500 animate-spin drop-shadow-[0_0_15px_rgba(6,182,212,0.6)]" />
            <p className="text-cyan-400/70 font-mono text-sm tracking-widest uppercase animate-pulse">Sincronizando con el Nexo...</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="max-w-7xl mx-auto"
            >
              {activeTab === 'home' && <HomeTab />}
              {activeTab === 'team' && <TeamTab team={team} invitations={invitations} user={user} onReload={fetchDashboardData} setHideDock={setIsDockHidden} />}
              {activeTab === 'public' && <PublicTeamsTab user={user} team={team} />}
              {activeTab === 'rules' && <RulesTab />}
              {activeTab === 'profile' && <ProfileTab user={user} onProfileUpdated={handleProfileUpdated} />}
              {activeTab === 'admin' && user?.role === 'ADMIN' && <AdminTab />}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Magic Dock Flotante */}
      <AnimatePresence>
        {!isDockHidden && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            className="fixed bottom-3 md:bottom-6 left-1/2 -translate-x-1/2 z-50"
          >
            <StylishDock
              items={dockItems}
              distance={80}
              panelHeight={56}
              baseItemSize={40}
              magnification={60}
              variant="glassmorphism"
              className="md:hidden"
            />
            <StylishDock
              items={dockItems}
              distance={120}
              panelHeight={68}
              baseItemSize={50}
              magnification={75}
              variant="glassmorphism"
              className="hidden md:flex"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Desconexión (Mejorado con AnimatePresence) */}
      <AnimatePresence>
        {isLogoutOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xl p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-[#0A0A0F] p-8 rounded-3xl max-w-md w-full border border-red-500/20 shadow-[0_0_50px_rgba(239,68,68,0.1)] flex flex-col items-center text-center overflow-hidden"
            >
              {/* Resplandor de fondo del modal */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-red-500/10 blur-[50px] pointer-events-none" />

              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-900/20 flex items-center justify-center mb-6 border border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
              
              <h2 className="text-2xl font-black tracking-wide text-white mb-2">¿Abandonar el Nexo?</h2>
              <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                Estás a punto de desvincularte de la terminal. Tendrás que volver a autenticarte para comandar tu escuadrón.
              </p>
              
              <div className="flex gap-4 w-full relative z-10">
                <button 
                  onClick={() => setIsLogoutOpen(false)}
                  className="flex-1 py-3.5 rounded-xl border border-white/10 text-gray-300 font-bold uppercase tracking-widest text-xs hover:bg-white/5 hover:text-white transition-all"
                >
                  Permanecer
                </button>
                <button 
                  onClick={handleLogout}
                  className="flex-1 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(239,68,68,0.3)] hover:shadow-[0_0_30px_rgba(239,68,68,0.5)] transition-all"
                >
                  Confirmar Salida
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
