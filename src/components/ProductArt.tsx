/**
 * Product illustrations: one clean drawing per equipment type, shown until real
 * product photos are supplied (set `images` on a product to use photos instead).
 * Colours come from CSS variables in styles/store.css, so they follow the palette.
 */
import type { Visual } from "@/content/products";

const C = {
  body: "var(--art-body)",
  shade: "var(--art-shade)",
  dark: "var(--art-dark)",
  line: "var(--art-line)",
  accent: "var(--art-accent)",
  glass: "var(--art-glass)",
  white: "var(--art-white)",
};
const ln = { stroke: C.line, strokeWidth: 1.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/** vertical pressure tank (filters, softener) */
function Tank({ x, w, top, bottom, fill = C.body }: { x: number; w: number; top: number; bottom: number; fill?: string }) {
  const r = w / 2;
  return (
    <g {...ln}>
      <path d={`M${x} ${top + r}a${r} ${r} 0 0 1 ${w} 0V${bottom - 6}a6 6 0 0 1 -6 6H${x + 6}a6 6 0 0 1 -6 -6Z`} fill={fill} />
      <path d={`M${x + w * 0.18} ${top + r}V${bottom - 6}`} stroke={C.white} strokeWidth={3} opacity={0.6} />
      <path d={`M${x + w * 0.82} ${top + r}V${bottom - 6}`} stroke={C.shade} strokeWidth={4} opacity={0.5} />
    </g>
  );
}

function Floor() {
  return <ellipse cx="100" cy="134" rx="74" ry="5" fill={C.dark} opacity={0.12} />;
}

const art: Record<Visual, () => React.JSX.Element> = {
  skid: () => (
    <>
      <Floor />
      <g {...ln}>
        <path d="M22 128V40h156v88M22 92h156M18 130h164" fill="none" strokeWidth={2.4} stroke={C.dark} />
        {[48, 60, 72].map((y) => (
          <g key={y}>
            <rect x="30" y={y - 5} width="140" height="10" rx="5" fill={C.white} />
            <rect x="30" y={y - 5} width="10" height="10" rx="2" fill={C.shade} />
            <rect x="160" y={y - 5} width="10" height="10" rx="2" fill={C.shade} />
          </g>
        ))}
        <rect x="48" y="96" width="18" height="30" rx="3" fill={C.body} />
        <rect x="46" y="84" width="22" height="14" rx="3" fill={C.accent} />
        <rect x="92" y="96" width="34" height="30" rx="2" fill={C.white} />
        <rect x="97" y="101" width="24" height="12" rx="1" fill={C.dark} />
        <circle cx="101" cy="119" r="1.6" fill={C.accent} stroke="none" />
        <rect x="140" y="98" width="10" height="28" rx="5" fill={C.body} />
        <rect x="154" y="98" width="10" height="28" rx="5" fill={C.body} />
        <path d="M176 44v40h10" fill="none" stroke={C.accent} strokeWidth={3} />
      </g>
    </>
  ),
  container: () => (
    <>
      <Floor />
      <g {...ln}>
        <path d="M18 46h164v84H18Z" fill={C.accent} opacity={0.9} />
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M${28 + i * 10} 50v76`} stroke={C.dark} opacity={0.25} />
        ))}
        <path d="M18 46h164v84H18Z" fill="none" stroke={C.dark} strokeWidth={2} />
        <rect x="128" y="62" width="40" height="64" fill={C.dark} opacity={0.25} />
        <rect x="34" y="60" width="44" height="16" rx="2" fill={C.white} />
        <path d="M40 68h32" stroke={C.dark} />
      </g>
    </>
  ),
  tank: () => (
    <>
      <Floor />
      <Tank x={74} w={52} top={22} bottom={124} />
      <g {...ln}>
        <rect x="88" y="10" width="24" height="16" rx="3" fill={C.dark} />
        <circle cx="100" cy="18" r="4" fill={C.accent} />
        <path d="M74 60H56v40M126 60h18v40" fill="none" stroke={C.dark} strokeWidth={3} />
        <path d="M80 92h40" stroke={C.shade} strokeDasharray="3 3" />
        <rect x="80" y="124" width="40" height="8" fill={C.dark} />
      </g>
    </>
  ),
  softener: () => (
    <>
      <Floor />
      <Tank x={48} w={44} top={26} bottom={126} />
      <g {...ln}>
        <rect x="58" y="14" width="24" height="16" rx="3" fill={C.dark} />
        <rect x="63" y="18" width="14" height="6" rx="1" fill={C.accent} />
        <path d="M110 58h44l6 70h-56Z" fill={C.white} />
        <path d="M106 54h52v8h-52Z" fill={C.body} />
        <path d="M92 40h30v14" fill="none" stroke={C.dark} strokeWidth={2} />
      </g>
    </>
  ),
  uv: () => (
    <>
      <Floor />
      <g {...ln}>
        <rect x="30" y="58" width="140" height="30" rx="15" fill={C.body} />
        <path d="M44 63h112" stroke={C.white} strokeWidth={3} opacity={0.7} />
        <rect x="168" y="66" width="16" height="14" rx="2" fill={C.dark} />
        <path d="M70 58V44h-14M130 58V44h14" fill="none" stroke={C.dark} strokeWidth={3} />
        <path d="M52 88v32M148 88v32M40 124h120" stroke={C.dark} strokeWidth={2.4} />
        <rect x="80" y="100" width="40" height="22" rx="2" fill={C.white} />
        <circle cx="90" cy="111" r="3" fill={C.accent} />
        <path d="M100 108h14M100 114h10" />
      </g>
    </>
  ),
  dosing: () => (
    <>
      <Floor />
      <g {...ln}>
        <path d="M54 54h70v74H54Z" fill={C.white} />
        <path d="M54 92h70v36H54Z" fill={C.accent} opacity={0.35} />
        <rect x="62" y="40" width="54" height="16" rx="3" fill={C.body} />
        <rect x="70" y="22" width="38" height="20" rx="4" fill={C.dark} />
        <rect x="75" y="27" width="16" height="9" rx="1" fill={C.accent} />
        <path d="M108 32h40v-6" fill="none" stroke={C.dark} strokeWidth={2} />
      </g>
    </>
  ),
  cip: () => (
    <>
      <Floor />
      <Tank x={36} w={56} top={34} bottom={126} fill={C.white} />
      <g {...ln}>
        <rect x="112" y="96" width="24" height="30" rx="3" fill={C.accent} />
        <rect x="140" y="80" width="14" height="46" rx="7" fill={C.body} />
        <path d="M92 110h20M136 104h4M154 92h18v-40H64v-18" fill="none" stroke={C.dark} strokeWidth={2.4} />
      </g>
    </>
  ),
  membrane: () => (
    <>
      <Floor />
      <g {...ln} transform="rotate(-14 100 80)">
        <rect x="26" y="62" width="148" height="34" rx="6" fill={C.white} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${48 + i * 18} 62v34`} stroke={C.shade} opacity={0.5} />
        ))}
        <rect x="80" y="68" width="40" height="22" rx="2" fill={C.accent} opacity={0.85} />
        <path d="M86 75h28M86 82h20" stroke={C.white} />
        <ellipse cx="174" cy="79" rx="5" ry="17" fill={C.body} />
        <circle cx="174" cy="79" r="3" fill={C.dark} />
      </g>
    </>
  ),
  vessel: () => (
    <>
      <Floor />
      <g {...ln}>
        <rect x="20" y="58" width="160" height="30" rx="15" fill={C.white} />
        <path d="M34 63h132" stroke={C.white} strokeWidth={3} />
        <rect x="16" y="56" width="14" height="34" rx="4" fill={C.body} />
        <rect x="170" y="56" width="14" height="34" rx="4" fill={C.body} />
        <path d="M44 58v30M156 58v30" stroke={C.shade} strokeWidth={3} />
        <path d="M23 56V42M177 56V42" stroke={C.accent} strokeWidth={4} />
        <path d="M50 88l-6 36M150 88l6 36M38 124h124" stroke={C.dark} strokeWidth={2.4} />
      </g>
    </>
  ),
  housing: () => (
    <>
      <Floor />
      <g {...ln}>
        <path d="M70 30h60v90a8 8 0 0 1 -8 8H78a8 8 0 0 1 -8 -8Z" fill={C.body} />
        <path d="M80 34v88" stroke={C.white} strokeWidth={4} opacity={0.7} />
        <path d="M64 22h72v12H64Z" fill={C.shade} />
        <path d="M70 34a30 10 0 0 1 60 0" fill={C.body} />
        <circle cx="100" cy="14" r="8" fill={C.white} />
        <path d="M100 14l4 -4" stroke={C.accent} strokeWidth={2} />
        <path d="M70 52H46M130 104h24" fill="none" stroke={C.dark} strokeWidth={5} />
      </g>
    </>
  ),
  cartridge: () => (
    <>
      <Floor />
      <g {...ln}>
        {[64, 92, 120].map((x, i) => (
          <g key={x} transform={`translate(0 ${i % 2 ? 6 : 0})`}>
            <rect x={x} y="22" width="22" height="104" rx="4" fill={C.white} />
            {Array.from({ length: 9 }, (_, k) => (
              <path key={k} d={`M${x} ${32 + k * 10}h22`} stroke={C.shade} opacity={0.45} />
            ))}
            <rect x={x} y="18" width="22" height="8" rx="2" fill={C.accent} />
            <rect x={x} y="122" width="22" height="8" rx="2" fill={C.accent} />
          </g>
        ))}
      </g>
    </>
  ),
  pump: () => (
    <>
      <Floor />
      <g {...ln}>
        <rect x="66" y="118" width="68" height="10" rx="2" fill={C.dark} />
        <rect x="80" y="74" width="40" height="44" rx="4" fill={C.body} />
        {[82, 92, 102, 112].map((y) => (
          <path key={y} d={`M80 ${y}h40`} stroke={C.shade} />
        ))}
        <path d="M80 96H58v14M120 82h22v-8" fill="none" stroke={C.dark} strokeWidth={4} />
        <rect x="76" y="20" width="48" height="56" rx="6" fill={C.accent} />
        {[84, 92, 100, 108, 116].map((x) => (
          <path key={x} d={`M${x} 26v44`} stroke={C.dark} opacity={0.3} />
        ))}
        <rect x="124" y="36" width="12" height="16" rx="2" fill={C.accent} />
      </g>
    </>
  ),
  gauge: () => (
    <>
      <Floor />
      <g {...ln}>
        <rect x="94" y="104" width="12" height="26" fill={C.body} />
        <circle cx="100" cy="66" r="44" fill={C.body} />
        <circle cx="100" cy="66" r="37" fill={C.white} />
        {Array.from({ length: 11 }, (_, i) => {
          const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
          return <path key={i} d={`M${100 + Math.cos(a) * 30} ${66 + Math.sin(a) * 30}L${100 + Math.cos(a) * 35} ${66 + Math.sin(a) * 35}`} />;
        })}
        <path d={`M${100 + Math.cos(Math.PI * 2.05) * 33} ${66 + Math.sin(Math.PI * 2.05) * 33}A33 33 0 0 1 ${100 + Math.cos(Math.PI * 2.25) * 33} ${66 + Math.sin(Math.PI * 2.25) * 33}`} stroke={C.accent} strokeWidth={4} fill="none" />
        <path d="M100 66l18 -16" stroke={C.dark} strokeWidth={2.4} />
        <circle cx="100" cy="66" r="4" fill={C.dark} />
      </g>
    </>
  ),
  flowmeter: () => (
    <>
      <Floor />
      <g {...ln}>
        <rect x="78" y="16" width="44" height="112" rx="3" fill={C.white} />
        <rect x="92" y="28" width="16" height="88" rx="8" fill={C.glass} />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M112 ${36 + i * 10}h6`} />
        ))}
        <path d="M94 74h12l-3 8h-6Z" fill={C.accent} />
        <rect x="88" y="10" width="24" height="10" rx="2" fill={C.body} />
        <rect x="88" y="124" width="24" height="10" rx="2" fill={C.body} />
      </g>
    </>
  ),
  controller: () => (
    <>
      <Floor />
      <g {...ln}>
        <rect x="50" y="30" width="100" height="74" rx="6" fill={C.white} />
        <rect x="60" y="40" width="80" height="34" rx="3" fill={C.dark} />
        <text x="100" y="64" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="16" fill={C.accent} stroke="none">
          128 µS
        </text>
        {[70, 90, 110, 130].map((x) => (
          <circle key={x} cx={x} cy="88" r="5" fill={C.body} />
        ))}
        <path d="M100 104v14M100 118h-24v12" fill="none" stroke={C.dark} strokeWidth={2.4} />
        <rect x="70" y="124" width="12" height="8" rx="2" fill={C.accent} />
      </g>
    </>
  ),
  chemical: () => (
    <>
      <Floor />
      <g {...ln}>
        <path d="M60 40h70l6 10v74a6 6 0 0 1 -6 6H66a6 6 0 0 1 -6 -6Z" fill={C.white} />
        <rect x="76" y="26" width="22" height="14" rx="2" fill={C.accent} />
        <path d="M112 40v-10h14v10" fill="none" stroke={C.dark} strokeWidth={3} />
        <rect x="70" y="66" width="56" height="40" rx="2" fill={C.accent} opacity={0.85} />
        <path d="M78 78h40M78 88h28M78 96h34" stroke={C.white} />
      </g>
    </>
  ),
};

export function ProductArt({ visual, className }: { visual: Visual; className?: string }) {
  const Draw = art[visual] ?? art.skid;
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden="true" focusable="false">
      <Draw />
    </svg>
  );
}
