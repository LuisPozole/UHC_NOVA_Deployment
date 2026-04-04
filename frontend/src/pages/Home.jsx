import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Shield, Trophy, Users, Swords, ChevronDown, Zap, Star, Menu, X, ChevronUp, Play, Activity, ArrowRight, Crown, Award, Info } from 'lucide-react';

/* ─── Floating Lines Background ─── */
import FloatingLines from "@/components/FloatingLines";

/* Definimos los colores AFUERA del componente para evitar que React reinicie la animación */
const FLOATING_LINES_COLORS = ["#E945F5", "#2F4BC0", "#ffffff"];

/* ─── Navbar Interactiva ─── */
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#05060A]/80 backdrop-blur-xl border-b border-white/5 py-3 md:py-4 shadow-2xl' : 'bg-transparent py-4 md:py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer group pointer-events-auto">
          <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-[#E945F5] to-[#2F4BC0] group-hover:shadow-[0_0_20px_rgba(233,69,245,0.6)] transition-all duration-300">
            <Star size={16} className="text-white" />
          </div>
          <span className="nova-title text-xl md:text-2xl tracking-widest text-white group-hover:text-[#E945F5] transition-colors">NOVA</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 nova-mono text-sm tracking-widest uppercase text-white/50 pointer-events-auto">
          <a href="#features" className="hover:text-white transition-colors">Mecánicas</a>
          <a href="#prizes" className="hover:text-amber-400 transition-colors">Premios</a>
          <a href="#timeline" className="hover:text-white transition-colors">Fases</a>
          <div className="w-px h-4 bg-white/20"></div>
          <Link to="/register" className="relative group px-6 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-[#E945F5]/50 text-white transition-all overflow-hidden flex items-center gap-2">
            <span className="relative z-10 text-xs font-bold">ENTRAR AL DRAFT</span>
            <ArrowRight size={14} className="relative z-10 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <button className="md:hidden text-white/70 hover:text-white transition-colors pointer-events-auto p-2" onClick={() => setMobileMenu(!mobileMenu)}>
          {mobileMenu ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </nav>

    {/* Mobile Menu Overlay */}
    {mobileMenu && (
      <div className="fixed inset-0 z-[60] bg-[#05060A]/95 backdrop-blur-2xl flex flex-col items-center justify-center gap-8 animate-[fadeUp_0.2s_ease-out] pointer-events-auto">
        <button className="absolute top-4 right-4 text-white/70 hover:text-white p-2" onClick={() => setMobileMenu(false)}>
          <X size={28} />
        </button>
        <a href="#features" onClick={() => setMobileMenu(false)} className="nova-mono text-xl tracking-widest uppercase text-white/70 hover:text-white transition-colors">Mecánicas</a>
        <a href="#prizes" onClick={() => setMobileMenu(false)} className="nova-mono text-xl tracking-widest uppercase text-white/70 hover:text-amber-400 transition-colors">Premios</a>
        <a href="#timeline" onClick={() => setMobileMenu(false)} className="nova-mono text-xl tracking-widest uppercase text-white/70 hover:text-white transition-colors">Fases</a>
        <div className="w-24 h-px bg-white/10" />
        <Link to="/register" onClick={() => setMobileMenu(false)} className="px-8 py-3 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-[#E945F5]/50 text-white transition-all flex items-center gap-2 nova-mono text-sm tracking-widest uppercase">
          ENTRAR AL DRAFT <ArrowRight size={14} />
        </Link>
      </div>
    )}
    </>
  );
}

/* ─── Particle field canvas ─── */
function StarField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);

    const STAR_COUNT = window.innerWidth < 768 ? 40 : 100;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.2,
      alpha: Math.random(),
      speed: Math.random() * 0.002 + 0.0005,
      hue: Math.random() > 0.85 ? 280 + Math.random() * 80 : 0,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(s => {
        s.alpha += s.speed;
        if (s.alpha > 1) { s.alpha = 0; s.x = Math.random() * canvas.width; s.y = Math.random() * canvas.height; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.hue ? `hsla(${s.hue}, 80%, 75%, ${s.alpha})` : `rgba(255,255,255,${s.alpha})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: 0.5 }} />;
}

/* ─── Animated counter ─── */
function Counter({ to, suffix = '' }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      let start = null;
      const dur = 2000;
      const step = ts => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / dur, 1);
        const easeOut = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        setVal(Math.floor(easeOut * to));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ─── Botones Modernos ─── */
function Btn({ to, children, variant = 'primary', icon }) {
  const base = 'relative inline-flex items-center justify-center gap-2 md:gap-3 px-6 md:px-8 py-3 md:py-4 rounded-full font-bold text-xs md:text-sm tracking-widest uppercase transition-all duration-500 overflow-hidden group pointer-events-auto';
  
  if (variant === 'primary') {
    return (
      <Link to={to} className={`${base} bg-white text-[#05060A] hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)]`}>
        {icon && <span className="group-hover:rotate-12 transition-transform">{icon}</span>}
        <span className="relative z-10">{children}</span>
      </Link>
    );
  }
  
  return (
    <Link to={to} className={`${base} bg-[#080a14]/50 border border-white/10 text-white hover:bg-white/5 hover:border-white/30 backdrop-blur-md`}>
      {icon && <span className="text-white/50 group-hover:text-white transition-colors">{icon}</span>}
      <span className="relative z-10">{children}</span>
    </Link>
  );
}

/* ─── Live Activity Ticker ─── */
function LiveTicker() {
  const messages = ["ToXic_Boy se ha unido", "Equipo 'Los Titanes' registrado", "Quedan 12 cupos", "Fase de Draft a punto de iniciar"];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIdx((prev) => (prev + 1) % messages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="flex items-center gap-2 md:gap-3 bg-white/5 border border-white/10 rounded-full px-3 md:px-4 py-1.5 backdrop-blur-sm w-max max-w-[90vw] mx-auto mb-6 md:mb-8 pointer-events-auto">
      <div className="flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500/20 shrink-0">
        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
      </div>
      <span className="text-[10px] md:text-xs font-mono text-white/60 tracking-wider overflow-hidden whitespace-nowrap text-ellipsis" style={{ maxWidth: '220px' }}>
        <span key={idx} className="inline-block animate-[fadeUp_0.3s_ease-out]">{messages[idx]}</span>
      </span>
    </div>
  );
}

/* ─── Countdown Timer Component ─── */
function CountdownTimer() {
  const calculateTimeLeft = () => {
    // Configura aquí la fecha de inicio del torneo
    const difference = +new Date("2026-04-26T16:00:00") - +new Date();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        Días: Math.floor(difference / (1000 * 60 * 60 * 24)),
        Hrs: Math.floor((difference / (1000 * 60 * 60)) % 24),
        Min: Math.floor((difference / 1000 / 60) % 60),
        Seg: Math.floor((difference / 1000) % 60)
      };
    } else {
      timeLeft = { Días: 0, Hrs: 0, Min: 0, Seg: 0 };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearTimeout(timer);
  });

  return (
    <div className="flex gap-2 sm:gap-3 md:gap-4 justify-center pointer-events-auto mt-6 md:mt-8 mb-8 md:mb-12 flex-wrap">
      {Object.keys(timeLeft).map((interval, i) => (
        <div key={i} className="flex flex-col items-center glass-panel px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl border border-white/10 min-w-[60px] sm:min-w-[72px] md:min-w-[80px]">
          <span className="text-xl sm:text-2xl md:text-3xl font-bold font-sans text-white tracking-tighter">
            {timeLeft[interval].toString().padStart(2, '0')}
          </span>
          <span className="text-[8px] sm:text-[9px] md:text-[10px] uppercase tracking-widest text-white/50 font-mono mt-0.5 sm:mt-1">
            {interval}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ─── Bento Box Card ─── */
function BentoCard({ title, desc, icon, className, color = "blue", large = false }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const gradients = {
    blue: "rgba(47,75,192,0.15)",
    pink: "rgba(233,69,245,0.15)",
    emerald: "rgba(52,211,153,0.15)",
    amber: "rgba(251,191,36,0.15)"
  };

  return (
    <div 
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`relative rounded-3xl overflow-hidden bg-[#0a0c1a]/80 border border-white/5 backdrop-blur-md transition-all duration-500 hover:border-white/20 group pointer-events-auto ${className}`}
    >
      <div 
        className="absolute pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, ${gradients[color]}, transparent 40%)`,
          inset: 0,
          opacity: isHovered ? 1 : 0
        }}
      />
      
      <div className={`relative z-10 p-5 md:p-8 flex flex-col ${large ? 'h-full justify-between' : 'gap-4 md:gap-6'}`}>
        <div className={`p-3 md:p-4 rounded-xl md:rounded-2xl bg-white/5 border border-white/10 w-max group-hover:scale-110 transition-transform duration-500 shadow-lg`}>
          {icon}
        </div>
        <div>
          <h3 className="text-xl md:text-2xl font-bold font-sans text-white mb-2 tracking-tight">{title}</h3>
          <p className="text-white/50 text-xs md:text-sm leading-relaxed font-sans">{desc}</p>
        </div>
      </div>
    </div>
  );
}

/* ─── Timeline item ─── */
function TimelineItem({ phase, title, desc, active }) {
  return (
    <div className={`relative flex gap-4 md:gap-8 group pointer-events-auto ${active ? '' : 'opacity-50 hover:opacity-100 transition-opacity duration-500'}`}>
      <div className="flex flex-col items-center">
        <div className={`w-10 h-10 md:w-14 md:h-14 rounded-full flex items-center justify-center font-bold text-xs md:text-sm border transition-all duration-500 shrink-0 nova-mono
          ${active ? 'bg-white text-black border-white shadow-[0_0_30px_rgba(255,255,255,0.3)]' : 'bg-[#080a14] text-white/50 border-white/10 group-hover:border-white/30'}`}>
          {phase}
        </div>
        <div className="w-[1px] flex-1 bg-gradient-to-b from-white/20 to-transparent mt-3 md:mt-4 mb-2 group-hover:from-white/40 transition-colors" />
      </div>
      <div className="pb-8 md:pb-14 pt-1 md:pt-2">
        <p className="nova-mono text-[10px] md:text-xs tracking-widest uppercase text-emerald-400 mb-2 md:mb-3">{active ? '● EN CURSO' : '● PRÓXIMAMENTE'}</p>
        <h4 className="text-xl md:text-3xl font-bold font-sans text-white mb-2 md:mb-3 tracking-tight">{title}</h4>
        <p className="text-white/50 text-sm md:text-base leading-relaxed font-sans max-w-md">{desc}</p>
      </div>
    </div>
  );
}

/* ─── FAQ Accordion ─── */
function FAQItem({ question, answer }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="border-b border-white/5 overflow-hidden pointer-events-auto">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full justify-between items-center py-6 text-left focus:outline-none group"
      >
        <h4 className="text-lg font-medium font-sans text-white/80 group-hover:text-white transition-colors">{question}</h4>
        <div className={`p-2 rounded-full bg-white/5 transition-transform duration-300 ${isOpen ? 'rotate-180 bg-white/10' : ''}`}>
          <ChevronDown size={16} className="text-white/50 group-hover:text-white" />
        </div>
      </button>
      <div className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-40 opacity-100 pb-6' : 'max-h-0 opacity-0'}`}>
        <p className="text-white/40 leading-relaxed text-sm font-sans pr-8">{answer}</p>
      </div>
    </div>
  );
}

/* ══════════════ MAIN COMPONENT ══════════════ */
export default function Home() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');

        :root {
          --nova-deep: #05060A; 
        }

        body { background: var(--nova-deep); scroll-behavior: smooth; font-family: 'Inter', sans-serif; }

        .nova-title { font-family: 'Bebas Neue', sans-serif; letter-spacing: 0.05em; }
        .nova-mono  { font-family: 'Space Mono', monospace; }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .fade-up { animation: fadeUp 1s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
        .delay-1 { animation-delay: 0.1s; }
        .delay-2 { animation-delay: 0.2s; }
        .delay-3 { animation-delay: 0.3s; }
        .delay-4 { animation-delay: 0.4s; }

        .text-nova-gradient {
          background: linear-gradient(180deg, #FFFFFF 0%, rgba(255, 255, 255, 0.5) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .glass-panel {
          background: rgba(10, 12, 26, 0.4);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .content-layer {
          pointer-events: none;
        }
        .content-layer > *, .content-layer a, .content-layer button {
          pointer-events: auto;
        }
      `}</style>

      <div className="relative min-h-screen overflow-x-hidden selection:bg-[#E945F5]/30 selection:text-white content-layer" style={{ background: 'transparent', color: '#fff' }}>
        
        <Navbar />
        
        {/* FONDO INTERACTIVO GLOBAL */}
        <div style={{ position: 'fixed', inset: 0, zIndex: -1 }}>
          <FloatingLines 
            linesGradient={FLOATING_LINES_COLORS} 
            enabledWaves={["top", "middle", "bottom"]}
            lineCount={5}
            lineDistance={5}
            bendRadius={4.5}
            bendStrength={1}
            interactive={true}
            parallax={true}
            animationSpeed={1}
          />
        </div>

        <StarField />

        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-[#E945F5]/10 blur-[120px] rounded-full pointer-events-none z-[-1]" />

        {/* ══════════════ HERO ══════════════ */}
        <section className="relative flex flex-col items-center justify-center min-h-screen text-center px-4 md:px-6 pt-24 md:pt-32 pb-12 md:pb-20 border-b border-white/5" style={{ zIndex: 2 }}>
          
          <div className="relative z-10 flex flex-col items-center w-full">
            <div className="fade-up">
              <LiveTicker />
            </div>

            <h1 className="nova-title fade-up delay-1 leading-[0.85] mb-4 pointer-events-auto"
              style={{ fontSize: 'clamp(3.5rem, 15vw, 14rem)', textShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
              <span className="text-nova-gradient">UHC</span> NOVA
            </h1>

            <p className="fade-up delay-2 text-white/50 max-w-2xl mx-auto leading-relaxed text-sm md:text-lg font-light pointer-events-auto px-2">
              El torneo de <strong className="text-white font-medium">Ultra Hardcore</strong> definitivo.
              Sobrevive, forja tu equipamiento y demuestra que tu <span className="nova-mono text-[10px] uppercase border border-white/20 px-2 py-0.5 rounded-md ml-1 text-white">TO4</span> domina la arena.
            </p>

            {/* Contador Integrado en el Hero */}
            <div className="fade-up delay-3 w-full">
              <CountdownTimer />
            </div>

            <div className="fade-up delay-3 flex flex-col sm:flex-row gap-3 md:gap-4 justify-center mb-12 md:mb-24 w-full px-4">
              <Btn to="/register" variant="primary" icon={<Zap size={18} />}>
                Únete a la Batalla
              </Btn>
              <Btn to="/trailer" variant="secondary" icon={<Play size={18} />}>
                Ver Tráiler
              </Btn>
            </div>

            <div className="fade-up delay-4 w-full max-w-5xl glass-panel rounded-2xl md:rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl relative overflow-hidden pointer-events-auto mx-auto">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 md:gap-8">
                <div className="flex flex-col items-center text-center">
                  <span className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans text-white mb-1"><Counter to={50} /></span>
                  <span className="text-[10px] md:text-xs tracking-widest uppercase text-white/40 font-semibold">Equipos</span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <span className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans text-white mb-1"><Counter to={200} /></span>
                  <span className="text-[10px] md:text-xs tracking-widest uppercase text-white/40 font-semibold">Jugadores</span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <span className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans text-white mb-1"><Counter to={4} suffix="v4" /></span>
                  <span className="text-[10px] md:text-xs tracking-widest uppercase text-white/40 font-semibold">Formato</span>
                </div>
                <div className="flex flex-col items-center text-center">
                  <span className="text-2xl sm:text-3xl md:text-4xl font-bold font-sans text-white mb-1"><Counter to={1600} suffix="+" /></span>
                  <span className="text-[10px] md:text-xs tracking-widest uppercase text-white/40 font-semibold">Premio (MXN)</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════════ FEATURES (Bento Grid) ══════════════ */}
        <section id="features" className="relative px-4 md:px-6 py-16 md:py-32 max-w-6xl mx-auto" style={{ zIndex: 2 }}>
          <div className="mb-10 md:mb-16 pointer-events-auto">
            <div className="flex items-center gap-3 mb-4">
              <Activity size={18} className="text-[#E945F5]" />
              <p className="nova-mono text-xs md:text-sm tracking-widest text-white/60 uppercase">Mecánicas Base</p>
            </div>
            <h2 className="text-3xl md:text-6xl font-sans font-bold text-white tracking-tight">El entorno es <br/><span className="text-white/40">tu peor enemigo.</span></h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 auto-rows-auto md:auto-rows-[250px]">
            <BentoCard
              className="md:col-span-2 md:row-span-2"
              large={true}
              color="blue"
              icon={<Users className="w-7 md:w-8 h-7 md:h-8 text-blue-400" />}
              title="Formato de Escuadrones TO4"
              desc="La comunicación es la clave de la supervivencia. Recluta a 3 aliados de confianza y regístrate como capitán. Coordinen recursos, compartan armadura y establezcan estrategias de emboscada."
            />
            <BentoCard
              color="pink"
              icon={<Swords className="w-6 h-6 text-[#E945F5]" />}
              title="Sin Regeneración"
              desc="El daño es permanente. Cada golpe cuenta. Sobrevive a base de manzanas doradas."
            />
            <BentoCard
              color="emerald"
              icon={<Shield className="w-6 h-6 text-emerald-400" />}
              title="Colapso del Borde"
              desc="El mundo de 2000x2000 se reducirá implacablemente, forzando el combate a corta distancia."
            />
          </div>
        </section>

        {/* ══════════════ PRIZE POOL (PODIO) ══════════════ */}
        <section id="prizes" className="relative px-4 md:px-6 py-16 md:py-24 max-w-5xl mx-auto pointer-events-auto" style={{ zIndex: 2 }}>
          <div className="text-center mb-12 md:mb-20">
            <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-amber-500/10 mb-4 md:mb-6">
              <Trophy size={28} className="text-amber-400 md:hidden" />
              <Trophy size={32} className="text-amber-400 hidden md:block" />
            </div>
            <h2 className="text-3xl md:text-6xl font-sans font-bold text-white tracking-tight mb-3 md:mb-4">Botín de Guerra</h2>
            <p className="text-white/50 text-sm md:text-lg max-w-xl mx-auto px-2">La gloria es eterna, pero el oro ayuda a forjar tu leyenda. Así se distribuye el tesoro de NOVA.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-end">
            {/* 2do Lugar (Plata) */}
            <div className="glass-panel rounded-2xl md:rounded-3xl p-5 md:p-8 text-center border-t-4 border-slate-400 md:order-1 order-2 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 mx-auto bg-slate-400/10 rounded-full flex items-center justify-center mb-6">
                <Award size={28} className="text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">2do Lugar</h3>
              <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-300 to-slate-500 mb-6">$400 <span className="text-lg font-normal text-slate-400">MXN</span></p>
              <ul className="text-sm text-white/50 space-y-3 text-left bg-black/20 p-4 rounded-xl">
                <li>• Premio en efectivo</li>
                <li>• Rango Gladiador</li>
                <li>• Mención Honorífica</li>
              </ul>
            </div>

            {/* 1er Lugar (Oro) - Más grande y en el centro */}
            <div className="glass-panel rounded-2xl md:rounded-3xl p-6 md:p-10 text-center border-t-4 border-amber-400 transform md:-translate-y-8 md:order-2 order-1 relative shadow-[0_0_50px_rgba(251,191,36,0.15)] hover:md:-translate-y-10 transition-transform duration-300 z-10 bg-[#0a0c1a]/95">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                <div className="bg-amber-400 text-[#05060A] text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full whitespace-nowrap">
                  Campeones Absolutos
                </div>
              </div>
              <div className="w-20 h-20 mx-auto bg-amber-400/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(251,191,36,0.3)]">
                <Crown size={36} className="text-amber-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">1er Lugar</h3>
              <p className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 mb-6">$1000 <span className="text-xl font-normal text-amber-500">MXN</span></p>
              <ul className="text-sm text-white/70 space-y-4 text-left bg-amber-500/5 p-6 rounded-xl border border-amber-500/10">
                <li className="flex items-center gap-2 font-medium"><Star size={14} className="text-amber-400"/> Premio mayor en efectivo</li>
                <li className="flex items-center gap-2"><Trophy size={14} className="text-amber-400"/> Rango Vitalicio "NOVA"</li>
                <li className="flex items-center gap-2"><Shield size={14} className="text-amber-400"/> Hall of Fame en Lobby</li>
                <li className="flex items-center gap-2"><Crown size={14} className="text-amber-400"/> Rol exclusivo en Discord</li>
              </ul>
            </div>

            {/* 3er Lugar (Bronce) */}
            <div className="glass-panel rounded-2xl md:rounded-3xl p-5 md:p-8 text-center border-t-4 border-orange-700 md:order-3 order-3 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 mx-auto bg-orange-700/10 rounded-full flex items-center justify-center mb-6">
                <Award size={28} className="text-orange-600" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">3er Lugar</h3>
              <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-orange-800 mb-6">$200 <span className="text-lg font-normal text-orange-700">MXN</span></p>
              <ul className="text-sm text-white/50 space-y-3 text-left bg-black/20 p-4 rounded-xl">
                <li>• Reembolso de Ticket y 100 mxn</li>
                <li>• Rango Superviviente</li>
              </ul>
            </div>
          </div>

          <div className="mt-8 md:mt-12 flex justify-center px-2">
            <div className="inline-flex items-center gap-2 px-3 md:px-5 py-2 md:py-3 rounded-full bg-white/5 border border-white/10 text-[10px] md:text-xs text-white/40 font-mono text-center">
              <Info size={14} className="text-[#E945F5] shrink-0" />
              <span>* Los premios están sujetos a una meta mínima de participación.</span>
            </div>
          </div>
        </section>

        {/* ══════════════ TIMELINE & FAQ ══════════════ */}
        <section id="timeline" className="relative px-4 md:px-6 py-16 md:py-32" style={{ zIndex: 2 }}>
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-24 items-start">

            <div>
              <div className="sticky top-32 pointer-events-auto">
                <h2 className="text-4xl md:text-5xl font-sans font-bold text-white tracking-tight mb-12">Hoja de Ruta</h2>
                <div className="ml-4">
                  <TimelineItem phase="01" title="Registro & Draft" desc="Apertura del portal. Los capitanes reclutan e inscriben a sus escuadrones en el sistema." active={true} />
                  <TimelineItem phase="02" title="Fase de Grupos" desc="Batallas clasificatorias. Sobrevive a las rondas preliminares para ganar tu lugar en las ligas mayores." active={false} />
                  <TimelineItem phase="03" title="Playoffs Eliminatorios" desc="Combate a muerte súbita. Un solo error estratégico y tu equipo regresará al lobby." active={false} />
                  <TimelineItem phase="04" title="La Gran Final" desc="El mapa definitivo. Los últimos supervivientes se enfrentan por el trono de NOVA." active={false} />
                </div>
              </div>
            </div>

            <div id="faq" className="lg:mt-0 mt-12 pointer-events-auto">
               <h2 className="text-3xl md:text-4xl font-sans font-bold text-white tracking-tight mb-8">Preguntas Frecuentes</h2>
              
              <div className="glass-panel rounded-3xl p-8">
                <FAQItem 
                  question="¿Se permiten clientes modificados (Lunar, Badlion)?" 
                  answer="Solo están permitidos clientes estrictamente estéticos y de optimización de FPS. Cualquier modificación que otorgue ventajas resultará en una expulsión permanente." 
                />
                <FAQItem 
                  question="¿Qué versión de Minecraft se utilizará?" 
                  answer="El torneo corre bajo una infraestructura optimizada en la versión 1.8.9, manteniendo las mecánicas de combate clásicas y fluidas." 
                />
                <FAQItem 
                  question="¿Puedo participar si no tengo un equipo de 4?" 
                  answer="Sí. Hemos habilitado la sección 'Agentes Libres' en nuestro Discord. Podrás postularte y serás asignado a un escuadrón que necesite completar sus filas." 
                />
                <FAQItem 
                  question="¿Hay restricciones de región o ping?" 
                  answer="El servidor está alojado en Norteamérica (NA East). Se recomienda un ping estable menor a 150ms para una experiencia óptima, pero no hay bloqueo regional." 
                />
              </div>
            </div>

          </div>
        </section>

        {/* ══════════════ CTA FINAL ══════════════ */}
        <section className="relative px-4 md:px-6 py-20 md:py-40 text-center overflow-hidden border-t border-white/5" style={{ zIndex: 2 }}>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[400px] md:w-[600px] h-[200px] md:h-[300px] bg-[#2F4BC0]/20 blur-[80px] md:blur-[100px] rounded-full" />
          </div>

          <div className="relative max-w-3xl mx-auto pointer-events-auto px-2">
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-sans font-bold text-white tracking-tight mb-4 md:mb-6">
              El tiempo corre.
            </h2>
            <p className="text-white/50 text-base md:text-xl font-light mb-8 md:mb-12">
              Las inscripciones se cierran pronto. Asegura el lugar de tu escuadrón antes de que sea demasiado tarde.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Btn to="/register" variant="primary">
                Registrar Escuadrón
              </Btn>
            </div>
          </div>
        </section>

        {/* ══════════════ FOOTER ══════════════ */}
        <footer className="relative border-t border-white/5 bg-[#05060A] px-4 md:px-6 py-8 md:py-12 flex flex-col md:flex-row items-center justify-between gap-4 md:gap-6 text-white/40 text-xs md:text-sm font-sans pointer-events-auto" style={{ zIndex: 2 }}>
          <div className="flex items-center gap-3">
            <Star size={14} className="text-white/30" />
            <span>© 2026 UHC NOVA.</span>
          </div>
          <div className="flex gap-4 md:gap-8 font-medium flex-wrap justify-center">
            <a href="#" className="hover:text-white transition-colors">Términos</a>
            <a href="#" className="hover:text-white transition-colors">Privacidad</a>
            <a href="#" className="hover:text-white transition-colors">Discord</a>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 bg-white/5 rounded-full border border-white/5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"></span>
            <span className="text-[10px] md:text-xs font-medium text-white/70">ONLINE</span>
          </div>
        </footer>
      </div>
    </>
  );
}
