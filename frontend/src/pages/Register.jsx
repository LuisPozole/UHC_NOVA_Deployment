import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import InteractiveGridBackground from '@/components/lightswind/interactive-grid-background';
import FloatInput from '@/components/ui/FloatInput';
import { sileo } from 'sileo';

export default function Register() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [success,  setSuccess]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [mounted,  setMounted]  = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error en el registro');
      
      sileo.success("¡Cuenta forjada! Revisa tu correo electrónico.");
      setSuccess(true);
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

        @keyframes logoGlow   { 0%,100%{text-shadow:0 0 40px rgba(180,120,255,.4),0 0 80px rgba(47,75,192,.2)} 50%{text-shadow:0 0 70px rgba(180,120,255,.7),0 0 120px rgba(47,75,192,.35)} }
        @keyframes pulseGreen { 0%,100%{opacity:.7} 50%{opacity:1} }
        @keyframes spin       { to{transform:rotate(360deg)} }
        @keyframes errSlide   { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }

        .lbtn { transition:all .3s cubic-bezier(.4,0,.2,1); }
        .lbtn:not(:disabled):hover {
          background: linear-gradient(135deg,#b478ff,#2F4BC0) !important;
          box-shadow: 0 0 50px rgba(180,120,255,.45) !important;
          transform: translateY(-1px);
        }
        .lbtn:not(:disabled):active { transform:translateY(0) scale(.98); }
        .lbtn:disabled { opacity:.55; cursor:not-allowed; }

        .nova-lnk { transition:color .2s; }
        .nova-lnk:hover { color:#b478ff !important; }

        @media(min-width:1024px){
          .left-panel { display:flex !important; }
          .mob-logo   { display:none  !important; }
        }
      `}</style>

      {/* Fondo base */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'rgb(4,3,14)' }} />

      {/* Grid Interactivo */}
      <div className="dark" style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }}>
        <InteractiveGridBackground
          gridSize={44}
          gridColor="#1e1040"
          darkGridColor="#1e1040"
          effectColor="rgba(180,120,255,0.0)"
          darkEffectColor="rgba(180,120,255,0.55)"
          trailLength={6}
          glow={true}
          glowRadius={32}
          showFade={true}
          fadeIntensity={18}
          idleRandomCount={4}
          idleSpeed={0.15}
        />
      </div>

      <div style={{
        position: 'fixed', inset: 0, zIndex: 10,
        display: 'flex', fontFamily: "'Barlow', sans-serif", color: '#fff',
      }}>

        {/* Panel izquierdo — Branding */}
        <div className="left-panel" style={{
          flex: 1, display: 'none',
          flexDirection: 'column', justifyContent: 'center',
          alignItems: 'flex-start', padding: '4rem',
          borderRight: '1px solid rgba(120,80,200,0.15)',
        }}>
          <div style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: '6.5rem', lineHeight: 0.88, marginBottom: '2rem',
            background: 'linear-gradient(135deg,#fff 0%,#b478ff 45%,#2F4BC0 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            animation: 'logoGlow 4s ease-in-out infinite',
          }}>
            NUEVA<br/>LEYENDA
          </div>

          <p style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.28)', lineHeight: 2.1, maxWidth: 260,
            borderLeft: '2px solid rgba(180,120,255,0.4)', paddingLeft: '1rem',
          }}>
            "Forja tu destino entre las estrellas del Nexo."
          </p>
        </div>

        {/* Panel derecho — Registro */}
        <div style={{
          width: '100%', maxWidth: 520,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: 'clamp(2rem,5vw,4rem)',
          overflowY: 'auto',
        }}>

          <div className="mob-logo" style={{
            fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.6rem',
            letterSpacing: '0.15em', marginBottom: '2rem',
            background: 'linear-gradient(135deg,#b478ff,#2F4BC0)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
          }}>
            UHC NOVA
          </div>

          <div style={{
            position: 'relative', borderRadius: 20, padding: '2.5rem',
            background: 'rgba(4,3,14,0.75)',
            backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(120,80,200,0.25)',
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(24px)',
            transition: 'opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1)',
          }}>

            {/* Esquinas HUD */}
            {[
              {top:0,left:0,width:'38px',height:'1px',background:'linear-gradient(90deg,#b478ff,transparent)'},
              {top:0,left:0,width:'1px', height:'38px',background:'linear-gradient(180deg,#b478ff,transparent)'},
              {bottom:0,right:0,width:'38px',height:'1px',background:'linear-gradient(270deg,#2F4BC0,transparent)'},
              {bottom:0,right:0,width:'1px', height:'38px',background:'linear-gradient(0deg,#2F4BC0,transparent)'},
            ].map((s,i) => (
              <div key={i} style={{position:'absolute',...s}}/>
            ))}

            <div style={{marginBottom:'2rem'}}>
              <p style={{
                fontFamily:"'Space Mono',monospace", fontSize:'10px',
                letterSpacing:'0.25em', textTransform:'uppercase',
                color:'rgba(180,120,255,0.8)', marginBottom:'0.5rem',
              }}>◆ &nbsp;Registro de Recluta</p>
              <h1 style={{
                fontFamily:"'Bebas Neue',sans-serif", fontSize:'2.2rem',
                letterSpacing:'0.05em', color:'#fff', margin:0, lineHeight:1.1,
              }}>Únete a la Nova</h1>
            </div>

            {success ? (
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ width:60, height:60, borderRadius:'50%', background:'linear-gradient(135deg,#b478ff,#2F4BC0)', margin:'0 auto 2rem', display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:30 }}>
                  ✓
                </div>
                <h2 style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:'2rem', letterSpacing:'0.05em', color:'#fff', margin:0, lineHeight:1.1, marginBottom: '1rem' }}>REVISA TU CORREO</h2>
                <p style={{ fontFamily:"'Space Mono',monospace", fontSize:'12px', color:'rgba(255,255,255,0.7)' }}>
                  Hemos enviado un enlace de confirmación a:<br/><strong style={{color:'#b478ff'}}>{email}</strong>
                </p>
                <p style={{ fontFamily:"'Space Mono',monospace", fontSize:'11px', color:'rgba(255,255,255,0.4)', marginTop: '1rem' }}>
                  Abre el enlace para verificar tu cuenta y poder ingresar al Nexo.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div style={{display:'flex',flexDirection:'column',gap:'1.6rem',marginBottom:'2rem'}}>
                  <FloatInput id="username" label="Nombre de Jugador"
                    value={username} onChange={e=>setUsername(e.target.value)}
                    required autoComplete="username"/>
                    
                  <FloatInput id="email" type="email" label="Correo Electrónico"
                    value={email} onChange={e=>setEmail(e.target.value)}
                    required autoComplete="email"/>
                    
                  <FloatInput id="password" type="password" label="Contraseña"
                    value={password} onChange={e=>setPassword(e.target.value)}
                    required autoComplete="new-password"/>
                </div>

                <button type="submit" disabled={loading} className="lbtn" style={{
                  width:'100%', padding:'1rem',
                  background:'rgba(120,80,200,0.15)',
                  border:'1px solid rgba(180,120,255,0.4)', borderRadius:12,
                  color:'#fff', cursor:'pointer',
                  fontFamily:"'Space Mono',monospace",
                  fontSize:'11px', letterSpacing:'0.2em', textTransform:'uppercase', fontWeight:700,
                  display:'flex', alignItems:'center', justifyContent:'center', gap:'0.6rem',
                }}>
                  {loading ? (
                    <div style={{
                      width:13,height:13,borderRadius:'50%',
                      border:'2px solid rgba(255,255,255,0.18)',
                      borderTopColor:'#b478ff',
                      animation:'spin .7s linear infinite',
                    }}/>
                  ) : 'Forjar Cuenta \u00a0→'}
                </button>
              </form>
            )}

            <div style={{display:'flex',alignItems:'center',gap:'1rem',margin:'1.8rem 0'}}>
              <div style={{flex:1,height:'1px',background:'rgba(120,80,200,0.2)'}}/>
              <span style={{fontSize:'10px',color:'rgba(255,255,255,0.2)',fontFamily:"'Space Mono',monospace"}}>◆</span>
              <div style={{flex:1,height:'1px',background:'rgba(120,80,200,0.2)'}}/>
            </div>

            <p style={{
              textAlign:'center', fontSize:'11px', margin:0,
              color:'rgba(255,255,255,0.28)',
              fontFamily:"'Space Mono',monospace", letterSpacing:'0.08em',
            }}>
              ¿Ya eres veterano?{' '}
              <Link to="/login" className="nova-lnk" style={{
                color:'rgba(180,120,255,0.85)', textDecoration:'none', fontWeight:700,
              }}>Entrar al nexo</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}