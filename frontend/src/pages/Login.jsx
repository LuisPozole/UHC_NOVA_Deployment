import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import InteractiveGridBackground from '@/components/lightswind/interactive-grid-background';
import { sileo } from 'sileo';

function FloatInput({ id, type = 'text', label, value, onChange, required, autoComplete }) {
  const [focused, setFocused] = useState(false);
  const active = focused || value.length > 0;

  return (
    <div style={{ position: 'relative', paddingTop: '1.1rem' }}>
      <label htmlFor={id} style={{
        position: 'absolute', left: '1rem',
        top: active ? '0px' : '1.85rem',
        fontSize: active ? '10px' : '13px',
        color: active
          ? focused ? 'rgba(180,120,255,0.95)' : 'rgba(255,255,255,0.45)'
          : 'rgba(255,255,255,0.32)',
        letterSpacing: active ? '0.14em' : '0.04em',
        textTransform: 'uppercase', fontWeight: 700,
        fontFamily: "'Space Mono', monospace",
        pointerEvents: 'none',
        transition: 'all 0.22s cubic-bezier(.4,0,.2,1)', zIndex: 1,
      }}>
        {label}
      </label>

      <input
        id={id} type={type} required={required}
        autoComplete={autoComplete} value={value}
        onFocus={() => setFocused(true)}
        onBlur={()  => setFocused(false)}
        onChange={onChange}
        style={{
          width: '100%', boxSizing: 'border-box',
          background: focused ? 'rgba(180,120,255,0.05)' : 'rgba(255,255,255,0.03)',
          border: 'none',
          borderBottom: `1.5px solid ${focused ? 'rgba(180,120,255,0.75)' : 'rgba(255,255,255,0.13)'}`,
          borderRadius: 0, padding: '0.85rem 1rem 0.6rem',
          color: '#fff', fontSize: '14px',
          fontFamily: "'Barlow', sans-serif",
          outline: 'none', transition: 'all 0.25s ease',
          caretColor: '#b478ff',
        }}
      />
      <div style={{
        position: 'absolute', bottom: 0, left: '50%',
        width: focused ? '100%' : '0%', height: '1.5px',
        background: 'linear-gradient(90deg, transparent, #b478ff, #2F4BC0, transparent)',
        transform: 'translateX(-50%)',
        transition: 'width 0.35s cubic-bezier(.4,0,.2,1)',
        pointerEvents: 'none',
      }} />
    </div>
  );
}

/* ─────────────────────────────────────────
   LOGIN
   ───────────────────────────────────────── */
export default function Login() {
  const navigate = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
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
      const res  = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Credenciales inválidas');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      sileo.error({ title: "Fallo en el Acceso", description: err.message });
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

        input:-webkit-autofill,
        input:-webkit-autofill:focus {
          -webkit-text-fill-color:#fff;
          -webkit-box-shadow:0 0 0 1000px rgba(4,3,14,.97) inset;
          caret-color:#b478ff;
        }

        @media(min-width:1024px){
          .left-panel { display:flex !important; }
          .mob-logo   { display:none  !important; }
        }
      `}</style>

      {/* fondo base oscuro */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'rgb(4,3,14)' }} />

      {/* grid interactivo — clase dark forzada para que use darkGridColor */}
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

      {/* layout principal */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 10,
        display: 'flex',
        fontFamily: "'Barlow', sans-serif", color: '#fff',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
      }}>

        {/* Panel izquierdo — desktop */}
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
            UHC<br/>NOVA
          </div>

          <p style={{
            fontFamily: "'Space Mono', monospace",
            fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.28)', lineHeight: 2.1, maxWidth: 260,
            borderLeft: '2px solid rgba(180,120,255,0.4)', paddingLeft: '1rem',
          }}>
            "Solo los más fuertes<br/>sobreviven la nova."
          </p>

          {/* Constelación decorativa */}
          <div style={{ position: 'relative', marginTop: '3rem', width: 100, height: 80, opacity: .4 }}>
            {[[0,0],[45,-18],[82,14],[52,44],[8,52]].map(([x,y],i) => (
              <div key={i} style={{
                position:'absolute', left:x, top:y,
                width:i===2?5:2.5, height:i===2?5:2.5,
                borderRadius:'50%',
                background: i===2 ? '#b478ff' : 'rgba(255,255,255,0.7)',
                boxShadow: i===2 ? '0 0 8px #b478ff' : 'none',
              }}/>
            ))}
            <svg style={{position:'absolute',inset:0,overflow:'visible'}} width="100" height="80">
              {[[0,0,45,-18],[45,-18,82,14],[82,14,52,44],[52,44,8,52]].map(([x1,y1,x2,y2],i) => (
                <line key={i} x1={x1+1} y1={y1+1} x2={x2+1} y2={y2+1}
                  stroke="rgba(180,120,255,0.22)" strokeWidth="0.8"/>
              ))}
            </svg>
          </div>
        </div>

        {/* Panel derecho — form */}
        <div style={{
          width: '100%', maxWidth: 520,
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          padding: 'clamp(1.5rem,5vw,4rem)',
          overflowY: 'auto',
          margin: '0 auto',
        }}>

          {/* Logo mobile */}
          <div className="mob-logo" style={{
            fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.6rem',
            letterSpacing: '0.15em', marginBottom: '2rem',
            background: 'linear-gradient(135deg,#b478ff,#2F4BC0)',
            WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text',
          }}>
            UHC NOVA
          </div>

          {/* ── Card ── */}
          <div style={{
            position: 'relative', borderRadius: 16, padding: 'clamp(1.5rem, 4vw, 2.5rem)',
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

            {/* Heading */}
            <div style={{marginBottom:'2rem'}}>
              <p style={{
                fontFamily:"'Space Mono',monospace", fontSize:'10px',
                letterSpacing:'0.25em', textTransform:'uppercase',
                color:'rgba(180,120,255,0.8)', marginBottom:'0.5rem',
              }}>◆ &nbsp;Acceso al Nexo</p>
              <h1 style={{
                fontFamily:"'Bebas Neue',sans-serif", fontSize:'2.2rem',
                letterSpacing:'0.05em', color:'#fff', margin:0, lineHeight:1.1,
              }}>Bienvenido de vuelta</h1>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div style={{display:'flex',flexDirection:'column',gap:'1.6rem',marginBottom:'2rem'}}>
                <FloatInput id="email" type="email" label="Correo Electrónico"
                  value={email} onChange={e=>setEmail(e.target.value)}
                  required autoComplete="email"/>
                <FloatInput id="password" type="password" label="Contraseña"
                  value={password} onChange={e=>setPassword(e.target.value)}
                  required autoComplete="current-password"/>
              </div>

              <div style={{textAlign:'right',marginTop:'-0.8rem',marginBottom:'1.8rem'}}>
                <Link to="/forgot-password" className="nova-lnk" style={{
                  fontSize:'11px', color:'rgba(255,255,255,0.28)',
                  fontFamily:"'Space Mono',monospace", textDecoration:'none', letterSpacing:'0.08em',
                }}>¿Olvidaste tu contraseña?</Link>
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
                  <>
                    <div style={{
                      width:13,height:13,borderRadius:'50%',
                      border:'2px solid rgba(255,255,255,0.18)',
                      borderTopColor:'#b478ff',
                      animation:'spin .7s linear infinite',
                    }}/>
                    Autenticando…
                  </>
                ) : 'Acceder al Nexo \u00a0→'}
              </button>
            </form>

            {/* Divider */}
            <div style={{display:'flex',alignItems:'center',gap:'1rem',margin:'1.8rem 0'}}>
              <div style={{flex:1,height:'1px',background:'rgba(120,80,200,0.2)'}}/>
              <span style={{fontSize:'10px',color:'rgba(255,255,255,0.2)',fontFamily:"'Space Mono',monospace"}}>◆</span>
              <div style={{flex:1,height:'1px',background:'rgba(120,80,200,0.2)'}}/>
            </div>

            <p style={{
              textAlign:'center', fontSize:'11px', margin:0,
              color:'rgba(255,255,255,0.28)',
              fontFamily:"'Space Mono',monospace", letterSpacing:'0.08em', marginBottom: '1rem'
            }}>
              ¿Olvidaste tu contraseña?{' '}
              <Link to="/forgot-password" className="nova-lnk" style={{
                color:'rgba(180,120,255,0.85)', textDecoration:'none', fontWeight:700,
              }}>Recupérala aquí</Link>
            </p>

            <p style={{
              textAlign:'center', fontSize:'11px', margin:0,
              color:'rgba(255,255,255,0.28)',
              fontFamily:"'Space Mono',monospace", letterSpacing:'0.08em',
            }}>
              ¿Aún no tienes cuenta?{' '}
              <Link to="/register" className="nova-lnk" style={{
                color:'rgba(180,120,255,0.85)', textDecoration:'none', fontWeight:700,
              }}>Forjar Leyenda</Link>
            </p>
          </div>

          {/* Status */}
          <div style={{display:'flex',alignItems:'center',gap:'0.5rem',marginTop:'1.5rem',justifyContent:'center'}}>
            <div style={{
              width:6,height:6,borderRadius:'50%',background:'#34d399',
              boxShadow:'0 0 8px rgba(52,211,153,.7)',
              animation:'pulseGreen 2s ease-in-out infinite',
            }}/>
            <span style={{
              fontFamily:"'Space Mono',monospace", fontSize:'9px',
              letterSpacing:'0.2em', textTransform:'uppercase', color:'rgba(255,255,255,0.22)',
            }}>Servers Online · Season 1</span>
          </div>
        </div>
      </div>
    </>
  );
}
