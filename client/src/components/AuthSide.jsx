import { useState } from 'react';
import Logo from './Logo.jsx';

// Real photos go in client/public/ :  auth-register.(jpg|jpeg|png|webp)  and  auth-login.(jpg|jpeg|png|webp).
// If a page-specific photo is missing, auth-side.* is tried; if that is missing too, the illustration is shown.
const FALLBACK = '/auth-side';
const EXT = ['jpg', 'jpeg', 'png', 'webp'];
const TAGLINE = 'Think Fast. Play Smart. Win Big.';

function Illustration({ tone }) {
  const dark = tone === 'teal';
  const c = dark
    ? { glow: '#5f8e90', card: '#fbf9f4', accent: '#4b7a7c', sand: '#e8d9bd', mint: '#b5cdbf', gold: '#e6c06a', goldDark: '#c9a548' }
    : { glow: '#c6dace', card: '#fbf9f4', accent: '#4b7a7c', sand: '#e8d9bd', mint: '#a9c6b8', gold: '#e6c06a', goldDark: '#c9a548' };

  return (
    <svg viewBox="0 0 400 420" role="img" aria-label="Quiz illustration with a question card, a trophy and a light bulb">
      <circle cx="200" cy="212" r="172" fill={c.glow} />
      <circle cx="342" cy="78" r="9" fill={c.sand} />
      <circle cx="52" cy="300" r="7" fill={c.sand} />
      <circle cx="360" cy="330" r="6" fill={c.card} fillOpacity=".7" />

      {/* sparkles */}
      <path d="M335 140l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill={c.card} />
      <path d="M60 220l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill={c.sand} />

      {/* question card */}
      <g transform="rotate(-6 200 215)">
        <rect x="96" y="100" width="208" height="236" rx="22" fill="#000" fillOpacity=".08" transform="translate(6 8)" />
        <rect x="96" y="100" width="208" height="236" rx="22" fill={c.card} />
        <text x="200" y="245" textAnchor="middle" fontSize="140" fontWeight="700" fill={c.accent} fontFamily="Inter, Arial, sans-serif">?</text>
        <rect x="132" y="278" width="136" height="10" rx="5" fill={c.mint} />
        <rect x="152" y="299" width="96" height="10" rx="5" fill={c.sand} />
      </g>

      {/* light bulb */}
      <g transform="translate(38 96)">
        <circle cx="32" cy="32" r="30" fill="#f7e5ab" />
        <rect x="21" y="58" width="22" height="14" rx="4" fill={c.accent} />
        <rect x="24" y="72" width="16" height="6" rx="3" fill={c.accent} />
        <path d="M24 34l8 8 8-8" fill="none" stroke={c.goldDark} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-6 8l8 6M70 8l-8 6M32 -10v10" stroke={c.card} strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* trophy */}
      <g transform="translate(268 238)">
        <path d="M6 14H-8c0 24 10 34 26 36" fill="none" stroke={c.gold} strokeWidth="8" strokeLinecap="round" />
        <path d="M64 14h14c0 24-10 34-26 36" fill="none" stroke={c.gold} strokeWidth="8" strokeLinecap="round" />
        <path d="M0 0h70v38c0 22-16 38-35 38S0 60 0 38z" fill={c.gold} />
        <path d="M14 10v28c0 12 6 22 14 28" fill="none" stroke="#f6dc9a" strokeWidth="5" strokeLinecap="round" />
        <rect x="29" y="74" width="12" height="20" fill={c.goldDark} />
        <rect x="12" y="92" width="46" height="13" rx="5" fill={c.goldDark} />
      </g>

      {/* check badge */}
      <g transform="translate(86 326)">
        <circle r="26" fill={c.accent} />
        <circle r="26" fill="none" stroke={c.card} strokeWidth="4" />
        <path d="M-11 0l8 9 15-17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export default function AuthSide({ tone = 'mint', photo }) {
  // tries photo.jpg, .jpeg, .png, .webp, then the shared auth-side.* photo
  const sources = [photo, FALLBACK].filter(Boolean).flatMap((b) => EXT.map((e) => `${b}.${e}`));
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const failed = i >= sources.length;
  const ok = loaded && !failed;

  return (
    <aside className={`auth-side ${tone} ${ok ? 'has-photo' : ''}`}>
      {!failed && (
        <img
          key={sources[i]}
          className="auth-photo"
          src={sources[i]}
          alt=""
          style={{ display: ok ? 'block' : 'none' }}
          onLoad={() => setLoaded(true)}
          onError={() => setI((n) => n + 1)}
        />
      )}
      <Logo />
      {!ok && (
        <div className="auth-art">
          <Illustration tone={tone} />
        </div>
      )}
      {ok && <p className="auth-tagline">{TAGLINE}</p>}
    </aside>
  );
}
