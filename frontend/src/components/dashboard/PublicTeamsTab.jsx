import { useState, useEffect } from 'react';
import { Search, Send } from 'lucide-react';
import ProfileCard from '@/components/ProfileCard';
import { sileo } from 'sileo';

export default function PublicTeamsTab({ user, team }) {
  const [teams, setTeams] = useState([]);
  const [filter, setFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [applyingTo, setApplyingTo] = useState(null);
  const [invitingWolf, setInvitingWolf] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [isApplying, setIsApplying] = useState(false);

  const handleApply = async (teamId) => {
    setIsApplying(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/applications/${teamId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sileo.success(data.message);
      setApplyingTo(null);
      setMessageText('');
    } catch (err) {
      sileo.error(err.message);
    } finally {
      setIsApplying(false);
    }
  };

  const handleInviteWolf = async (userId) => {
    setIsApplying(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/applications/invite-wolf/${userId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: messageText })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      sileo.success(data.message);
      setInvitingWolf(null);
      setMessageText('');
    } catch (err) {
      sileo.error(err.message);
    } finally {
      setIsApplying(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch('http://localhost:5000/api/teams/all', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setTeams(Array.isArray(data) ? data : []));
  }, []);

  const filteredTeams = teams.filter(t => t.name.toLowerCase().includes(filter.toLowerCase()));

  const officialTeams = filteredTeams.filter(t => t.members?.length === 4 || (!t.allowIncomplete && t.members?.length > 1));
  const recruitingTeams = filteredTeams.filter(t => t.allowIncomplete && t.members?.length > 1 && t.members?.length < 4);
  const loneWolvesTeams = filteredTeams.filter(t => t.allowIncomplete && t.members?.length === 1);

  // Visibilidad
  const isLoboSolitario = team?.registrationStatus === 'APPROVED' && team?.allowIncomplete && team?.members?.length === 1 && team?.captainId === user?.id;
  const isIncompleteLeader = team?.captainId === user?.id && team?.allowIncomplete && team?.members?.length > 1 && team?.members?.length < 4;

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

      <div className="flex-1 w-full max-w-7xl mx-auto space-y-8">
          
          {/* OFICIALES */}
          <div>
            <h2 className="text-sm text-gray-400 font-bold tracking-[0.2em] uppercase mb-4 border-b border-gray-800 pb-2">Titanes Oficiales</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {officialTeams.map(t => (
                <div key={t.id} className="glass-panel p-5 rounded-2xl hover:border-red-500/30 transition-colors border border-transparent">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-black text-white uppercase">{t.name}</h3>
                    <span className="text-xs font-mono bg-gray-800 text-gray-400 px-2 py-1 rounded">{t.members?.length}/4</span>
                  </div>
                  <div className="flex -space-x-3 overflow-hidden ml-1 mb-2 p-1">
                    {t.members?.map(m => (
                      <img key={m.id} onClick={() => setSelectedUser(m)} src={m.avatarUrl ? `http://localhost:5000${m.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${m.username}`} alt={m.username} className="inline-block h-10 w-10 rounded-full ring-2 ring-gray-900 object-cover bg-gray-800 cursor-pointer hover:scale-110 hover:-translate-y-1 transition-all relative z-10 hover:z-20 shadow-lg" title={m.username} />
                    ))}
                    {Array.from({ length: Math.max(0, 4 - (t.members?.length || 0)) }).map((_, i) => (
                      <div key={`empty-${i}`} className="inline-block h-10 w-10 rounded-full ring-2 ring-gray-900 bg-gray-800 border border-dashed border-gray-600 flex items-center justify-center"><span className="text-gray-600 text-xs">?</span></div>
                    ))}
                  </div>
                </div>
              ))}
              {officialTeams.length === 0 && <p className="text-gray-500 text-sm mt-4 col-span-3">No hay escuadras completas registradas aún.</p>}
            </div>
          </div>

          {/* RECLUTANDO */}
          {isLoboSolitario && (
            <div>
              <h2 className="text-sm text-orange-400 font-bold tracking-[0.2em] uppercase mb-4 border-b border-orange-500/20 pb-2">Escuadras Buscando Lobos</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {recruitingTeams.map(t => (
                  <div key={t.id} className="glass-panel p-5 rounded-2xl border border-orange-500/20 hover:border-orange-500/50 transition-colors relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/10 blur-xl pointer-events-none rounded-full -mr-10 -mt-10" />
                    <div className="flex justify-between items-center mb-4 relative z-10">
                      <h3 className="text-lg font-black text-white uppercase">{t.name}</h3>
                      <span className="text-xs font-mono bg-orange-900/50 text-orange-400 px-2 py-1 rounded border border-orange-500/30">{t.members?.length}/4</span>
                    </div>
                    <div className="flex justify-between items-end relative z-10">
                      <div className="flex -space-x-3 overflow-hidden ml-1 p-1">
                        {t.members?.map(m => (
                          <img key={m.id} onClick={() => setSelectedUser(m)} src={m.avatarUrl ? `http://localhost:5000${m.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${m.username}`} alt={m.username} className="inline-block h-8 w-8 rounded-full ring-2 ring-gray-900 object-cover bg-gray-800 cursor-pointer hover:scale-110 hover:-translate-y-1 transition-all relative z-10 hover:z-20 shadow-lg" title={m.username} />
                        ))}
                        {Array.from({ length: Math.max(0, 4 - (t.members?.length || 0)) }).map((_, i) => (
                          <div key={`empty-${i}`} className="inline-block h-8 w-8 rounded-full ring-2 ring-gray-900 bg-gray-800 border border-dashed border-orange-500/30 flex items-center justify-center"><span className="text-orange-500/40 text-[10px]">?</span></div>
                        ))}
                      </div>
                      {applyingTo === t.id ? (
                        <div className="flex flex-col gap-2 mt-2 absolute inset-0 bg-gray-900/95 backdrop-blur-md p-3 z-30 justify-center rounded-2xl">
                          <input type="text" placeholder="Escribe un mensaje breve al capitán..." value={messageText} onChange={e => setMessageText(e.target.value)} className="w-full bg-gray-800 border-b border-orange-500 text-white text-xs px-2 py-1 outline-none focus:bg-gray-700" autoFocus />
                          <div className="flex justify-between gap-2 mt-1">
                             <button onClick={() => {setApplyingTo(null); setMessageText('');}} className="text-gray-400 hover:text-white text-[10px] uppercase font-bold tracking-widest px-2 py-1">Cancelar</button>
                             <button onClick={() => handleApply(t.id)} disabled={isApplying} className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-1 rounded text-[10px] font-bold uppercase transition disabled:opacity-50">Enviar Nota</button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setApplyingTo(t.id)} disabled={isApplying} className="bg-orange-600/20 hover:bg-orange-600 text-orange-400 hover:text-white border border-orange-500/50 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition flex items-center gap-1 disabled:opacity-50 z-20">
                           <Send className="w-3 h-3"/> Aplicar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {recruitingTeams.length === 0 && <p className="text-gray-500 text-sm mt-4 col-span-3">No hay escuadras incompletas buscando miembros de momento.</p>}
              </div>
            </div>
          )}

          {/* LOBOS SOLITARIOS REGISTRADOS */}
          {isIncompleteLeader && (
            <div>
              <h2 className="text-sm text-cyan-400 font-bold tracking-[0.2em] uppercase mb-4 border-b border-cyan-500/20 pb-2">Lobos Solitarios Registrados</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {loneWolvesTeams.map(t => (
                  <div key={t.id} className="glass-panel p-4 rounded-xl border border-cyan-500/20 hover:border-cyan-500/50 transition-colors relative overflow-hidden group">
                    <div className="flex items-center gap-4 relative z-10">
                      <img onClick={() => setSelectedUser(t.members[0])} src={t.members[0]?.avatarUrl ? `http://localhost:5000${t.members[0]?.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${t.members[0]?.username}`} alt={t.members[0]?.username} className="h-12 w-12 rounded-full ring-2 ring-gray-900 object-cover bg-gray-800 cursor-pointer hover:scale-105 transition-all shadow-lg" />
                      <div className="flex-1 overflow-hidden">
                        <h3 className="text-sm font-black text-white truncate">{t.members[0]?.username}</h3>
                        <p className="text-[10px] text-cyan-400 uppercase tracking-widest truncate">Aprobado Individual</p>
                      </div>
                      {invitingWolf === t.members[0]?.id ? (
                        <div className="absolute inset-0 bg-gray-900/95 backdrop-blur-md p-2 z-30 flex flex-col justify-center">
                          <input type="text" placeholder="Mensaje para el lobo..." value={messageText} onChange={e => setMessageText(e.target.value)} className="w-full bg-gray-800 border-b border-cyan-500 text-white text-xs px-2 py-1 outline-none focus:bg-gray-700" autoFocus />
                          <div className="flex justify-between mt-2">
                            <button onClick={() => {setInvitingWolf(null); setMessageText('');}} className="text-gray-400 hover:text-white text-[10px] uppercase font-bold tracking-widest px-2">Cancelar</button>
                            <button onClick={() => handleInviteWolf(t.members[0]?.id)} disabled={isApplying} className="bg-cyan-600 hover:bg-cyan-500 text-white px-2 py-1 rounded text-[10px] font-bold uppercase transition disabled:opacity-50">Invitar Lobo</button>
                          </div>
                        </div>
                      ) : (
                        <button onClick={() => setInvitingWolf(t.members[0]?.id)} className="bg-cyan-600/20 hover:bg-cyan-600 text-cyan-400 hover:text-white border border-cyan-500/50 px-3 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition">
                           Reclutar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {loneWolvesTeams.length === 0 && <p className="text-gray-500 text-sm mt-4 col-span-3">No hay lobos solitarios esperando. Tú debes invitar primero a alguien o esperar.</p>}
              </div>
            </div>
          )}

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
