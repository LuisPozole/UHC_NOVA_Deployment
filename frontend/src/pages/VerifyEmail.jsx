import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import InteractiveGridBackground from '@/components/lightswind/interactive-grid-background';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('Verificando tu conexión con el Nexo...');

  useEffect(() => {
    const verifyToken = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/auth/verify/${token}`);
        const data = await res.json();
        if (res.ok) {
          setStatus('success');
          setMessage('¡Leyenda aceptada! Tu cuenta ha sido verificada.');
        } else {
          setStatus('error');
          setMessage(data.error || 'Señal corrupta. El enlace es inválido o ha expirado.');
        }
      } catch (err) {
        setStatus('error');
        setMessage('Error de comunicación con el servidor.');
      }
    };
    verifyToken();
  }, [token]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@300;400;600;700&family=Space+Mono:wght@400;700&display=swap');
        .lbtn { transition:all .3s cubic-bezier(.4,0,.2,1); }
        .lbtn:hover { background: linear-gradient(135deg,#b478ff,#2F4BC0) !important; box-shadow: 0 0 50px rgba(180,120,255,.45) !important; transform: translateY(-1px); }
        @keyframes pulseGlow { 0%,100%{opacity:0.6; transform:scale(1);} 50%{opacity:1; transform:scale(1.05);} }
      `}</style>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'rgb(4,3,14)' }} />
      <div className="dark" style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        <InteractiveGridBackground gridSize={44} gridColor="#1e1040" darkGridColor="#1e1040" effectColor="rgba(180,120,255,0.0)" darkEffectColor="rgba(180,120,255,0.55)" trailLength={6} glowRadius={32} showFade fadeIntensity={18} idleRandomCount={4} idleSpeed={0.15}/>
      </div>
      
      <div style={{ position:'fixed', inset:0, zIndex:10, display:'flex', alignItems:'center', justifyContent:'center', padding:'2rem' }}>
        <div style={{
          position:'relative', width:'100%', maxWidth:500, padding:'3rem', borderRadius:20,
          background:'rgba(4,3,14,0.75)', backdropFilter:'blur(20px)', border:'1px solid rgba(120,80,200,0.25)',
          textAlign:'center'
        }}>
          {status === 'loading' && (
            <div style={{ width:40, height:40, borderRadius:'50%', border:'3px solid rgba(255,255,255,0.1)', borderTopColor:'#b478ff', animation:'spin 1s linear infinite', margin:'0 auto 2rem' }}/>
          )}
          {status === 'success' && (
            <div style={{ width:60, height:60, borderRadius:'50%', background:'linear-gradient(135deg,#b478ff,#2F4BC0)', margin:'0 auto 2rem', display:'flex', alignItems:'center', justifyContent:'center', animation:'pulseGlow 2s infinite' }}>
              <span style={{ fontSize:30 }}>✓</span>
            </div>
          )}
          {status === 'error' && (
            <div style={{ width:60, height:60, borderRadius:'50%', background:'rgba(239,68,68,0.2)', border:'2px solid rgba(239,68,68,0.5)', margin:'0 auto 2rem', display:'flex', alignItems:'center', justifyContent:'center', color:'#ef4444' }}>
              <span style={{ fontSize:30 }}>×</span>
            </div>
          )}

          <h2 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'2.5em', margin:0, color:'#fff', letterSpacing:'2px' }}>VERIFICACIÓN DEL NEXO</h2>
          <p style={{ fontFamily:"'Space Mono',monospace", fontSize:'13px', color:'rgba(255,255,255,0.6)', marginTop:'1rem', marginBottom:'2rem' }}>{message}</p>
          
          {(status === 'success' || status === 'error') && (
            <Link to="/login" style={{ textDecoration:'none' }}>
              <button className="lbtn" style={{
                padding:'1rem 2.5rem', background:'rgba(120,80,200,0.15)', border:'1px solid rgba(180,120,255,0.4)',
                borderRadius:12, color:'#fff', cursor:'pointer', fontFamily:"'Space Mono',monospace", fontSize:'12px',
                letterSpacing:'0.2em', textTransform:'uppercase', fontWeight:700,
              }}>Volver a la base</button>
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
