"use client";

import { useState, useEffect } from "react";
import { Check } from "lucide-react";
import { useGoals, useUpdateGoals } from "@/hooks/use-db";
import { useSettingsStore, type AppTheme } from "@/store/settings";

const THEMES: { id: AppTheme; name: string; desc: string; bg: string; card: string; elevated: string; accent: string; textDim: string }[] = [
  { id: "obsidian",   name: "Obsidian",   desc: "Night / OLED",    bg: "#0E0E10", card: "#1A1A1D", elevated: "#242428", accent: "#D4AF37", textDim: "#5A5A65" },
  { id: "champagne",  name: "Champagne",  desc: "Clean Daytime",   bg: "#EFEFEF", card: "#FFFFFF", elevated: "#E4E4E4", accent: "#C6A85C", textDim: "#999999" },
  { id: "glass",      name: "Glass",      desc: "Liquid / Light",  bg: "#E4E8F0", card: "#FFFFFF", elevated: "#F4F6FA", accent: "#007AFF", textDim: "#9A9CA8" },
  { id: "midnight",   name: "Midnight",   desc: "Blue Dark",        bg: "#121417", card: "#1E2228", elevated: "#272D36", accent: "#D6B25E", textDim: "#4B5563" },
];

const STRATEGIES = [
  { id: "deficit"  as const, label: "Cut",      desc: "Lose weight"   },
  { id: "maintain" as const, label: "Maintain", desc: "Stay steady"   },
  { id: "surplus"  as const, label: "Build",    desc: "Gain muscle"   },
];

const PRESETS = [
  { id: "balanced",    label: "Balanced",     p: 25, c: 50, f: 25 },
  { id: "highProtein", label: "High Protein", p: 35, c: 40, f: 25 },
  { id: "lowCarb",     label: "Low Carb",     p: 30, c: 20, f: 50 },
  { id: "keto",        label: "Keto",         p: 25, c:  5, f: 70 },
];

function macrosFromPct(cal: number, pP: number, pC: number, pF: number) {
  return {
    protein: Math.round((cal * pP / 100) / 4),
    carbs:   Math.round((cal * pC / 100) / 4),
    fat:     Math.round((cal * pF / 100) / 9),
  };
}

export default function GoalsPage() {
  const { data: goals }  = useGoals();
  const update           = useUpdateGoals();
  const { theme, setTheme } = useSettingsStore();

  const [cal,      setCal]      = useState("2000");
  const [protein,  setProtein]  = useState("150");
  const [carbs,    setCarbs]    = useState("200");
  const [fat,      setFat]      = useState("67");
  const [fiber,    setFiber]    = useState("25");
  const [sodium,   setSodium]   = useState("2300");
  const [water,    setWater]    = useState("8");
  const [strategy, setStrategy] = useState<"deficit" | "maintain" | "surplus">("maintain");
  const [saved,    setSaved]    = useState(false);

  useEffect(() => {
    if (!goals) return;
    setCal(String(goals.calories ?? 2000));
    setProtein(String(goals.protein ?? 150));
    setCarbs(String(goals.carbs ?? 200));
    setFat(String(goals.fat ?? 67));
    setFiber(String(goals.fiber ?? 25));
    setSodium(String(goals.sodium ?? 2300));
    setWater(String(goals.water ?? 8));
    setStrategy((goals.calorieStrategy as "deficit" | "maintain" | "surplus") ?? "maintain");
  }, [goals]);

  const calNum  = parseFloat(cal)     || 0;
  const protNum = parseFloat(protein) || 0;
  const carbNum = parseFloat(carbs)   || 0;
  const fatNum  = parseFloat(fat)     || 0;
  const macroCal = protNum * 4 + carbNum * 4 + fatNum * 9;
  const protPct  = calNum > 0 ? Math.round((protNum * 4 / calNum) * 100) : 0;
  const carbPct  = calNum > 0 ? Math.round((carbNum * 4 / calNum) * 100) : 0;
  const fatPct   = calNum > 0 ? Math.round((fatNum  * 9 / calNum) * 100) : 0;
  const macroGap = calNum > 0 ? Math.abs(macroCal - calNum) > calNum * 0.08 : false;

  function applyPreset(p: typeof PRESETS[0]) {
    const m = macrosFromPct(calNum || 2000, p.p, p.c, p.f);
    setProtein(String(m.protein));
    setCarbs(String(m.carbs));
    setFat(String(m.fat));
  }

  function save() {
    update.mutate({
      calories:        +cal     || 2000,
      protein:         +protein || 150,
      carbs:           +carbs   || 200,
      fat:             +fat     || 67,
      fiber:           +fiber   || 25,
      sodium:          +sodium  || 2300,
      water:           +water   || 8,
      calorieStrategy: strategy,
    }, {
      onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 2200); },
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.5px" }}>Goals &amp; Settings</h1>
        <p style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 4 }}>Personalize your nutrition and appearance</p>
      </div>

      {/* ── Theme ── */}
      <section>
        <p className="lbl" style={{ marginBottom: 12 }}>Appearance</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          {THEMES.map(t => {
            const active = theme === t.id;
            return (
              <button key={t.id} onClick={() => setTheme(t.id)} style={{
                all: "unset", cursor: "pointer", borderRadius: 16, overflow: "hidden",
                boxSizing: "border-box", position: "relative",
                border: `2px solid ${active ? "var(--accent)" : "var(--border)"}`,
                transition: "border-color 0.18s",
              }}>
                {/* Mini theme preview */}
                <div style={{ background: t.bg, padding: "14px 12px 10px" }}>
                  <div style={{ background: t.card, borderRadius: 8, padding: "8px 10px", marginBottom: 7,
                    border: `1px solid ${t.elevated}` }}>
                    <div style={{ width: "55%", height: 6, borderRadius: 3, background: t.accent, marginBottom: 5 }}/>
                    <div style={{ display: "flex", gap: 4 }}>
                      <div style={{ width: "30%", height: 4, borderRadius: 2, background: t.textDim }}/>
                      <div style={{ width: "20%", height: 4, borderRadius: 2, background: t.textDim, opacity: 0.5 }}/>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <div style={{ flex: 3, height: 3, borderRadius: 2, background: t.accent }}/>
                    <div style={{ flex: 2, height: 3, borderRadius: 2, background: t.elevated }}/>
                    <div style={{ flex: 2, height: 3, borderRadius: 2, background: t.textDim, opacity: 0.4 }}/>
                  </div>
                </div>
                {/* Label */}
                <div style={{ background: "var(--bg-card)", padding: "9px 12px",
                  display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", letterSpacing: 0.1 }}>{t.name}</p>
                    <p style={{ fontSize: 9, color: "var(--text-tertiary)", marginTop: 1 }}>{t.desc}</p>
                  </div>
                  {active && <Check size={14} color="var(--accent)" strokeWidth={2.5}/>}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Goal type ── */}
      <section>
        <p className="lbl" style={{ marginBottom: 12 }}>Your Goal</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {STRATEGIES.map(s => {
            const active = strategy === s.id;
            return (
              <button key={s.id} onClick={() => setStrategy(s.id)} style={{
                all: "unset", cursor: "pointer", boxSizing: "border-box",
                borderRadius: 13, padding: "14px 8px", textAlign: "center",
                border: `1.5px solid ${active ? "var(--accent)" : "var(--border)"}`,
                background: active ? "var(--accent-dim)" : "var(--bg-card)",
                transition: "border-color 0.15s, background 0.15s",
              }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: active ? "var(--accent)" : "var(--text-primary)", marginBottom: 4 }}>
                  {s.label}
                </p>
                <p style={{ fontSize: 9, letterSpacing: 0.5, color: active ? "var(--accent)" : "var(--text-tertiary)" }}>
                  {s.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── Nutrition Goals ── */}
      <section style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <p className="lbl">Nutrition Goals</p>

        {/* Calorie target */}
        <div className="card" style={{ padding: "16px 18px" }}>
          <p className="lbl" style={{ marginBottom: 8 }}>Daily Calories</p>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <input
              type="number" min="0" value={cal}
              onChange={e => setCal(e.target.value)}
              style={{
                background: "none", border: "none", outline: "none", padding: 0,
                color: "var(--macro-calories)",
                fontFamily: "var(--font-serif, 'Cormorant Garamond'), serif",
                fontSize: 48, fontWeight: 300, letterSpacing: "-2px", width: "180px",
              }}
            />
            <span style={{ fontSize: 12, color: "var(--text-tertiary)", paddingBottom: 6 }}>kcal / day</span>
          </div>
        </div>

        {/* Macro presets */}
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
          <span className="lbl" style={{ alignSelf: "center", flexShrink: 0, paddingRight: 4 }}>Presets:</span>
          {PRESETS.map(p => (
            <button key={p.id} onClick={() => applyPreset(p)} style={{
              flexShrink: 0, background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: 20, padding: "5px 13px", fontSize: 10, fontWeight: 600,
              letterSpacing: 0.4, color: "var(--text-secondary)", cursor: "pointer",
              whiteSpace: "nowrap", transition: "border-color 0.15s, color 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-secondary)"; }}
            >{p.label}</button>
          ))}
        </div>

        {/* Protein / Carbs / Fat */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {([
            { label: "Protein", value: protein, set: setProtein, color: "var(--macro-protein)", pct: protPct },
            { label: "Carbs",   value: carbs,   set: setCarbs,   color: "var(--macro-carbs)",   pct: carbPct },
            { label: "Fat",     value: fat,      set: setFat,    color: "var(--macro-fat)",      pct: fatPct  },
          ] as const).map(({ label, value, set, color, pct }) => (
            <div key={label} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 13, padding: "13px 13px 11px" }}>
              <p className="lbl" style={{ marginBottom: 7 }}>{label}</p>
              <input type="number" min="0" value={value}
                onChange={e => set(e.target.value)}
                style={{
                  background: "none", border: "none", outline: "none", padding: 0,
                  color, fontFamily: "var(--font-serif, 'Cormorant Garamond'), serif",
                  fontSize: 30, fontWeight: 300, width: "100%",
                }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 5 }}>
                <span style={{ fontSize: 9, color: "var(--text-tertiary)" }}>g / day</span>
                <span style={{ fontSize: 10, fontWeight: 700, color, opacity: pct > 0 ? 1 : 0.3 }}>{pct}%</span>
              </div>
              <div style={{ marginTop: 6, height: 3, borderRadius: 99, background: "var(--bg-elevated)", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(pct, 100)}%`, background: color, borderRadius: 99, transition: "width 0.3s" }}/>
              </div>
            </div>
          ))}
        </div>

        {/* Macro calorie balance indicator */}
        {calNum > 0 && (
          <div style={{
            padding: "10px 14px", borderRadius: 12,
            background: "var(--bg-elevated)",
            border: `1px solid ${macroGap ? "var(--danger)" : "var(--border)"}`,
            display: "flex", justifyContent: "space-between", alignItems: "center",
            transition: "border-color 0.2s",
          }}>
            <div>
              <p style={{ fontSize: 11, color: "var(--text-secondary)", fontWeight: 500 }}>Macro calories</p>
              <p style={{ fontSize: 9, color: "var(--text-tertiary)", marginTop: 2 }}>
                {macroGap ? "Adjust macros to match your calorie target" : "Macros align with calorie goal"}
              </p>
            </div>
            <span style={{ fontSize: 14, fontWeight: 700, color: macroGap ? "var(--danger)" : "var(--success)" }}>
              {Math.round(macroCal)} / {Math.round(calNum)}
            </span>
          </div>
        )}

        {/* Secondary goals */}
        <p className="lbl" style={{ marginTop: 4 }}>Secondary</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {([
            { label: "Fiber",  value: fiber,  set: setFiber,  unit: "g",      color: "var(--macro-fiber)"  },
            { label: "Sodium", value: sodium, set: setSodium, unit: "mg",     color: "var(--macro-sodium)" },
            { label: "Water",  value: water,  set: setWater,  unit: "glasses", color: "var(--blue-400)"    },
          ] as const).map(({ label, value, set, unit, color }) => (
            <div key={label} style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 13, padding: "13px 13px 11px" }}>
              <p className="lbl" style={{ marginBottom: 7 }}>{label}</p>
              <input type="number" min="0" value={value}
                onChange={e => set(e.target.value)}
                style={{
                  background: "none", border: "none", outline: "none", padding: 0,
                  color, fontFamily: "var(--font-serif, 'Cormorant Garamond'), serif",
                  fontSize: 30, fontWeight: 300, width: "100%",
                }}
              />
              <span style={{ fontSize: 9, color: "var(--text-tertiary)" }}>{unit}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Save */}
      <button onClick={save} disabled={update.isPending} style={{
        width: "100%",
        background: saved
          ? "var(--success)"
          : "linear-gradient(135deg, var(--accent), #E6C96E)",
        border: "none", borderRadius: 14, padding: 16,
        color: "#080808", fontFamily: "var(--font-sans, 'Outfit'), sans-serif",
        fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase",
        cursor: update.isPending ? "not-allowed" : "pointer",
        opacity: update.isPending ? 0.6 : 1,
        boxShadow: "0 4px 20px rgba(212,175,55,0.2)",
        transition: "background 0.25s, opacity 0.15s",
        marginBottom: 8,
      }}>
        {saved ? "✓  Saved" : update.isPending ? "Saving…" : "Save Goals"}
      </button>

    </div>
  );
}
