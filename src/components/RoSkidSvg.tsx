/** Elevation drawing of an RO skid — poster while 3D loads and fallback where WebGL is unavailable. */
export function RoSkidSvg({ className }: { className?: string }) {
  const rows = [70, 104, 138];
  return (
    <svg className={className} viewBox="0 0 520 300" fill="none" role="img" aria-label="نمای ساده دستگاه آب‌شیرین‌کن صنعتی RO">
      <g stroke="var(--skid-line, currentColor)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {/* frame */}
        <path d="M40 250V40M480 250V40M40 40h440M40 250h440M40 186h440" />
        <path d="M30 262h40M450 262h40M40 250v12M480 250v12" />
        {/* vessels */}
        {rows.map((y) => (
          <g key={y}>
            <rect x="62" y={y - 13} width="396" height="26" rx="13" fill="var(--skid-fill, transparent)" />
            <path d={`M78 ${y - 13}v26M442 ${y - 13}v26M150 ${y - 15}v30M370 ${y - 15}v30`} />
          </g>
        ))}
        {/* headers */}
        <path d="M54 52v104M466 52v104" strokeWidth="3" />
        {/* pump */}
        <rect x="104" y="196" width="34" height="46" rx="4" />
        <rect x="98" y="160" width="46" height="34" rx="6" fill="var(--skid-accent-fill, transparent)" />
        <path d="M121 160v-6M138 220h40v-40" />
        {/* cartridge filters */}
        <rect x="372" y="196" width="26" height="54" rx="10" />
        <rect x="406" y="196" width="26" height="54" rx="10" />
        <circle cx="385" cy="188" r="7" />
        {/* control panel */}
        <rect x="228" y="196" width="70" height="54" rx="3" />
        <rect x="240" y="204" width="46" height="22" rx="2" fill="var(--skid-accent-fill, transparent)" />
        <circle cx="244" cy="238" r="3" />
        <circle cx="254" cy="238" r="3" />
        <circle cx="284" cy="238" r="5" />
        {/* permeate line */}
        <path d="M466 60h30v150" stroke="var(--skid-accent, currentColor)" strokeWidth="3" />
      </g>
    </svg>
  );
}
