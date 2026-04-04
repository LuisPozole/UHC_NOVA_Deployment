import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import InteractiveGridBackground from '@/components/lightswind/interactive-grid-background';
import FloatInput from '@/components/ui/FloatInput';
import { sileo } from 'sileo';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setSuccess('');
    
    if (password !== confirmPassword) {
      sileo.error('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al restablecer la contraseña');
      
      sileo.success('Contraseña actualizada con éxito. Redirigiendo...');
      setSuccess('Contraseña actualizada con éxito. Redirigiendo...');
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      sileo.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;600;700&family=Space+Mono:wght@400;700&display=swap');
        .lbtn { transition:all .3s cubic-bezier(.4,0,.2,1); }
        .lbtn:not(:disabled):hover { background: linear-gradient(135deg,#b478ff,#2F4BC0) !important; box-shadow: 0 0 50px rgba(180,120,255,.45) !important; transform: translateY(-1px); }
        .lbtn:not(:disabled):active { transform:translateY(0) scale(.98); }
        .lbtn:disabled { opacity:.55; cursor:not-allowed; }
        .nova-lnk { transition:color .2s; }
        .nova-lnk:hover { color:#b478ff !important; }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes errSlide { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
      
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'rgb(4,3,14)' }} />
      <div className="dark" style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        <InteractiveGridBackground gridSize={44} gridColor="#1e1040" darkGridColor="#1e1040" effectColor="rgba(180,120,255,0.0)" darkEffectColor="rgba(180,120,255,0.55)" trailLength={6} glowRadius={32} showFade fadeIntensity={18} idleRandomCount={4} idleSpeed={0.15}/>
      </div>

      <div style={{ position:'fixed', inset:0, zIndex:10, display:'flex', fontFamily:"'Barlow', sans-serif", color:'#fff', alignItems:'center', justifyContent:'center', padding:'1rem', overflowY:'auto', WebkitOverflowScrolling:'touch' }}>
        <div style={{
          width: '100%', maxWidth: 480, position: 'relative', borderRadius: 16, padding: 'clamp(1.5rem, 4vw, 2.5rem)',
          background: 'rgba(4,3,14,0.75)', backdropFilter: 'blur(20px)', border: '1px solid rgba(120,80,200,0.25)',
          opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(24px)',
          transition: 'opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1)',
        }}>
          {[
            {top:0,left:0,width:'38px',height:'1px',background:'linear-gradient(90deg,#b478ff,transparent)'},
            {top:0,left:0,width:'1px', height:'38px',background:'linear-gradient(180deg,#b478ff,transparent)'},
            {bottom:0,right:0,width:'38px',height:'1px',background:'linear-gradient(270deg,#2F4BC0,transparent)'},
            {bottom:0,right:0,width:'1px', height:'38px',background:'linear-gradient(0deg,#2F4BC0,transparent)'},
          ].map((s,i) => <div key={i} style={{position:'absolute',...s}}/>)}

          <div style={{marginBottom:'2rem', textAlign:'center'}}>
            <p style={{ fontFamily:"'Space Mono',monospace", fontSize:'10px', letterSpacing:'0.25em', textTransform:'uppercase', color:'rgba(180,120,255,0.8)', marginBottom:'0.5rem' }}>◆ &nbsp;NUEVA CLAVE</p>
            <h1 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'2.2rem', letterSpacing:'0.05em', color:'#fff', margin:0, lineHeight:1.1 }}>Actualiza tus Credenciales</h1>
          </div>

          {success && (
            <div style={{ marginBottom:'1.5rem', padding:'0.75rem 1rem', background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.25)', borderRadius:10, display:'flex', alignItems:'center', gap:'0.6rem', animation:'errSlide .3s ease both' }}>
              <div style={{width:6,height:6,borderRadius:'50%',background:'#22c55e',flexShrink:0}}/>
              <span style={{fontSize:'12px',color:'rgba(34,197,94,0.9)',fontFamily:"'Space Mono',monospace"}}>{success}</span>
            </div>
          )}

          {!success && (
            <form onSubmit={handleSubmit}>
              <div style={{display:'flex',flexDirection:'column',gap:'1.6rem',marginBottom:'2rem'}}>
                <FloatInput id="password" type="password" label="Nueva Contraseña" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="new-password"/>
                <FloatInput id="confirmPassword" type="password" label="Confirmar Contraseña" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required autoComplete="new-password"/>
              </div>
              <button type="submit" disabled={loading} className="lbtn" style={{
                width:'100%', padding:'1rem', background:'rgba(120,80,200,0.15)', border:'1px solid rgba(180,120,255,0.4)', borderRadius:12, color:'#fff', cursor:'pointer', fontFamily:"'Space Mono',monospace", fontSize:'11px', letterSpacing:'0.2em', textTransform:'uppercase', fontWeight:700, display:'flex', alignItems:'center', justifyContent:'center', gap:'0.6rem',
              }}>
                {loading ? <div style={{width:13,height:13,borderRadius:'50%',border:'2px solid rgba(255,255,255,0.18)',borderTopColor:'#b478ff',animation:'spin .7s linear infinite'}}/> : 'Actualizar Clave \u00a0→'}
              </button>
            </form>
          )}

          <div style={{display:'flex',alignItems:'center',gap:'1rem',margin:'1.8rem 0'}}>
            <div style={{flex:1,height:'1px',background:'rgba(120,80,200,0.2)'}}/><span style={{fontSize:'10px',color:'rgba(255,255,255,0.2)',fontFamily:"'Space Mono',monospace"}}>◆</span><div style={{flex:1,height:'1px',background:'rgba(120,80,200,0.2)'}}/>
          </div>

          <p style={{ textAlign:'center', fontSize:'11px', margin:0, color:'rgba(255,255,255,0.28)', fontFamily:"'Space Mono',monospace", letterSpacing:'0.08em' }}>
            <Link to="/login" className="nova-lnk" style={{ color:'rgba(180,120,255,0.85)', textDecoration:'none', fontWeight:700 }}>Ir al inicio de sesión</Link>
          </p>
        </div>
      </div>
    </>
  );
}
