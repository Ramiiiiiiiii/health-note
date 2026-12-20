// 아주 단순한 혈압 선 그래프 (decisions 18번 — 외부 라이브러리 없이)
// 위 숫자는 주색 굵은 선, 아래 숫자는 흐린 글자색 선. 신호등 색(빨강·초록)은 쓰지 않아요 (docs/design.md 1장).
// 기록 없는 칸은 비워 둬요.

export type ChartPoint = { systolic: number; diastolic: number } | null;

const W = 340;
const H = 200;
const PAD = { top: 16, bottom: 40, left: 52, right: 12 };

export function BpChart({ points, labels }: { points: ChartPoint[]; labels: string[] }) {
  const values = points.flatMap((p) => (p ? [p.systolic, p.diastolic] : []));
  if (values.length === 0) return null;

  const min = Math.floor((Math.min(...values) - 10) / 10) * 10;
  const max = Math.ceil((Math.max(...values) + 10) / 10) * 10;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (points.length === 1 ? plotW / 2 : (i * plotW) / (points.length - 1));
  const y = (v: number) => PAD.top + ((max - v) * plotH) / (max - min);

  // 기록이 끊긴 곳에서는 선도 끊어요.
  function segments(key: "systolic" | "diastolic") {
    const out: string[] = [];
    let cur = "";
    points.forEach((p, i) => {
      if (!p) {
        if (cur) out.push(cur);
        cur = "";
        return;
      }
      cur += `${cur ? "L" : "M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`;
    });
    if (cur) out.push(cur);
    return out;
  }

  const ticks = [max, Math.round((max + min) / 2), min];
  const labelEvery = Math.ceil(labels.length / 7);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="혈압 그래프">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--line)" />
          <text x={PAD.left - 4} y={y(t) + 7} textAnchor="end" fontSize="21" fill="var(--muted-text)">
            {t}
          </text>
        </g>
      ))}
      {(["systolic", "diastolic"] as const).map((key) => (
        <g key={key} stroke={key === "systolic" ? "var(--primary)" : "var(--muted-text)"} fill={key === "systolic" ? "var(--primary)" : "var(--muted-text)"}>
          {segments(key).map((d) => (
            <path key={d} d={d} fill="none" strokeWidth={key === "systolic" ? 3.5 : 2.5} />
          ))}
          {points.map((p, i) => (p ? <circle key={i} cx={x(i)} cy={y(p[key])} r="4.5" stroke="none" /> : null))}
        </g>
      ))}
      {labels.map((l, i) =>
        i % labelEvery === 0 && l ? (
          <text key={i} x={x(i)} y={H - 10} textAnchor="middle" fontSize="21" fill="var(--foreground)">
            {l}
          </text>
        ) : null,
      )}
    </svg>
  );
}

export function ChartLegend() {
  return (
    <p className="flex justify-center gap-lg text-caption">
      <span className="font-bold text-primary-strong">━ 위 숫자</span>
      <span className="text-muted-foreground">━ 아래 숫자</span>
    </p>
  );
}
