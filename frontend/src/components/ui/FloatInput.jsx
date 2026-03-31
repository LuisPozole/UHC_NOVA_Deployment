import { useState } from 'react';

export default function FloatInput({ id, type = 'text', label, value, onChange, required, autoComplete }) {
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
