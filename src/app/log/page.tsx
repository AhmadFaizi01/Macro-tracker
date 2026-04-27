"use client";

import { useState, useMemo, useEffect } from "react";
import { ChevronLeft, ChevronRight, Trash2, Plus } from "lucide-react";
import {
  useEntriesByDate, useFoods, useGoals, useDeleteEntry,
} from "@/hooks/use-db";
import { todayISO, dateLabel, formatCalories, formatMacro, pct } from "@/lib/utils";
import { useAddFoodStore } from "@/store/add-food";

const MEAL_ORDER = ["breakfast","lunch","dinner","snacks"] as const;
const MEAL_LABELS: Record<string,string> = { breakfast:"Breakfast", lunch:"Lunch", dinner:"Dinner", snacks:"Snacks" };
const MEAL_ICONS:  Record<string,string> = { breakfast:"🌅", lunch:"☀️", dinner:"🌙", snacks:"🍎" };

function addDays(iso:string, n:number) {
  const d = new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n);
  return d.toISOString().slice(0,10);
}
function shortWeekday(iso: string) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });
}
function dayNum(iso: string) {
  return new Date(iso + "T12:00:00").getDate();
}
function getWeekStart(iso: string) {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() - d.getDay());
  return d.toISOString().slice(0, 10);
}
function weekDays(weekStart: string) {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

function WeekStrip({ date, onSelect }: { date: string; onSelect: (d: string) => void }) {
  const today = todayISO();
  const [weekStart, setWeekStart] = useState(() => getWeekStart(date));
  const days = weekDays(weekStart);
  const canNext = addDays(weekStart, 7) <= today;

  return (
    <div style={{ background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 16, padding: "12px 8px 10px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 10 }}>
        <button onClick={() => setWeekStart(w => addDays(w, -7))}
          style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)", padding: "2px 6px", display: "flex" }}>
          <ChevronLeft size={16} />
        </button>
        <span style={{ flex: 1, textAlign: "center", fontSize: 11, fontWeight: 600, color: "var(--text-tertiary)", letterSpacing: 0.5 }}>
          {new Date(weekStart + "T12:00:00").toLocaleDateString("en-US", { month: "short", year: "numeric" })}
        </span>
        <button onClick={() => setWeekStart(w => addDays(w, 7))} disabled={!canNext}
          style={{ background: "none", border: "none", cursor: canNext ? "pointer" : "default", color: canNext ? "var(--text-secondary)" : "var(--text-tertiary)", padding: "2px 6px", display: "flex", opacity: canNext ? 1 : 0.3 }}>
          <ChevronRight size={16} />
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {days.map(d => {
          const active  = d === date;
          const isToday = d === today;
          const future  = d > today;
          return (
            <button key={d} onClick={() => !future && onSelect(d)} disabled={future}
              style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                padding: "6px 2px", borderRadius: 10, border: "none", cursor: future ? "default" : "pointer",
                background: active ? "var(--accent)" : isToday ? "var(--accent-dim)" : "transparent",
                opacity: future ? 0.25 : 1, transition: "background 0.15s",
              }}>
              <span style={{ fontSize: 8, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: active ? "#080808" : "var(--text-tertiary)" }}>
                {shortWeekday(d)}
              </span>
              <span className="num" style={{ fontSize: 18, fontWeight: active ? 600 : 300, color: active ? "#080808" : isToday ? "var(--accent)" : "var(--text-primary)", lineHeight: 1 }}>
                {dayNum(d)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function LogPage() {
  const setActiveDate = useAddFoodStore(s => s.setActiveDate);
  const openSheet     = useAddFoodStore(s => s.openSheet);
  const [date, setDate] = useState(todayISO());
  useEffect(() => { setActiveDate(date); }, [date, setActiveDate]);

  const { data: entries=[] } = useEntriesByDate(date);
  const { data: foods=[]   } = useFoods();
  const { data: goals      } = useGoals();

  const foodMap     = useMemo(()=>new Map(foods.map(f=>[f.id,f])),[foods]);
  const deleteEntry = useDeleteEntry();

  const totals = useMemo(()=>{
    let calories=0,protein=0,carbs=0,fat=0;
    for (const e of entries) {
      const f=foodMap.get(e.foodId); if(!f) continue;
      calories+=f.calories*e.servings; protein+=f.protein*e.servings;
      carbs+=f.carbs*e.servings;       fat+=f.fat*e.servings;
    }
    return { calories,protein,carbs,fat };
  },[entries,foodMap]);

  const calGoal = goals?.calories??2000;
  const isToday = date===todayISO();

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      <div>
        <div style={{ display:"flex", alignItems:"baseline", justifyContent:"space-between", marginBottom:8 }}>
          <h2>{isToday?"Today":dateLabel(date)}</h2>
          {!isToday&&<button onClick={()=>setDate(todayISO())} style={{ fontSize:12, color:"var(--accent)", background:"none", border:"none", cursor:"pointer" }}>Today</button>}
        </div>
        <WeekStrip date={date} onSelect={setDate}/>
      </div>

      <div className="card" style={{ padding:"14px 16px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:8 }}>
          <span style={{ fontSize:24, fontWeight:700, letterSpacing:"-1px" }}>
            {formatCalories(totals.calories)}<span style={{ fontSize:13, fontWeight:400, color:"var(--text-tertiary)", marginLeft:4 }}>kcal</span>
          </span>
          <span style={{ fontSize:13, color:totals.calories>calGoal?"var(--danger)":"var(--text-secondary)", fontWeight:500 }}>
            {totals.calories>calGoal?`+${formatCalories(totals.calories-calGoal)} over`:`${formatCalories(calGoal-totals.calories)} left`}
          </span>
        </div>
        <div className="progress-track" style={{ marginBottom:12 }}>
          <div className="progress-fill" style={{ width:`${pct(totals.calories,calGoal)}%`, background:totals.calories>calGoal?"var(--danger)":"var(--accent)" }}/>
        </div>
        <div style={{ display:"flex" }}>
          {[
            { label:"Protein", value:totals.protein, color:"var(--macro-protein)" },
            { label:"Carbs",   value:totals.carbs,   color:"var(--macro-carbs)"   },
            { label:"Fat",     value:totals.fat,     color:"var(--macro-fat)"     },
          ].map(({ label,value,color },i,arr)=>(
            <div key={label} style={{ flex:1, textAlign:"center", borderRight:i<arr.length-1?"1px solid var(--border)":"none" }}>
              <p style={{ fontSize:16, fontWeight:700, color }}>{formatMacro(value)}<span style={{ fontSize:11, fontWeight:400, color:"var(--text-tertiary)" }}>g</span></p>
              <p style={{ fontSize:11, color:"var(--text-tertiary)" }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="meals-grid">
        {MEAL_ORDER.map(meal=>{
          const mealEntries = entries.filter(e=>e.mealType===meal);
          const totalCal    = mealEntries.reduce((s,e)=>s+(foodMap.get(e.foodId)?.calories??0)*e.servings,0);
          return (
            <div key={meal} className="card" style={{ padding:0, overflow:"hidden" }}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 14px", borderBottom:mealEntries.length?"1px solid var(--border)":"none" }}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <span style={{ fontSize:20 }}>{MEAL_ICONS[meal]}</span>
                  <div>
                    <p style={{ fontSize:14, fontWeight:600 }}>{MEAL_LABELS[meal]}</p>
                    {totalCal>0&&<p style={{ fontSize:12, color:"var(--macro-calories)", fontWeight:500 }}>{formatCalories(totalCal)} kcal</p>}
                  </div>
                </div>
                <button onClick={()=>openSheet(meal)} style={{
                  all:"unset", display:"flex", alignItems:"center", gap:4,
                  padding:"6px 12px", borderRadius:99, boxSizing:"border-box",
                  border:"1px solid var(--accent)", background:"var(--accent-dim)",
                  color:"var(--accent)", fontSize:12, fontWeight:600, cursor:"pointer",
                }}>
                  <Plus size={12}/> Add
                </button>
              </div>
              {mealEntries.map((entry,i)=>{
                const food=foodMap.get(entry.foodId); if(!food) return null;
                return (
                  <div key={entry.id} style={{
                    display:"flex", alignItems:"center", justifyContent:"space-between",
                    padding:"11px 14px",
                    borderBottom:i<mealEntries.length-1?"1px solid var(--border-subtle)":"none",
                  }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:14, fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{food.name}</p>
                      <p style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:1 }}>
                        {(Math.round(entry.servings*100)/100)}× {food.servingSize}{food.servingUnit} · P{formatMacro(food.protein*entry.servings)} C{formatMacro(food.carbs*entry.servings)} F{formatMacro(food.fat*entry.servings)}g
                      </p>
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:10, marginLeft:10, flexShrink:0 }}>
                      <span style={{ fontSize:14, fontWeight:700 }}>{formatCalories(food.calories*entry.servings)}</span>
                      <button onClick={()=>deleteEntry.mutate({id:entry.id,date})} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-tertiary)", padding:4, display:"flex" }}>
                        <Trash2 size={15}/>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
