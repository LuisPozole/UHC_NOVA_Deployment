import { useState, useEffect } from 'react';
import { Clock, Users, ShieldAlert } from 'lucide-react';
import BorderGlow from '@/components/BorderGlow';

export default function HomeTab() {
  const [stats, setStats] = useState({ teamsCount: 0, playersCount: 0 });
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  // Target date
  useEffect(() => {
    const target = new Date("2026-04-26T16:00:00");

    const interval = setInterval(() => {
      const now = new Date();
      const diff = target - now;
      if (diff <= 0) return clearInterval(interval);

      setTimeLeft({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / 1000 / 60) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch('/api/teams/all', {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    })
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) {
          const players = data.reduce((acc, t) => acc + (t.members?.length || 0), 0);
          setStats({ teamsCount: data.length, playersCount: players });
        }
      });
  }, []);

  return (
    <div className="space-y-6 lg:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Banner */}
      <BorderGlow
        edgeSensitivity={40}
        glowColor="239 68 68" // red-500
        backgroundColor="#05050A"
        borderRadius={24}
        glowRadius={50}
        glowIntensity={1.5}
        coneSpread={30}
        animated={true}
        colors={['#ef4444', '#f97316', '#b478ff']}
      >
        <div className="relative overflow-hidden rounded-[24px] glass-panel p-4 sm:p-6 lg:p-12 border border-red-500/20 w-full h-full">
          <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />
          
          <div className="relative z-10 flex flex-col items-center text-center">
            <p className="text-red-400 uppercase tracking-[0.3em] text-xs font-bold mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Inscripciones Abiertas
            </p>
            <h1 className="text-2xl sm:text-4xl lg:text-6xl font-black uppercase italic mb-4 md:mb-6 text-transparent bg-clip-text bg-gradient-to-br from-white via-gray-200 to-gray-500 px-2">
              Comienza la cuenta atrás
            </h1>
            
            <div className="flex gap-3 sm:gap-4 lg:gap-8 justify-center mt-4 flex-wrap">
              {Object.entries(timeLeft).map(([unit, val]) => (
                <div key={unit} className="flex flex-col items-center">
                  <div className="bg-gray-900/80 border border-gray-700/50 w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-xl flex items-center justify-center shadow-inner">
                    <span className="text-2xl sm:text-3xl lg:text-4xl font-black text-white font-mono">{String(val).padStart(2, '0')}</span>
                  </div>
                  <span className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-2">{
                    unit === 'd' ? 'Días' : unit === 'h' ? 'Horas' : unit === 'm' ? 'Mins' : 'Segs'
                  }</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </BorderGlow>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-red-500/10 p-4 rounded-xl text-red-400">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest font-bold">Escuadrones</p>
            <p className="text-3xl font-black text-white">{stats.teamsCount}</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-orange-500/10 p-4 rounded-xl text-orange-400">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest font-bold">Jugadores Listos</p>
            <p className="text-3xl font-black text-white">{stats.playersCount}</p>
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-emerald-500/10 p-4 rounded-xl text-emerald-400">
            <Clock className="w-8 h-8" />
          </div>
          <div>
            <p className="text-gray-400 text-xs uppercase tracking-widest font-bold">Bolsa de Premio</p>
            <p className="text-3xl font-black text-white font-mono">$500</p>
          </div>
        </div>
      </div>
    </div>
  );
}
