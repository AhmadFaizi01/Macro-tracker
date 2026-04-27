"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Plus, Droplets, Flame, ChevronLeft, ChevronRight } from "lucide-react";
import { useEntriesByDate, useFoods, useGoals } from "@/hooks/use-db";
import { todayISO, pct, formatCalories, formatMacro } from "@/lib/utils";
import { useSwipe } from "@/hooks/use-swipe";
import { useAddFoodStore } from "@/store/add-food";
import type { Entry, Food, Goals } from "@/lib/db/types";

function addDays(iso: string, n: number) {
  const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}
function getWeekStart(iso: string) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().slice(0, 10);
}
function shortWeekday(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
}
function dayNum(iso: string) { return new Date(iso + "T12:00:00").getDate(); }

function WeekStrip({ date, onSelect }: { date: string; onSelect: (d: string) => void }) {
  const today = todayISO();
  const [weekStart, setWeekStart] = useState(() => getWeekStart(date));
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const canNext = addDays(weekStart, 7) <= today;
  return (
    <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:16, padding:"12px 8px 10px" }}>
      <div style={{ display:"flex", alignItems:"center", marginBottom:10 }}>
        <button onClick={()=>setWeekStart(w=>addDays(w,-7))} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-secondary)", padding:"2px 6px", display:"flex" }}><ChevronLeft size={16}/></button>
        <span style={{ flex:1, textAlign:"center", fontSize:11, fontWeight:600, color:"var(--text-tertiary)", letterSpacing:0.5 }}>
          {new Date(weekStart+"T12:00:00").toLocaleDateString("en-US",{month:"short",year:"numeric"})}
        </span>
        <button onClick={()=>setWeekStart(w=>addDays(w,7))} disabled={!canNext}
          style={{ background:"none", border:"none", cursor:canNext?"pointer":"default", color:canNext?"var(--text-secondary)":"var(--text-tertiary)", padding:"2px 6px", display:"flex", opacity:canNext?1:0.3 }}><ChevronRight size={16}/></button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4 }}>
        {days.map(d=>{
          const active=d===date, isToday=d===today, future=d>today;
          return (
            <button key={d} onClick={()=>!future&&onSelect(d)} disabled={future}
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4, padding:"6px 2px", borderRadius:10, border:"none", cursor:future?"default":"pointer",
                background:active?"var(--accent)":isToday?"var(--accent-dim)":"transparent", opacity:future?0.25:1, transition:"background 0.15s" }}>
              <span style={{ fontSize:8, fontWeight:700, letterSpacing:1, textTransform:"uppercase", color:active?"#080808":"var(--text-tertiary)" }}>{shortWeekday(d)}</span>
              <span className="num" style={{ fontSize:18, fontWeight:active?600:300, color:active?"#080808":isToday?"var(--accent)":"var(--text-primary)", lineHeight:1 }}>{dayNum(d)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function computeTotals(entries: Entry[], foodMap: Map<string, Food>) {
  let calories = 0, protein = 0, carbs = 0, fat = 0, fiber = 0;
  for (const e of entries) {
    const f = foodMap.get(e.foodId);
    if (!f) continue;
    calories += f.calories * e.servings;
    protein  += f.protein  * e.servings;
    carbs    += f.carbs    * e.servings;
    fat      += f.fat      * e.servings;
    fiber    += (f.fiber ?? 0) * e.servings;
  }
  return { calories, protein, carbs, fat, fiber };
}

function CalorieRing({ consumed, goal }: { consumed: number; goal: number }) {
  const size = 200;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const frac = Math.min(1, consumed / Math.max(1, goal));
  const offset = circ * (1 - frac);
  const over = consumed > goal;
  const remaining = Math.max(0, goal - consumed);

  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
      <div style={{ position:"relative", width:size, height:size, padding:12, boxSizing:"content-box" }}>
        <svg width={size} height={size} style={{ transform:"rotate(-90deg)" }}>
          <defs>
            <filter id="ring-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth={stroke}/>
          <circle
            cx={size/2} cy={size/2} r={r} fill="none"
            stroke={over ? "var(--danger)" : "var(--accent)"}
            strokeWidth={stroke}
            strokeDasharray={circ}
            strokeDashoffset={offset}
            strokeLinecap="round"
            filter="url(#ring-glow)"
            style={{ transition:"stroke-dashoffset 0.6s cubic-bezier(0.4,0,0.2,1)" }}
          />
        </svg>
        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:6, padding:"0 24px" }}>
          <span className="num" style={{ fontSize:44, fontWeight:300, letterSpacing:"-1px", color:"var(--text-primary)", lineHeight:1 }}>
            {formatCalories(consumed)}
          </span>
          <span className="lbl" style={{ marginTop:2 }}>of {formatCalories(goal)} kcal</span>
          <span style={{ marginTop:6, fontSize:12, fontWeight:600, color: over ? "var(--coral-400)" : "var(--accent)" }}>
            {over ? `+${formatCalories(consumed - goal)} over` : `${formatCalories(remaining)} remaining`}
          </span>
        </div>
      </div>
    </div>
  );
}

function MacroPill({ label, value, goal, color }: { label:string; value:number; goal:number; color:string }) {
  const p = pct(value, goal);
  return (
    <div className="card-sm" style={{ flex:1, borderRadius:12, padding:"12px 10px" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:8 }}>
        <span className="lbl">{label}</span>
        <span className="num" style={{ fontSize:18, color }}>{formatMacro(value)}<span style={{ fontSize:10, fontWeight:400, color:"var(--text-tertiary)" }}>g</span></span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width:`${p}%`, background:color }}/>
      </div>
      <p style={{ fontSize:10, color:"var(--text-tertiary)", marginTop:5 }}>{p}% of {goal}g</p>
    </div>
  );
}

function WaterCard({ goal }: { goal:number }) {
  const key = `macrotrack-water-${todayISO()}`;
  const [glasses, setGlasses] = useState(0);
  useEffect(() => {
    const s = localStorage.getItem(key);
    if (s) setGlasses(parseInt(s, 10));
  }, [key]);
  function tap(n: number) {
    const next = Math.max(0, Math.min(glasses + n, goal + 4));
    setGlasses(next);
    localStorage.setItem(key, String(next));
  }
  const p = Math.min(100, (glasses / goal) * 100);
  return (
    <div className="card" style={{ borderRadius:"var(--radius-card)", display:"flex", alignItems:"center", gap:12, padding:16 }}>
      <div style={{ width:42, height:42, borderRadius:12, background:"rgba(107,168,194,0.12)", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
        <Droplets size={20} color="var(--blue-400)"/>
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:7 }}>
          <span style={{ fontSize:14, fontWeight:500 }}>Water</span>
          <span style={{ fontSize:13, fontWeight:600, color:"var(--blue-400)" }}>{glasses}<span style={{ color:"var(--text-tertiary)", fontWeight:400 }}>/{goal} glasses</span></span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width:`${p}%`, background:"var(--blue-400)"}}/>
        </div>
      </div>
      <div style={{ display:"flex", gap:6, flexShrink:0 }}>
        <button onClick={()=>tap(-1)} style={{ width:32, height:32, borderRadius:8, border:"1px solid var(--border)", background:"var(--bg-elevated)", color:"var(--text-secondary)", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>−</button>
        <button onClick={()=>tap(1)}  style={{ width:32, height:32, borderRadius:8, border:"none", background:"var(--accent)", color:"#0E0E10", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>+</button>
      </div>
    </div>
  );
}

const MEAL_ORDER = ["breakfast","lunch","dinner","snacks"] as const;
const MEAL_LABELS: Record<string,string> = { breakfast:"Breakfast", lunch:"Lunch", dinner:"Dinner", snacks:"Snacks" };

export default function DashboardPage() {
  const setActiveDate = useAddFoodStore(s => s.setActiveDate);
  const [date, setDate] = useState(todayISO());
  useEffect(() => { setActiveDate(date); }, [date, setActiveDate]);
  const isToday = date === todayISO();
  const { data: entries=[] } = useEntriesByDate(date);
  const { data: foods=[]   } = useFoods();
  const { data: goals      } = useGoals();
  const foodMap = useMemo(()=> new Map(foods.map(f=>[f.id,f])), [foods]);
  const totals  = useMemo(()=> computeTotals(entries, foodMap), [entries, foodMap]);
  const g: Goals = goals ?? { calories:2000, protein:150, carbs:200, fat:67, fiber:25, sugar:50, sodium:2300, water:8, splitType:"balanced", calorieStrategy:"maintain" };
  const dateLabel = isToday ? "Today" : new Date(date+"T12:00:00").toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric"});
  const minDate = addDays(todayISO(), -365);
  const maxDate = addDays(todayISO(),  365);
  const ringSwipe = useSwipe(
    () => setDate(d => d < maxDate ? addDays(d,  1) : d),
    () => setDate(d => d > minDate ? addDays(d, -1) : d),
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", paddingTop:4 }}>
        <div>
          <h1>{dateLabel}</h1>
          {!isToday && <button onClick={()=>setDate(todayISO())} style={{ fontSize:12, color:"var(--accent)", background:"none", border:"none", cursor:"pointer", padding:0, marginTop:2 }}>Back to today</button>}
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:5, background:"var(--accent-dim)", borderRadius:99, padding:"5px 12px", border:"1px solid var(--border)" }}>
          <Flame size={13} color="var(--amber-400)"/>
          <span style={{ fontSize:12, fontWeight:600, color:"var(--amber-400)" }}>3 day streak</span>
        </div>
      </div>

      {/* Two-column grid on desktop */}
      <div className="desktop-grid">
        {/* Left col — sticky on desktop */}
        <div className="desktop-sticky" style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {/* Ring — swipe left/right to change day */}
          <div className="card card-sweep"
            onTouchStart={e=>{e.stopPropagation();ringSwipe.onTouchStart(e);}}
            onTouchEnd={e=>{e.stopPropagation();ringSwipe.onTouchEnd(e);}}
            style={{
              borderRadius:"var(--radius-card)",
              padding:"20px 16px 18px",
              display:"flex", flexDirection:"column", alignItems:"center",
              touchAction:"pan-y", userSelect:"none",
            }}>
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
              <ChevronLeft size={14} color="var(--text-tertiary)"/>
              <span style={{ fontSize:9, fontWeight:700, letterSpacing:2, textTransform:"uppercase", color:"var(--text-tertiary)" }}>
                {isToday ? "Today" : new Date(date+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}
              </span>
              <ChevronRight size={14} color="var(--text-tertiary)"/>
            </div>
            <CalorieRing consumed={totals.calories} goal={g.calories}/>
          </div>

          {/* Macro pills */}
          <div style={{ display:"flex", gap:8 }}>
            <MacroPill label="Protein" value={totals.protein} goal={g.protein} color="var(--macro-protein)"/>
            <MacroPill label="Carbs"   value={totals.carbs}   goal={g.carbs}   color="var(--macro-carbs)"/>
            <MacroPill label="Fat"     value={totals.fat}     goal={g.fat}     color="var(--macro-fat)"/>
          </div>

          {/* Water */}
          <WaterCard goal={g.water}/>
        </div>

        {/* Right col — meals */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <div className="card" style={{ padding:0, overflow:"hidden" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderBottom:"1px solid var(--border)" }}>
              <h3>Today&apos;s meals</h3>
              <Link href="/log" style={{ display:"flex", alignItems:"center", gap:4, textDecoration:"none", background:"var(--accent)", color:"#0E0E10", padding:"6px 14px", borderRadius:99, fontSize:12, fontWeight:700 }}>
                <Plus size={13}/> Log food
              </Link>
            </div>
            {MEAL_ORDER.map((meal, i) => {
              const mealEntries = entries.filter(e=>e.mealType===meal);
              const cal = mealEntries.reduce((s,e)=>s+(foodMap.get(e.foodId)?.calories??0)*e.servings,0);
              return (
                <div key={meal}>
                  {i>0 && <hr className="divider"/>}
                  <div style={{ padding:"12px 16px" }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:mealEntries.length?8:0 }}>
                      <span style={{ fontSize:13, fontWeight:500, color:"var(--text-secondary)" }}>{MEAL_LABELS[meal]}</span>
                      {cal>0 && <span style={{ fontSize:12, color:"var(--macro-calories)", fontWeight:600 }}>{formatCalories(cal)} kcal</span>}
                    </div>
                    {mealEntries.length===0
                      ? <p style={{ fontSize:13, color:"var(--text-tertiary)" }}>Nothing logged</p>
                      : mealEntries.map(e=>{
                          const f = foodMap.get(e.foodId); if (!f) return null;
                          return (
                            <div key={e.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"5px 0" }}>
                              <div>
                                <p style={{ fontSize:13, fontWeight:500 }}>{f.name}</p>
                                <p style={{ fontSize:11, color:"var(--text-tertiary)" }}>{e.servings}× · {f.servingSize}{f.servingUnit}</p>
                              </div>
                              <span style={{ fontSize:13, fontWeight:600, color:"var(--text-secondary)" }}>{formatCalories(f.calories*e.servings)}</span>
                            </div>
                          );
                        })
                    }
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
