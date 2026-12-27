import { AbsoluteFill, Audio, Easing, interpolate, interpolateColors, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Manrope";
import { CREDIT, END, GRID_LINE, HOOKS, ISSUES, PAYOFF, PROMPT } from "./copy";
import t from "./timing.json";

const { fontFamily } = loadFont("normal", { weights: ["500", "700", "800"], subsets: ["latin"] });
const C = { night: "#0a0f1f", red: "#ff4801", green: "#34d17b", paper: "#fffdf8", ink: "#141414", sun: "#ffd54f", mute: "#8b93a7" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const isNight = (h: number) => h >= 21 || h < 7;

// Grid geometry. The hook fills the screen as one cell (2 AM, Thursday), then the camera pulls back.
const CELL = { w: 112, h: 37, gx: 10, gy: 7 };
const GRID = { x: 158, y: 520 };
const HOME = { h: 2, d: 3 };
const START_SCALE = 1920 / CELL.h * 1.1;
const homeX = GRID.x + HOME.d * (CELL.w + CELL.gx) + CELL.w / 2;
const homeY = GRID.y + HOME.h * (CELL.h + CELL.gy) + CELL.h / 2;

const useCamera = () => {
  const f = useCurrentFrame();
  const p = interpolate(f, [t.zoom, t.grid], [0, 1], { ...clamp, easing: inOut });
  const scale = Math.exp(interpolate(p, [0, 1], [Math.log(START_SCALE), 0])); // log space, so the pull-back feels even
  const w = (scale - 1) / (START_SCALE - 1);
  return { p, scale, x: (540 - homeX) * w, y: (960 - homeY) * w };
};

const Sky: React.FC<{ day: number }> = ({ day }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${interpolateColors(day, [0, 0.5, 1], [C.night, "#3b2a5c", "#7cc7ee"])} 0%, ${interpolateColors(day, [0, 0.5, 1], [C.night, "#f0764a", "#fff1c9"])} 100%)` }} />
);

const Sun: React.FC<{ rise: number; grow: number }> = ({ rise, grow }) => {
  const size = interpolate(grow, [0, 1], [560, 3000]);
  const y = interpolate(rise, [0, 1], [2400, 1860]) - grow * 900;
  return <div style={{ position: "absolute", left: 540 - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", background: C.sun, boxShadow: `0 0 ${160 * rise}px ${60 * rise}px rgba(255,213,79,.45)` }} />;
};

const Grid: React.FC<{ asleep: number; pulse: number; p: number }> = ({ asleep, pulse, p }) => (
  <>
    {"MTWTFSS".split("").map((d, i) => (
      <div key={i} style={{ position: "absolute", left: GRID.x + i * (CELL.w + CELL.gx), top: GRID.y - 48, width: CELL.w, textAlign: "center", fontSize: 28, fontWeight: 700, color: asleep > 0.5 ? "#274055" : C.mute }}>{d}</div>
    ))}
    {Array.from({ length: 24 }, (_, h) => (
      <div key={h}>
        {h % 3 === 0 && (
          <div style={{ position: "absolute", left: 40, width: 100, textAlign: "right", top: GRID.y + h * (CELL.h + CELL.gy) - 1, fontSize: 28, fontWeight: 700, color: asleep > 0.5 ? "#274055" : C.mute }}>
            {`${h % 12 || 12}${h < 12 ? "am" : "pm"}`}
          </div>
        )}
        {Array.from({ length: 7 }, (_, d) => {
          const r = random(`cell-${h}-${d}`);
          const night = isNight(h);
          const wave = night ? 0.72 + 0.28 * Math.sin(pulse * 0.22 - d * 0.7 - h * 0.35) : 0.35 + r * 0.65;
          const mid = 1 - Math.abs(h - 14) / 9;
          const home = h === HOME.h && d === HOME.d ? interpolate(p, [0.6, 0.95], [1, 0], clamp) : 0; // the hook is this cell
          const color = home > 0 ? interpolateColors(home, [0, 1], [C.red, C.night]) : night ? interpolateColors(asleep, [0, 1], [C.red, "#31536b"]) : C.green;
          return <div key={d} style={{ position: "absolute", left: GRID.x + d * (CELL.w + CELL.gx), top: GRID.y + h * (CELL.h + CELL.gy), width: CELL.w, height: CELL.h, borderRadius: 9, background: color, opacity: home > 0 ? wave + (1 - wave) * home : night ? interpolate(asleep, [0, 1], [wave, 0.22]) : Math.max(0.28, wave * (0.55 + mid * 0.45)) }} />;
        })}
      </div>
    ))}
  </>
);

const HookCard: React.FC<{ hook: string; scale: number; p: number; x: number; y: number }> = ({ hook, scale, p, x, y }) => {
  const f = useCurrentFrame();
  const h = HOOKS[hook];
  const blink = h.big.includes(":") && Math.floor(f / 15) % 2 === 1;
  const [a, b] = h.big.split(":");
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", transform: `translate(${homeX + x - 540}px, ${homeY + y - 960}px) scale(${scale / START_SCALE})`, opacity: interpolate(p, [0.6, 0.85], [1, 0], clamp) }}>
      <div style={{ display: "flex", gap: 22, marginBottom: 60 }}>
        {h.pills.map((x, i) => (
          <div key={x} style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 34px", borderRadius: 99, background: "rgba(255,255,255,.09)", color: "#fff", fontSize: 40, fontWeight: 700 }}>
            {i === 0 && <span style={{ width: 20, height: 20, borderRadius: 10, background: C.red, opacity: 0.45 + 0.55 * Math.abs(Math.sin(f / 8)) }} />}
            {x}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", color: "#fff", fontWeight: 800, letterSpacing: "-0.05em", lineHeight: 1, transform: `scale(${1 + f * 0.0009})` }}>
        <span style={{ fontSize: h.size ?? 330, fontVariantNumeric: "tabular-nums" }}>{a}{b !== undefined && <span style={{ opacity: blink ? 0.25 : 1 }}>:</span>}{b}</span>
        <span style={{ fontSize: 84, marginLeft: 16, color: C.mute, letterSpacing: "-0.02em" }}>{h.small}</span>
      </div>
      <div style={{ marginTop: 40, fontSize: 74, fontWeight: 800, color: "#fff", letterSpacing: "-0.03em", textAlign: "center", textWrap: "balance", padding: "0 70px" }}>{h.line}</div>
    </AbsoluteFill>
  );
};

const Headline: React.FC<{ lines: string[]; from: number; to?: number; color: string; hot?: string }> = ({ lines, from, to = 9999, color, hot }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 236, left: 0, right: 0, textAlign: "center", opacity: interpolate(f, [to - 8, to], [1, 0], clamp) }}>
      {lines.map((l, i) => {
        const s = spring({ frame: f - from - i * 7, fps, config: { damping: 16, stiffness: 150 } });
        return <div key={l} style={{ fontSize: 72, lineHeight: 1.16, whiteSpace: "nowrap", fontWeight: 800, letterSpacing: "-0.035em", color: i === 1 && hot ? hot : color, opacity: s, transform: `translateY(${(1 - s) * 46}px)` }}>{l}</div>;
      })}
    </div>
  );
};

const Tag: React.FC<{ from: number; to: number; text: string; bg: string; color: string }> = ({ from, to, text, bg, color }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - from, fps, config: { damping: 12, stiffness: 170 } });
  if (f < from || f > to) return null;
  return (
    <div style={{ position: "absolute", left: GRID.x, width: 7 * CELL.w + 6 * CELL.gx, top: GRID.y + 3.5 * (CELL.h + CELL.gy) - 52, display: "flex", justifyContent: "center" }}>
      <div style={{ background: bg, color, borderRadius: 99, padding: "20px 44px", fontSize: 50, fontWeight: 800, letterSpacing: "-0.03em", transform: `scale(${s}) rotate(${(1 - s) * -8}deg)`, boxShadow: "0 18px 50px rgba(0,0,0,.35)" }}>{text}</div>
    </div>
  );
};

const Check: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: 54, height: 54, borderRadius: 27, flex: "none", background: s > 0.02 ? C.green : "#ffe3d6", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 + 0.35 * Math.sin(Math.min(1, s) * Math.PI)})` }}>
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      {s > 0.02 ? <path d="M6 16l6 6L24 9" stroke="#fff" strokeDasharray="30" strokeDashoffset={30 * (1 - Math.min(1, s))} /> : <path d="M15 6v11M15 24v.1" stroke={C.red} />}
    </svg>
  </div>
);

const Audit: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: f - t.audit, fps, config: { damping: 18, stiffness: 120 } });
  const leave = interpolate(f, [t.payoff - 12, t.payoff + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const typed = PROMPT.slice(0, Math.floor(interpolate(f, [t.type, t.rows[0] - 6], [0, PROMPT.length], clamp)));
  const landed = (i: number) => interpolate(f, [t.rows[i], t.rows[i] + 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fixed = (i: number) => spring({ frame: f - t.fixed[i], fps, config: { damping: 14, stiffness: 180 }, durationInFrames: 16 });
  const total = Math.round(ISSUES.reduce((n, x, i) => n + x.amount * landed(i) * (1 - interpolate(f, [t.fixed[i], t.fixed[i] + 9], [0, 1], clamp)), 0));
  const press = interpolate(f, [t.click - 3, t.click, t.click + 6], [1, 0.95, 1], clamp);
  const done = f >= t.fixed[3];
  const cur = interpolate(f, [t.click - 28, t.click - 3], [0, 1], { ...clamp, easing: inOut });
  const shake = f >= t.rows[0] && f < t.fixed[0] ? t.rows.reduce((n, r) => n + (f >= r + 2 && f < r + 9 ? Math.sin((f - r) * 2.6) * (9 - (f - r)) * 0.7 : 0), 0) : 0;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, transform: `translateY(${(1 - enter) * 1700 + leave * 1800 + shake}px) rotate(${(1 - enter) * 3 - leave * 4}deg)` }}>
      <div style={{ background: C.paper, borderRadius: 48, padding: "46px 46px 50px", boxShadow: "0 50px 120px rgba(0,0,0,.45)" }}>
        <div style={{ marginLeft: 90, background: C.ink, color: "#fff", borderRadius: "34px 34px 8px 34px", padding: "28px 34px", fontSize: 42, fontWeight: 700, lineHeight: 1.28, minHeight: 164 }}>
          {typed}<span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: C.sun }}>|</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, margin: "36px 0 18px" }}>
          <div style={{ width: 62, height: 62, borderRadius: 20, background: C.ink, color: "#fff", fontWeight: 800, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>R</div>
          <div style={{ fontSize: 38, fontWeight: 800, color: C.ink }}>Ryze agent</div>
        </div>
        {ISSUES.map((x, i) => {
          const s = spring({ frame: f - t.rows[i], fps, config: { damping: 13, stiffness: 190 } });
          const k = fixed(i);
          return (
            <div key={x.label} style={{ display: "flex", alignItems: "center", gap: 22, padding: "24px 26px", marginTop: 14, borderRadius: 26, background: interpolateColors(k, [0, 1], ["#fff1ea", "#e9fbf1"]), opacity: Math.min(1, s * 1.4), transform: `translateX(${(1 - s) * 260}px)` }}>
              <Check s={k} />
              <div style={{ flex: 1, fontSize: 39, fontWeight: 700, color: C.ink, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>{x.label}</div>
              <div style={{ position: "relative", fontSize: 44, fontWeight: 800, color: interpolateColors(k, [0, 1], [C.red, "#8fa99b"]), fontVariantNumeric: "tabular-nums" }}>
                {x.amount ? `$${x.amount}` : ""}
                {x.amount > 0 && <div style={{ position: "absolute", left: -4, top: "54%", height: 6, borderRadius: 3, width: `${Math.min(1, k) * 108}%`, background: C.green }} />}
              </div>
            </div>
          );
        })}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", margin: "38px 8px 30px", opacity: landed(0) }}>
          <div style={{ fontSize: 42, fontWeight: 700, color: "#5b6070" }}>{done ? "Waste left" : "Going to waste"}</div>
          <div style={{ fontSize: 104, lineHeight: 1, fontWeight: 800, letterSpacing: "-0.045em", color: done ? "#1f9d57" : C.red, fontVariantNumeric: "tabular-nums" }}>${total}<span style={{ fontSize: 46 }}>/mo</span></div>
        </div>
        <div style={{ background: f >= t.click ? C.green : C.ink, color: "#fff", borderRadius: 30, textAlign: "center", padding: "32px 0", fontSize: 46, fontWeight: 800, transform: `scale(${press})`, opacity: interpolate(f, [t.rows[3], t.rows[3] + 10], [0.15, 1], clamp) }}>
          {done ? "All 4 fixed" : "Fix all 4 issues"}
        </div>
      </div>
      <svg width="92" height="92" viewBox="0 0 24 24" style={{ position: "absolute", left: interpolate(cur, [0, 1], [1010, 600]), top: interpolate(cur, [0, 1], [1420, 1022]), opacity: interpolate(f, [t.click - 28, t.click - 22, t.click + 12, t.click + 20], [0, 1, 1, 0], clamp), transform: `scale(${press})`, filter: "drop-shadow(0 8px 14px rgba(0,0,0,.4))" }}>
        <path d="M5 2l14 11-6.2.9L16.500 21l-3 1.300-3.500-7L5.500 19z" fill="#fff" stroke="#141414" strokeWidth="1.300" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (d: number) => spring({ frame: f - t.end - 8 - d, fps, config: { damping: 15, stiffness: 140 } });
  const up = (d: number) => ({ opacity: s(d), transform: `translateY(${(1 - s(d)) * 60}px)` });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: C.ink }}>
      <div style={{ fontSize: 300, fontWeight: 800, letterSpacing: "-0.06em", lineHeight: 1, ...up(0) }}>{END.name}</div>
      <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: "-0.035em", marginTop: 26, ...up(6) }}>{END.line}</div>
      <div style={{ marginTop: 64, background: C.ink, color: "#fff", borderRadius: 99, padding: "30px 62px", fontSize: 52, fontWeight: 800, ...up(12) }}>{END.url}</div>
      <div style={{ position: "absolute", bottom: 400, fontSize: 29, fontWeight: 700, color: "rgba(20,20,20,.62)", ...up(20) }}>{CREDIT}</div>
    </AbsoluteFill>
  );
};

export const NightShift: React.FC<{ hook: string }> = ({ hook }) => {
  const f = useCurrentFrame();
  const cam = useCamera();
  const day = interpolate(f, [t.click + 4, t.payoff + 10], [0, 1], clamp);
  const back = interpolate(f, [t.audit - 4, t.audit + 16, t.payoff - 6, t.payoff + 14], [0, 1, 1, 0], { ...clamp, easing: inOut });
  const asleep = interpolate(f, [t.payoff + 12, t.payoff + 34], [0, 1], clamp);
  const grow = interpolate(f, [t.end - 8, t.end + 16], [0, 1], { ...clamp, easing: inOut });
  return (
    <AbsoluteFill style={{ fontFamily, background: C.night, overflow: "hidden" }}>
      <Audio src={staticFile("mix.wav")} />
      <Sky day={day} />
      <Sun rise={interpolate(f, [t.click + 6, t.payoff + 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) })} grow={0} />
      {f < t.end + 16 && (
        <AbsoluteFill style={{ opacity: interpolate(back, [0, 1], [1, 0.22]), filter: back > 0.01 ? `blur(${back * 10}px)` : undefined }}>
          <AbsoluteFill style={{ transformOrigin: `${homeX}px ${homeY}px`, transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale * (1 - back * 0.08)})` }}>
            <Grid asleep={asleep} pulse={f} p={cam.p} />
            <Tag from={t.grid + 34} to={t.audit - 2} text="$148/mo, zero bookings" bg="#fff" color={C.red} />
            <Tag from={t.payoff + 34} to={9999} text="Paused 9pm to 7am" bg="#10273a" color="#fff" />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {cam.p < 0.9 && <HookCard hook={hook} scale={cam.scale} p={cam.p} x={cam.x} y={cam.y} />}
      <Headline lines={GRID_LINE} from={t.grid - 8} to={t.audit + 4} color="#fff" hot="#ff7a45" />
      {f >= t.audit && f < t.payoff + 12 && <Audit />}
      {f >= t.payoff && <Headline lines={PAYOFF} from={t.payoff + 10} to={t.end} color="#10273a" />}
      {grow > 0 && <Sun rise={1} grow={grow} />}
      {f >= t.end && <EndCard />}
    </AbsoluteFill>
  );
};
