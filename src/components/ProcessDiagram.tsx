/**
 * P&ID-style process diagram of a typical RO treatment train.
 * Flow runs right → left to follow Persian reading direction.
 */
const nodes = [
  { tag: "T-01", fa: "آب خام", x: 700 },
  { tag: "MMF", fa: "فیلتر شنی", x: 618 },
  { tag: "ACF", fa: "فیلتر کربن", x: 556 },
  { tag: "SOF", fa: "سختی‌گیر", x: 494 },
  { tag: "CF", fa: "کارتریج", x: 404 },
  { tag: "HPP", fa: "پمپ فشار قوی", x: 334 },
  { tag: "RO", fa: "ممبران‌ها", x: 214 },
  { tag: "UV", fa: "فرابنفش", x: 108 },
  { tag: "T-02", fa: "آب تولیدی", x: 46 },
];

export function ProcessDiagram({ className }: { className?: string }) {
  const y = 150;
  return (
    <svg className={`pid ${className ?? ""}`} viewBox="0 0 760 290" fill="none" role="img" aria-label="دیاگرام فرایند: آب خام، پیش‌تصفیه، فیلتر کارتریج، پمپ فشار قوی، ممبران‌های اسمز معکوس، ضدعفونی فرابنفش و مخزن آب تولیدی">
      <defs>
        <marker id="pid-arrow" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M8 0 0 4l8 4z" fill="var(--pid-line)" />
        </marker>
      </defs>
      {/* main process line */}
      <path className="pid__line" d={`M676 ${y}H${46 + 24}`} />
      <path className="pid__flow" d={`M676 ${y}H${46 + 24}`} />
      {/* concentrate */}
      <path className="pid__line pid__line--thin" d={`M168 ${y + 46}V${y + 116}H150`} markerEnd="url(#pid-arrow)" />
      <text className="pid__tag" x="144" y={y + 120} textAnchor="end">DRAIN</text>
      {/* dosing */}
      <path className="pid__line pid__line--thin" d={`M448 ${y - 70}V${y - 4}`} markerEnd="url(#pid-arrow)" />
      <circle className="pid__eq" cx="448" cy={y - 84} r="12" />
      <text className="pid__tag" x="448" y={y - 104} textAnchor="middle">AS</text>

      {/* equipment */}
      <rect className="pid__eq" x="680" y={y - 44} width="44" height="88" rx="6" />
      {[618, 556, 494].map((x) => (
        <g key={x}>
          <rect className="pid__eq" x={x - 16} y={y - 46} width="32" height="92" rx="16" />
          <path className="pid__hatch" d={`M${x - 16} ${y + 6}h32M${x - 16} ${y + 18}h32`} />
        </g>
      ))}
      <rect className="pid__eq" x="392" y={y - 30} width="24" height="60" rx="5" />
      <path className="pid__hatch" d={`M398 ${y - 24}v48M404 ${y - 24}v48M410 ${y - 24}v48`} />
      <circle className="pid__eq" cx="334" cy={y} r="22" />
      <path className="pid__eq" d={`M334 ${y - 22}l-22 22 22 22`} />
      {[y - 36, y, y + 36].map((yy) => (
        <rect key={yy} className="pid__eq pid__eq--ro" x="150" y={yy - 10} width="128" height="20" rx="10" />
      ))}
      <path className="pid__line pid__line--thin" d={`M288 ${y - 36}V${y + 36}M140 ${y - 36}V${y + 36}`} />
      <rect className="pid__eq" x="94" y={y - 14} width="28" height="28" rx="4" />
      <path className="pid__accent" d={`M100 ${y}h16`} />
      <rect className="pid__eq" x="22" y={y - 40} width="48" height="80" rx="6" />
      <path className="pid__water" d={`M24 ${y + 6}h44v32H24z`} />

      {/* instrument bubbles */}
      {[{ x: 372, t: "PI" }, { x: 300, t: "PI" }, { x: 132, t: "CE" }].map((i) => (
        <g key={i.x + i.t}>
          <path className="pid__line pid__line--thin" d={`M${i.x} ${y}V${y - 46}`} />
          <circle className="pid__inst" cx={i.x} cy={y - 58} r="12" />
          <text className="pid__tag" x={i.x} y={y - 54} textAnchor="middle">{i.t}</text>
        </g>
      ))}

      {nodes.map((n) => (
        <g key={n.tag}>
          <text className="pid__tag" x={n.x} y={y + 74} textAnchor="middle">{n.tag}</text>
          <text className="pid__fa" x={n.x} y={y + 94} textAnchor="middle">{n.fa}</text>
        </g>
      ))}
    </svg>
  );
}
