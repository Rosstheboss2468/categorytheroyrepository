import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRANCHES, CROSS_LINKS, NODES } from '../data/map';
import type { BranchKey, MapNode } from '../data/types';

const W = 1240;
const H = 860;
const CX = 620;
const CY = 430;
const col = (b: BranchKey) => `var(${BRANCHES[b].colorVar})`;

interface Placed {
  node: MapNode;
  x: number;
  y: number;
  w: number;
}
interface Group {
  k: BranchKey;
  bx: number;
  by: number;
  bw: number;
  ps: Placed[];
}

/** Radial layout with overlap relaxation, ported from the original page. */
function layout(): { groups: Group[]; pos: Record<string, [number, number]> } {
  const keys = Object.keys(BRANCHES) as BranchKey[];
  const tot = NODES.length + 2 * keys.length;
  let start = -Math.PI / 2;
  const pos: Record<string, [number, number]> = {};
  type Item = { o: { x: number; y: number }; w: number; h: number; fix?: boolean };
  const items: Item[] = [];
  const groups: Group[] = keys.map((k) => {
    const nodes = NODES.filter((p) => p.branch === k);
    const span = (2 * Math.PI * (nodes.length + 2)) / tot;
    const a0 = start;
    const a1 = start + span;
    start += span;
    const am = (a0 + a1) / 2;
    const bx = CX + 205 * Math.cos(am);
    const by = CY + 165 * Math.sin(am);
    const bw = BRANCHES[k].name.length * 11.5 + 34;
    const ps = nodes.map((node, i) => {
      const a = a0 + ((a1 - a0) * (i + 1)) / (nodes.length + 1);
      const r = [310, 380, 345][i % 3];
      return { node, x: CX + r * 1.38 * Math.cos(a), y: CY + r * 1.02 * Math.sin(a), w: node.label.length * 9.2 + 30 };
    });
    return { k, bx, by, bw, ps };
  });
  for (const g of groups) for (const p of g.ps) items.push({ o: p, w: p.w, h: 36 });
  for (const g of groups) items.push({ o: { x: g.bx, y: g.by }, w: g.bw, h: 44, fix: true });
  items.push({ o: { x: CX, y: CY }, w: 150, h: 150, fix: true });
  for (let it = 0; it < 300; it++) {
    let moved = false;
    for (let i = 0; i < items.length; i++)
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        const dx = b.o.x - a.o.x;
        const dy = b.o.y - a.o.y;
        const ox = (a.w + b.w) / 2 + 8 - Math.abs(dx);
        const oy = (a.h + b.h) / 2 + 6 - Math.abs(dy);
        if (ox > 0 && oy > 0) {
          moved = true;
          const sx = Math.sign(dx) || 1;
          const sy = Math.sign(dy) || 1;
          const ka = a.fix ? 0 : b.fix ? 1 : 0.5;
          const kb = 1 - ka;
          if (ox < oy * 1.4) {
            a.o.x -= sx * ox * ka;
            b.o.x += sx * ox * kb;
          } else {
            a.o.y -= sy * oy * ka;
            b.o.y += sy * oy * kb;
          }
        }
      }
    for (const i of items) {
      if (i.fix) continue;
      i.o.x = Math.min(W - i.w / 2 - 6, Math.max(i.w / 2 + 6, i.o.x));
      i.o.y = Math.min(H - 24, Math.max(24, i.o.y));
    }
    if (!moved) break;
  }
  for (const g of groups) for (const p of g.ps) pos[p.node.id] = [p.x, p.y];
  return { groups, pos };
}

export default function MindMap() {
  const { groups, pos } = useMemo(layout, []);
  const [sel, setSel] = useState<string>('c15');
  const [focus, setFocus] = useState<BranchKey | ''>('');
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const id = new URLSearchParams(location.search).get('node');
    if (id && NODES.some((n) => n.id === id)) setSel(id);
  }, []);

  const choose = (id: string) => {
    setSel(id);
    const u = new URL(location.href);
    u.searchParams.set('node', id);
    history.replaceState(null, '', u);
  };

  const node = NODES.find((n) => n.id === sel)!;
  const links = CROSS_LINKS.filter((x) => x.from === sel || x.to === sel).map((x) => {
    const other = NODES.find((n) => n.id === (x.from === sel ? x.to : x.from))!;
    return { other, label: x.label };
  });
  const dim = (b: BranchKey) => (focus && focus !== b ? 0.18 : 1);

  const fullscreen = () => {
    const el = wrap.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen?.().catch(() => {});
  };

  const spring = reduce ? { duration: 0.15 } : { type: 'spring' as const, bounce: 0, duration: 0.35 };

  return (
    <div className="mapgrid" ref={wrap}>
      <div className="mapwrap">
        <button className="fs" type="button" onClick={fullscreen}>
          Full screen
        </button>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMidYMid meet"
          role="group"
          aria-label="Mind map: category theory for agent design at the centre, seven coloured branches with their sources as leaves. Use Tab to move between nodes and Enter to open one."
        >
          <g aria-hidden="true">
            {CROSS_LINKS.map((x) => {
              const [p1, p2] = [pos[x.from], pos[x.to]];
              return (
                <path
                  key={x.from + x.to}
                  d={`M${p1[0]},${p1[1]} Q${CX},${CY} ${p2[0]},${p2[1]}`}
                  stroke="#E8B85C"
                  strokeWidth={x.from === sel || x.to === sel ? 2.4 : 1.4}
                  strokeDasharray="4 6"
                  fill="none"
                  opacity={focus ? 0.1 : x.from === sel || x.to === sel ? 0.9 : 0.45}
                  style={{ transition: 'opacity .3s' }}
                />
              );
            })}
            {groups.map((g) => {
              const am = Math.atan2(g.by - CY, g.bx - CX);
              return (
                <g key={g.k} opacity={dim(g.k)} style={{ transition: 'opacity .3s' }}>
                  <path
                    d={`M${CX},${CY} Q${CX + 90 * Math.cos(am)},${CY + 80 * Math.sin(am)} ${g.bx},${g.by}`}
                    stroke={col(g.k)}
                    strokeWidth={5}
                    opacity={0.85}
                    fill="none"
                    strokeLinecap="round"
                  />
                  {g.ps.map((p) => (
                    <path key={p.node.id} d={`M${g.bx},${g.by} L${p.x},${p.y}`} stroke={col(g.k)} strokeWidth={1.4} opacity={0.45} fill="none" />
                  ))}
                </g>
              );
            })}
          </g>
          {groups.map((g) => (
            <g key={g.k} opacity={dim(g.k)} style={{ transition: 'opacity .3s' }}>
              {g.ps.map((p) => {
                const filled = !!p.node.start;
                const on = p.node.id === sel;
                return (
                  <g
                    key={p.node.id}
                    className={`n${on ? ' on' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-pressed={on}
                    aria-label={`${p.node.label}: ${p.node.title}${filled ? ' (start here)' : ''}`}
                    onClick={() => choose(p.node.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        choose(p.node.id);
                      }
                    }}
                  >
                    <g>
                      <rect x={p.x - p.w / 2} y={p.y - 18} width={p.w} height={36} rx={18} fill={filled ? col(g.k) : '#0F1B33'} stroke={col(g.k)} strokeWidth={on ? 3 : 1.5} />
                      <text x={p.x} y={p.y + 5.5} textAnchor="middle" fill={filled ? '#0B1426' : '#EDEFF5'}>
                        {p.node.label}
                      </text>
                    </g>
                  </g>
                );
              })}
              <g
                className="n"
                tabIndex={0}
                role="button"
                aria-pressed={focus === g.k}
                aria-label={`${BRANCHES[g.k].name} branch: highlight`}
                onClick={() => setFocus(focus === g.k ? '' : g.k)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFocus(focus === g.k ? '' : g.k);
                  }
                }}
              >
                <g>
                  <rect x={g.bx - g.bw / 2} y={g.by - 22} width={g.bw} height={44} rx={22} fill={col(g.k)} />
                  <text className="bt" x={g.bx} y={g.by + 7} textAnchor="middle" fill="#0B1426">
                    {BRANCHES[g.k].name}
                  </text>
                </g>
              </g>
            </g>
          ))}
          <g aria-hidden="true">
            <circle cx={CX} cy={CY} r={98} fill="#E8B85C" opacity={0.12} />
            <circle cx={CX} cy={CY} r={78} fill="#EDEFF5" />
            <text x={CX} y={CY - 4} textAnchor="middle" fill="#0B1426" className="bt">
              CT for
            </text>
            <text x={CX} y={CY + 20} textAnchor="middle" fill="#0B1426" className="bt">
              agent design
            </text>
          </g>
        </svg>
        <div className="legend" role="group" aria-label="Highlight a branch">
          <button type="button" className="all" aria-pressed={!focus} onClick={() => setFocus('')}>
            All threads
          </button>
          {(Object.keys(BRANCHES) as BranchKey[]).map((k) => (
            <button key={k} type="button" aria-pressed={focus === k} style={{ background: col(k) }} onClick={() => setFocus(focus === k ? '' : k)}>
              {BRANCHES[k].name}
            </button>
          ))}
        </div>
      </div>
      <aside className="panel" aria-live="polite" style={{ ['--pc' as string]: col(node.branch) }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={node.id}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={spring}
          >
            <p className="k">
              {BRANCHES[node.branch].name}
              {node.start && <span className="start">Start here</span>}
              {node.claim && <span className="status claim" style={{ marginLeft: 8 }}>Claim</span>}
            </p>
            <h3>{node.url ? <a href={node.url}>{node.title}</a> : node.title}</h3>
            <b>Why it matters here</b>
            <p>{node.why}</p>
            {node.openQuestion && (
              <>
                <b>Open question</b>
                <p>{node.openQuestion}</p>
              </>
            )}
            {links.length > 0 && (
              <>
                <b>Connected to</b>
                <p>
                  {links.map((l, i) => (
                    <span key={l.other.id}>
                      {i > 0 && ' · '}
                      <button type="button" className="linkish" onClick={() => choose(l.other.id)}>
                        {l.other.label}
                      </button>
                      {l.label && ` (${l.label})`}
                    </span>
                  ))}
                </p>
              </>
            )}
            <p className="more">
              {node.claim && <a href={`/research/${node.claim}`}>Read the claim →</a>}
              {node.lib && <a href={`/library#${node.lib}`}>In the library →</a>}
            </p>
          </motion.div>
        </AnimatePresence>
      </aside>
    </div>
  );
}
