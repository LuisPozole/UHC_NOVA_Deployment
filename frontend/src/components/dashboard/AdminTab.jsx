import { useState, useEffect } from 'react';
import { Eye, Check, X, ShieldAlert, FileImage } from 'lucide-react';
import { sileo } from 'sileo';

export default function AdminTab() {
  const [teams, setTeams] = useState([]);
  const [stats, setStats] = useState({ approvedCount: 0, maxCount: 50 });
  const [loading, setLoading] = useState(true);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const token = localStorage.getItem('token');

  const fetchAdminData = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/admin/teams', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setTeams(data.teams);
        setStats({ approvedCount: data.approvedCount, maxCount: data.maxCount });
      } else {
        sileo.error(data.error || 'Error al cargar datos del centro de mando');
      }
    } catch (err) {
      sileo.error('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleApprove = async (teamId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/teams/${teamId}/approve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        sileo.success(data.message);
        fetchAdminData();
      } else {
        sileo.error(data.error);
      }
    } catch (err) {
      sileo.error(err.message);
    }
  };

  const handleReject = async (teamId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/admin/teams/${teamId}/reject`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        sileo.success(data.message);
        fetchAdminData();
      } else {
        sileo.error(data.error);
      }
    } catch (err) {
      sileo.error(err.message);
    }
  };

  if (loading) {
    return <div className="text-center text-white mt-20">Analizando registros de la corporación...</div>;
  }

  const fillPercentage = Math.min((stats.approvedCount / stats.maxCount) * 100, 100);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="text-4xl font-black italic mb-2 uppercase text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-cyan-400">
        Alto Mando
      </h1>
      <p className="text-gray-400 mb-8 font-mono text-sm">Panel de Autorización de Participantes Oficiales.</p>

      {/* Progress Bar */}
      <div className="glass-panel p-8 rounded-2xl mb-8 border border-emerald-500/20">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h3 className="text-emerald-400 font-bold uppercase tracking-widest text-sm mb-1">Cupos Aprobados</h3>
            <div className="text-5xl font-black text-white italic">{stats.approvedCount} <span className="text-2xl text-gray-500">/ {stats.maxCount}</span></div>
          </div>
          <div className="text-right">
            <ShieldAlert className="w-12 h-12 text-emerald-500/50 mb-2 inline-block" />
          </div>
        </div>
        
        <div className="w-full h-4 bg-black/50 rounded-full overflow-hidden border border-gray-800">
          <div 
            className="h-full bg-gradient-to-r from-emerald-600 to-cyan-400 transition-all duration-1000 ease-out"
            style={{ width: `${fillPercentage}%` }}
          />
        </div>
      </div>

      <h2 className="text-xl font-bold uppercase tracking-wider text-white mb-6 border-b border-white/10 pb-4">
        Solicitudes de Ingreso
      </h2>

      <div className="space-y-4">
        {teams.length === 0 ? (
          <div className="text-center p-10 glass-panel rounded-2xl text-gray-400 border border-white/5">
            No hay solicitudes en cola.
          </div>
        ) : (
          teams.map(team => (
            <div key={team.id} className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 transition hover:border-emerald-500/30">
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-2xl font-black italic text-white uppercase">{team.name}</h3>
                  <span className={`px-2 py-1 text-xs font-bold uppercase rounded ${
                     team.registrationStatus === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' :
                     team.registrationStatus === 'PENDING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/50' : 
                     'bg-red-500/20 text-red-400 border border-red-500/50'
                  }`}>
                    {team.registrationStatus}
                  </span>
                </div>
                <p className="text-sm text-gray-400">Capitán: <span className="text-white font-mono">{team.captain.username}</span> ({team.captain.email})</p>
                <div className="mt-3 flex gap-2 flex-wrap">
                  {team.members.map((m, i) => (
                    <span key={i} className="px-3 py-1 bg-white/5 rounded-full text-xs text-gray-300">
                      {m.username}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                {team.paymentProofUrl && (
                  <button 
                    onClick={() => setSelectedReceipt(`http://localhost:5000${team.paymentProofUrl}`)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 transition"
                    title="Ver Comprobante"
                  >
                    <FileImage className="w-6 h-6 mb-1" />
                    <span className="text-[10px] uppercase font-bold tracking-widest">Recibo</span>
                  </button>
                )}

                {team.registrationStatus === 'PENDING' && (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => handleReject(team.id)}
                      className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition"
                      title="Rechazar"
                    >
                      <X className="w-6 h-6" />
                    </button>
                    <button 
                      onClick={() => handleApprove(team.id)}
                      className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition"
                      title="Aceptar y Asignar Cupo"
                    >
                      <Check className="w-6 h-6" />
                    </button>
                  </div>
                )}
              </div>
              
            </div>
          ))
        )}
      </div>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in zoom-in-95 duration-200">
          <div className="relative max-w-4xl w-full">
            <button 
              onClick={() => setSelectedReceipt(null)}
              className="absolute -top-12 right-0 p-2 text-white/50 hover:text-white transition"
            >
              Cerrar Visualizador (X)
            </button>
            <img src={selectedReceipt} alt="Comprobante de Pago" className="w-full h-auto max-h-[85vh] object-contain rounded-xl border border-white/10" />
          </div>
        </div>
      )}
    </div>
  );
}
