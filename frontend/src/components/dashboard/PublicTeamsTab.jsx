import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import ProfileCard from '@/components/ProfileCard';

export default function PublicTeamsTab() {
  const [teams, setTeams] = useState([]);
  const [freeAgents, setFreeAgents] = useState([]);
  const [filter, setFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch('http://localhost:5000/api/teams/all', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setTeams(Array.isArray(data) ? data : []));

    fetch('http://localhost:5000/api/users/free-agents', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setFreeAgents(Array.isArray(data) ? data : []));
  }, []);

  const filteredTeams = teams.filter(t => t.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-full flex flex-col">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <h1 className="text-4xl font-black italic uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">
          Barracones
        </h1>
        
        <div className="relative w-full lg:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Buscar batallón..." 
            className="w-full bg-gray-900 border border-gray-700 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 flex-1">
        {/* Teams List (Takes 2/3 width on wide screens) */}
        <div className="xl:col-span-2 space-y-4">
          <h2 className="text-sm text-gray-400 font-bold tracking-[0.2em] uppercase mb-4 border-b border-gray-800 pb-2">Equipos Oficiales</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTeams.map(t => (
              <div key={t.id} className="glass-panel p-5 rounded-2xl hover:border-red-500/30 transition-colors border border-transparent">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-black text-white uppercase">{t.name}</h3>
                  <span className="text-xs font-mono bg-gray-800 text-gray-400 px-2 py-1 rounded">{t.members?.length}/4</span>
                </div>
                
                <div className="flex -space-x-3 overflow-hidden ml-1 mb-2 p-1">
                  {t.members?.map(m => (
                    <img 
                      key={m.id}
                      onClick={() => setSelectedUser({ ...m, teamName: t.name })}
                      src={m.avatarUrl ? `http://localhost:5000${m.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${m.username}`}
                      alt={m.username}
                      className="inline-block h-10 w-10 rounded-full ring-2 ring-gray-900 object-cover bg-gray-800 cursor-pointer hover:scale-110 hover:-translate-y-1 transition-all relative z-10 hover:z-20 shadow-lg"
                      title={m.username}
                    />
                  ))}
                  {Array.from({ length: Math.max(0, 4 - (t.members?.length || 0)) }).map((_, i) => (
                    <div key={`empty-${i}`} className="inline-block h-10 w-10 rounded-full ring-2 ring-gray-900 bg-gray-800 border border-dashed border-gray-600 flex items-center justify-center">
                      <span className="text-gray-600 text-xs">?</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {filteredTeams.length === 0 && (
              <p className="text-gray-500 text-sm mt-4 col-span-2">Ningún equipo con ese nombre en los registros.</p>
            )}
          </div>
        </div>

        {/* Free Agents */}
        <div className="glass-panel p-6 rounded-2xl h-max sticky top-4">
          <h2 className="text-sm text-emerald-400 font-bold tracking-[0.2em] uppercase mb-4 border-b border-emerald-500/20 pb-2 flex items-center justify-between">
            Agentes Libres
            <span className="bg-emerald-500/20 px-2 py-0.5 rounded text-xs text-emerald-300">{freeAgents.length}</span>
          </h2>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {freeAgents.length === 0 ? (
              <p className="text-gray-500 text-xs text-center py-4 uppercase tracking-widest">No hay lobos solitarios</p>
            ) : (
              freeAgents.map(user => (
                <div key={user.id} onClick={() => setSelectedUser(user)} className="flex items-center gap-3 p-3 bg-gray-800/40 rounded-xl border border-gray-700/50 hover:bg-gray-800 transition shadow-sm cursor-pointer hover:border-emerald-500/30 group">
                  <img 
                    src={user.avatarUrl ? `http://localhost:5000${user.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${user.username}`}
                    alt={user.username}
                    className="w-10 h-10 rounded-full bg-gray-900 object-cover border border-gray-600 shrink-0 group-hover:scale-105 transition-transform"
                  />
                  <div className="overflow-hidden">
                    <h4 className="text-white text-sm font-bold truncate">{user.username}</h4>
                    <p className="text-xs text-emerald-400 font-mono italic truncate">
                      {user.bio || '"Buscando equipo..."'}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Profile Card Modal */}
      {selectedUser && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedUser(null)}
        >
          <div onClick={e => e.stopPropagation()} className="animate-in zoom-in-95 duration-200 flex flex-col items-center pt-10">
            <ProfileCard
              name={selectedUser.username}
              title={selectedUser.teamId ? 'Escuadrón Asignado' : 'Lobo Solitario'}
              handle={`@${selectedUser.username.toLowerCase().replace(/\s/g, '')}`}
              status="Operador Militar"
              contactText="Cerrar Expediente"
              onContactClick={() => setSelectedUser(null)}
              avatarUrl={selectedUser.avatarUrl ? `http://localhost:5000${selectedUser.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${selectedUser.username}`}
              showUserInfo={true}
              bio={selectedUser.bio}
              teamName={selectedUser.teamName}
              enableTilt={true}
              enableMobileTilt={true}
              behindGlowColor={selectedUser.teamId ? "rgba(239, 68, 68, 0.4)" : "rgba(16, 185, 129, 0.4)"}
              innerGradient="linear-gradient(145deg, rgba(16,20,30,0.9) 0%, rgba(30,35,45,0.7) 100%)"
              behindGlowEnabled={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}
