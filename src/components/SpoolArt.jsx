// Illustrations for the material tiles: a 3D-looking filament spool (FDM) and a resin bottle (Resin).
export function SpoolArt({ c, id }) {
  return (
    <svg viewBox="0 0 170 150" className="mt-art" aria-hidden="true">
      <defs>
        <linearGradient id={`b${id}`} x1="0" x2="1">
          <stop offset="0" stopColor={c} /><stop offset=".45" stopColor={`color-mix(in srgb,${c} 70%,#fff)`} /><stop offset="1" stopColor={`color-mix(in srgb,${c} 62%,#000)`} />
        </linearGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b4a54" /><stop offset="1" stopColor="#0f1a21" />
        </linearGradient>
      </defs>
      <ellipse cx="86" cy="140" rx="62" ry="8" fill="rgba(0,0,0,.28)" />
      <ellipse cx="112" cy="72" rx="24" ry="64" fill="#0d171d" />
      <rect x="62" y="8" width="50" height="128" fill={`url(#b${id})`} />
      {[72, 82, 92, 102].map((x) => <line key={x} x1={x} y1="10" x2={x} y2="134" stroke="#fff" strokeOpacity=".22" strokeWidth="1.6" />)}
      <ellipse cx="62" cy="72" rx="24" ry="64" fill={`url(#f${id})`} />
      <ellipse cx="62" cy="72" rx="19" ry="53" fill={`url(#b${id})`} />
      <ellipse cx="62" cy="72" rx="15" ry="42" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1.6" />
      <ellipse cx="62" cy="72" rx="9" ry="24" fill="#0d171d" />
      <ellipse cx="62" cy="72" rx="4" ry="11" fill="#2a3a44" />
      <path d="M44 30 Q40 50 41 72" stroke="#fff" strokeOpacity=".55" strokeWidth="3.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function BottleArt({ c }) {
  return (
    <svg viewBox="0 0 170 150" className="mt-art" aria-hidden="true">
      <ellipse cx="85" cy="140" rx="46" ry="8" fill="rgba(0,0,0,.28)" />
      <rect x="64" y="8" width="42" height="18" rx="5" fill="#27353f" />
      <path d="M68 26h34v12q20 8 20 30v56q0 10-10 10H58q-10 0-10-10V68q0-22 20-30z" fill={c} />
      <rect x="48" y="74" width="74" height="38" fill="#fff" opacity=".92" />
      <text x="85" y="99" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0e6478" fontFamily="system-ui,sans-serif">AQUA 3D</text>
      <path d="M58 52 q-8 18 -6 44" stroke="#fff" strokeOpacity=".55" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
