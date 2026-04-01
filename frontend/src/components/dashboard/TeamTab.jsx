import { useState, useRef, useEffect } from 'react';
import { Users, Plus, Check, ShieldAlert, LogOut, Trash2, UploadCloud, X, CreditCard, DollarSign, Copy } from 'lucide-react';
import { sileo } from 'sileo';

export default function TeamTab({ team, invitations, user, onReload, setHideDock }) {
  const [teamName, setTeamName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [registryFile, setRegistryFile] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  
  const fileInputRef = useRef(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    return () => {
      if (setHideDock) setHideDock(false);
    };
  }, [setHideDock]);

  const handleOpenModal = () => {
    setIsPaymentModalOpen(true);
    if (setHideDock) setHideDock(true);
  };

  const handleCloseModal = () => {
    setIsPaymentModalOpen(false);
    if (setHideDock) setHideDock(false);
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/teams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: teamName })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setTeamName('');
      sileo.success(`Equipo "${teamName}" fundado!`);
      onReload();
    } catch (err) {
      sileo.error(err.message);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/teams/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ inviteeEmail: inviteEmail })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      sileo.success('Invitación enviada');
      setInviteEmail('');
      onReload();
    } catch (err) {
      sileo.error(err.message);
    }
  };

  const handleAcceptInvite = async (invId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/invitations/${invId}/accept`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      sileo.success('¡Te has unido al equipo!');
      onReload();
    } catch (err) {
      sileo.error(err.message);
    }
  };

  const handleAcceptApplication = async (appId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/applications/${appId}/accept`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      sileo.success('Lobo solitario añadido a la escuadra');
      onReload();
    } catch (err) {
      sileo.error(err.message);
    }
  };

  const handleToggleIncomplete = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/teams/allow-incomplete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ allow: !team.allowIncomplete })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onReload();
    } catch(err) {
      sileo.error(err.message);
    }
  };

  const handleLeave = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/teams/leave', {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if(!res.ok) throw new Error(data.error);
      sileo.success(data.message);
      onReload();
    } catch(err) { sileo.error(err.message); }
  };

  const handleDisband = async () => {
    const confirmDelete = window.confirm('¿Estás seguro de deshacer tu escuadra? (El costo de inscripción no es rembolsable)');
    if (!confirmDelete) return;

    try {
      const res = await fetch('http://localhost:5000/api/teams/disband', {
        method: 'POST', headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if(!res.ok) throw new Error(data.error);
      sileo.success(data.message);
      onReload();
    } catch(err) { sileo.error(err.message); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!registryFile) return sileo.error('Requieres adjuntar la imagen del comprobante.');
    setIsRegistering(true);
    
    const formData = new FormData();
    formData.append('receipt', registryFile);

    try {
      const res = await fetch('http://localhost:5000/api/teams/register', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if(!res.ok) throw new Error(data.error);
      sileo.success(data.message);
      setRegistryFile(null);
      handleCloseModal();
      onReload();
    } catch(err) {
      sileo.error(err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-4xl font-black italic mb-8 uppercase text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400">
        Comandancia
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* TEAM SECTION */}
        <div className="glass-panel p-8 rounded-2xl flex flex-col h-full border border-red-500/10 hover:border-red-500/20 transition">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-700 pb-4">
            <Users className="text-red-400 w-8 h-8" />
            <h2 className="text-2xl font-bold text-white uppercase">Tu Equipo</h2>
          </div>

          {team ? (
            <div className="flex-1 flex flex-col">
              <h3 className="text-xl text-orange-400 font-black tracking-wider uppercase mb-1 flex items-center gap-3">
                {team.name}
                {team.registrationStatus === 'APPROVED' && <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 px-2 py-1 rounded">REGISTRADO</span>}
                {team.registrationStatus === 'PENDING' && <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/50 px-2 py-1 rounded">REVISIÓN</span>}
                {team.registrationStatus === 'REJECTED' && <span className="text-[10px] bg-red-500/20 text-red-500 border border-red-500/50 px-2 py-1 rounded">RECHAZADO</span>}
                {team.registrationStatus === 'DRAFT' && <span className="text-[10px] bg-gray-500/20 text-gray-400 border border-gray-500/50 px-2 py-1 rounded">NO REGISTRADO</span>}
              </h3>
              
              <div className="mb-6 space-y-3 flex-1 mt-4">
                <h4 className="text-gray-400 font-semibold text-sm tracking-widest uppercase">Jugadores Activos ({team.members?.length || 1}/4)</h4>
                <ul className="space-y-2">
                  {team.members?.map(m => (
                    <li key={m.id} className="flex justify-between items-center p-3 bg-gray-800/60 rounded-lg border border-gray-700">
                      <div className="flex items-center gap-3">
                        <img 
                          src={m.avatarUrl ? `http://localhost:5000${m.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${m.username}`}
                          alt={m.username}
                          className="w-8 h-8 rounded-full border border-gray-600 bg-gray-900 object-cover"
                        />
                        <span className="text-gray-200 font-medium">{m.username}</span>
                      </div>
                      {m.id === team.captainId && <span className="text-xs bg-red-600 px-2 py-1 rounded text-white font-bold ml-2">CAPITÁN</span>}
                    </li>
                  ))}
                </ul>
                
                <div className="flex gap-2 mt-4">
                  {user?.id !== team.captainId ? (
                    <button onClick={handleLeave} className="px-4 py-2 bg-red-500/10 text-red-400 border border-red-500/30 rounded flex items-center justify-center w-full gap-2 hover:bg-red-500/20 text-xs font-bold uppercase transition">
                      <LogOut className="w-4 h-4" /> Abandonar Escuadrón
                    </button>
                  ) : (
                    <button onClick={handleDisband} className="px-4 py-2 bg-red-500/10 text-red-500 border border-red-500/50 rounded flex items-center justify-center w-full gap-2 hover:bg-red-500/20 hover:text-red-400 text-xs font-bold uppercase transition">
                      <Trash2 className="w-4 h-4" /> Desbandar Escuadrón
                    </button>
                  )}
                </div>
              </div>

              {team.captainId === user?.id && team.members?.length + (team.invitations?.length || 0) < 4 && team.registrationStatus !== 'APPROVED' && (
                <form onSubmit={handleInvite} className="mt-8 border-t border-gray-700 pt-6">
                  <h4 className="text-gray-400 font-semibold text-sm tracking-widest uppercase mb-3">Invitar Recluta</h4>
                  <div className="flex gap-2">
                    <input 
                      type="email" 
                      placeholder="Correo del jugador..." 
                      className="flex-1 bg-gray-900 border border-gray-700 rounded p-2 text-white focus:outline-none focus:border-red-500"
                      value={inviteEmail}
                      onChange={e => setInviteEmail(e.target.value)}
                      required
                    />
                    <button type="submit" className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded font-bold transition">
                      <Plus className="w-5 h-5"/>
                    </button>
                  </div>
                </form>
              )}

              {team.invitations && team.invitations.length > 0 && (
                <div className="mt-6 border-t border-gray-700 pt-6">
                  <h4 className="text-gray-400 text-xs mb-2 uppercase tracking-widest">Invitaciones por Email</h4>
                  <div className="space-y-2">
                    {team.invitations.map(inv => (
                      <div key={inv.id} className="text-xs text-gray-400 bg-gray-900/50 p-2 rounded flex justify-between border border-gray-800">
                        {inv.inviteeEmail} <span className="text-orange-400 text-[10px] font-bold tracking-widest">PENDIENTE</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {team.myInvites && team.myInvites.length > 0 && (
                <div className="mt-6 border-t border-cyan-500/50 pt-6">
                  <h4 className="text-cyan-400 text-xs mb-2 uppercase tracking-widest font-bold">Ofertas de Escuadras para reclutarte</h4>
                  <div className="space-y-2">
                    {team.myInvites.map(app => (
                      <div key={app.id} className="text-xs text-white bg-cyan-900/20 p-3 rounded flex flex-col gap-2 border border-cyan-500/30">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-sm uppercase">{app.team.name}</span>
                          <button onClick={() => handleAcceptApplication(app.id)} className="bg-cyan-600 hover:bg-cyan-500 text-white px-2 py-1 rounded text-[10px] font-bold uppercase transition">
                             Aceptar Reclutamiento
                          </button>
                        </div>
                        {app.message && <p className="italic text-cyan-300 bg-black/30 p-2 rounded">"{app.message}"</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {team.applications?.filter(a => a.direction === 'TEAM_TO_USER').length > 0 && team.captainId === user?.id && (
                <div className="mt-6 border-t border-gray-700 pt-6">
                  <h4 className="text-gray-500 text-xs mb-2 uppercase tracking-widest">Ofertas enviadas a Lobos (Esperando respuesta)</h4>
                  <div className="space-y-2">
                    {team.applications.filter(a => a.direction === 'TEAM_TO_USER').map(app => (
                      <div key={app.id} className="text-xs text-gray-400 bg-gray-900/50 p-3 rounded flex flex-col gap-2 border border-gray-800">
                        <div className="flex justify-between items-center">
                           <span className="font-bold">{app.applicant.username}</span>
                           <span className="text-orange-400 text-[10px] font-bold tracking-widest">PENDIENTE</span>
                        </div>
                        {app.message && <p className="italic bg-black/30 p-2 rounded text-[10px]">Mensaje enviado: "{app.message}"</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {team.applications?.filter(a => a.direction === 'USER_TO_TEAM').length > 0 && team.captainId === user?.id && (
                <div className="mt-6 border-t border-gray-700 pt-6">
                  <h4 className="text-orange-400 text-xs mb-2 uppercase tracking-widest font-bold">Postulaciones de Lobos Solitarios</h4>
                  <div className="space-y-2">
                    {team.applications.filter(a => a.direction === 'USER_TO_TEAM').map(app => (
                      <div key={app.id} className="text-xs text-gray-200 bg-orange-900/20 p-3 rounded flex flex-col gap-2 border border-orange-500/30">
                        <div className="flex justify-between items-center">
                          <div className="flex gap-2 items-center">
                             <img src={app.applicant.avatarUrl ? `http://localhost:5000${app.applicant.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${app.applicant.username}`} className="w-6 h-6 rounded-full" />
                             <span className="font-bold">{app.applicant.username}</span>
                          </div>
                          <button onClick={() => handleAcceptApplication(app.id)} className="bg-orange-600 hover:bg-orange-500 text-white px-2 py-1 rounded text-[10px] font-bold uppercase transition">
                             Reclutar
                          </button>
                        </div>
                        {app.message && <p className="italic text-orange-300 bg-black/30 p-2 rounded">"{app.message}"</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* REGISTRATION FLOW */}
              {team.registrationStatus === 'APPROVED' && (
                <div className="mt-8 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-center uppercase tracking-widest font-black text-xl animate-pulse">
                  CUPO CONFIRMADO. PREPÁRENSE.
                </div>
              )}

              {team.registrationStatus === 'PENDING' && (
                <div className="mt-8 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-center uppercase tracking-widest font-bold text-sm">
                  Verificación Pendiente por el Alto Mando...
                </div>
              )}

              {team.registrationStatus !== 'APPROVED' && team.registrationStatus !== 'PENDING' && (
                <div className="mt-8 pt-6 border-t border-gray-700">
                  <h4 className="text-gray-400 font-semibold text-sm tracking-widest uppercase mb-3 text-center">Inscripción al Torneo</h4>
                  
                  {team.registrationStatus === 'REJECTED' && (
                    <div className="mb-4 text-[10px] font-bold text-red-400 bg-red-500/10 p-3 rounded text-center border border-red-500/30 tracking-widest uppercase">
                      Tu comprobante anterior fue rechazado. Sube uno válido.
                    </div>
                  )}

                  {team.captainId === user?.id && (
                     <div className="flex items-center gap-3 mb-6 p-3 rounded-lg border border-gray-700 bg-gray-800/50 justify-between">
                       <div>
                         <span className="text-sm font-bold text-white block">Modo Lobo Solitario / Incompleto</span>
                         <span className="text-[10px] text-gray-400 uppercase tracking-widest">Permite inscribirse sin los 4 jugadores</span>
                       </div>
                       <button
                         type="button"
                         onClick={handleToggleIncomplete}
                         className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${team.allowIncomplete ? 'bg-red-500' : 'bg-gray-600'}`}
                       >
                         <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${team.allowIncomplete ? 'translate-x-6' : 'translate-x-1'}`} />
                       </button>
                     </div>
                  )}

                  {team.members?.length === 4 || team.allowIncomplete ? (
                    team.captainId === user?.id ? (
                      <button 
                        onClick={handleOpenModal}
                        className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold tracking-widest uppercase text-xs rounded-lg transition shadow-[0_0_15px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2"
                      >
                        <CreditCard className="w-4 h-4" /> PAGAR ESCUADRÓN
                      </button>
                    ) : (
                      <div className="text-center text-[10px] text-gray-500 uppercase font-mono mt-4 leading-relaxed">
                        Solo el Comandante operativo puede gestionar el pase oficial.
                      </div>
                    )
                  ) : (
                    <div className="p-4 rounded-xl border border-gray-800 bg-gray-900/50 text-center shadow-inner">
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest leading-relaxed">
                        El escuadrón REQUIERE 4 integrantes activos para liberar el registro. Recluta a más guerreros o activa el Modo Incompleto.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col flex-1">
              <p className="text-gray-400 mb-6 flex-1">Aún no perteneces a ningún equipo. Crea el tuyo para liderar a la victoria.</p>
              <form onSubmit={handleCreateTeam} className="space-y-4">
                <input 
                  type="text" 
                  placeholder="Nombre Épico del Equipo" 
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-red-500"
                  value={teamName}
                  onChange={e => setTeamName(e.target.value)}
                  required
                />
                <button type="submit" className="w-full py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 rounded-lg text-white font-bold tracking-wide transition shadow-[0_0_15px_rgba(239,68,68,0.4)] shrink-0 disabled:opacity-50">
                  FUNDAR EQUIPO
                </button>
              </form>
            </div>
          )}
        </div>

        {/* INVITATIONS SECTION */}
        <div className="glass-panel p-8 rounded-2xl h-full flex flex-col border border-emerald-500/10 hover:border-emerald-500/20 transition">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-700 pb-4">
            <ShieldAlert className="text-emerald-400 w-8 h-8" />
            <h2 className="text-2xl font-bold text-white uppercase">Reclutamiento</h2>
          </div>
          
          {(!invitations || invitations.length === 0) ? (
            <div className="flex-1 flex items-center justify-center pt-8">
              <p className="text-gray-500/50 text-center text-sm uppercase tracking-widest font-black italic">Tu bandeja está vacía</p>
            </div>
          ) : (
            <div className="space-y-4 flex-1">
              {invitations.map(inv => (
                <div key={inv.id} className="bg-gray-800/80 p-4 rounded-lg border border-emerald-500/30 flex items-center justify-between shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  <div>
                    <h4 className="text-gray-200 font-bold uppercase tracking-wider">{inv.team?.name}</h4>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest">Alistamiento Solicitado</p>
                  </div>
                  <button 
                    onClick={() => handleAcceptInvite(inv.id)}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded text-xs font-bold uppercase tracking-wider transition"
                  >
                    <Check className="w-3 h-3"/> Unirse
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* PAYMENT MODAL */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-gray-900 border border-emerald-500/30 p-6 rounded-2xl max-w-md w-full shadow-[0_0_30px_rgba(16,185,129,0.15)] relative">
            <button 
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-500 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex items-center gap-3 mb-6 border-b border-gray-700 pb-4">
              <DollarSign className="text-emerald-400 w-8 h-8" />
              <h2 className="text-xl font-bold text-white uppercase">Información de Pago</h2>
            </div>

            <div className="space-y-6">
              <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                <span className="text-xs text-gray-400 uppercase tracking-widest block mb-1">Monto Total a Cubrir</span>
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                  ${(team?.members?.length || 1) * 25} MXN
                </span>
                <p className="text-[10px] text-gray-500 mt-1 uppercase italic">
                  ($25 MXN por cada recluta en el escuadrón)
                </p>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-gray-400" />
                  Métodos de Pago
                </h3>
                
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-3 relative">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Pago Vía Transferencia u Oxxo</span>
                    <div className="text-[10px] text-gray-300 uppercase block mb-1.5 space-y-0.5">
                       <p><span className="font-bold text-emerald-400">Banco:</span> Nu Bank</p>
                       <p><span className="font-bold text-emerald-400">Destinatario:</span> Luis Enrique De Santiago Colin</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 font-mono text-sm text-white tracking-widest bg-black/40 p-2 rounded border border-gray-600 select-all overflow-hidden text-center">
                        5101 2542 3822 0032
                      </div>
                      <button 
                        type="button" 
                        onClick={() => {
                          navigator.clipboard.writeText('5101254238220032');
                          sileo.success('¡Número de tarjeta copiado!');
                        }}
                        className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded border border-gray-600 transition flex items-center justify-center shadow-lg w-10 h-10 shrink-0"
                        title="Copiar tarjeta"
                      >
                        <Copy className="w-4 h-4 text-emerald-400" />
                      </button>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-gray-700">
                    <span className="text-[10px] text-gray-400 uppercase font-bold block mb-1">Pago Vía PayPal (Internacional)</span>
                    <a 
                      href="https://www.paypal.com/qrcodes/p2pqrc/W3HF8J2J5C6GY" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs text-cyan-400 hover:text-cyan-300 underline break-all block"
                    >
                      https://www.paypal.com/qrcodes/p2pqrc/W3HF8J2J5C6GY
                    </a>
                  </div>
                </div>
              </div>

              <form onSubmit={handleRegister} className="flex flex-col gap-3 pt-4 border-t border-gray-700 mt-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-1">Adjuntar Comprobante</h3>
                <input 
                  type="file" 
                  accept="image/*,.pdf" 
                  ref={fileInputRef} 
                  className="hidden" 
                  onChange={e => setRegistryFile(e.target.files[0])} 
                />
                <button 
                  type="button" 
                  onClick={() => fileInputRef.current.click()}
                  className="w-full py-4 border-2 border-dashed border-gray-600 hover:border-gray-400 rounded-xl text-gray-400 hover:text-white transition flex flex-col items-center justify-center gap-2 bg-gray-900/50"
                >
                  {registryFile ? <Check className="w-6 h-6 text-emerald-400" /> : <UploadCloud className="w-6 h-6" />}
                  <span className="text-[10px] font-mono uppercase tracking-widest text-center">
                    {registryFile ? registryFile.name : 'Haz clic para adjuntar comprobante (PDF o Imagen)'}
                  </span>
                </button>
                
                <button 
                  type="submit" 
                  disabled={!registryFile || isRegistering}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:from-gray-700 disabled:to-gray-800 disabled:text-gray-500 text-white font-bold tracking-widest uppercase text-xs rounded-lg transition shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:shadow-none mt-2"
                >
                  {isRegistering ? 'Procesando...' : 'Enviar Comprobante'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
