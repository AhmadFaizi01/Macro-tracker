"use client";

import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useEntriesByRange, useFoods, useGoals } from "@/hooks/use-db";
import { todayISO, formatCalories, formatMacro } from "@/lib/utils";
import type { Entry, Food } from "@/lib/db/types";

function addDays(iso:string, n:number) {
  const d = new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n);
  return d.toISOString().slice(0,10);
}
function shortDay(iso:string) {
  return new Date(iso+"T12:00:00").toLocaleDateString("en-US",{weekday:"short"});
}
function compute(entries:Entry[], foodMap:Map<string,Food>) {
  let calories=0,protein=0,carbs=0,fat=0;
  for (const e of entries) { const f=foodMap.get(e.foodId); if(!f) continue; calories+=f.calories*e.servings; protein+=f.protein*e.servings; carbs+=f.carbs*e.servings; fat+=f.fat*e.servings; }
  return { calories,protein,carbs,fat };
}

function CalTooltip({ active, payload, label }: { active?:boolean; payload?:{value:number}[]; label?:string }) {
  if (!active||!payload?.length) return null;
  return (
    <div style={{ background:"var(--bg-elevated)", border:"1px solid var(--border)", borderRadius:10, padding:"8px 12px", fontSize:13 }}>
      <p style={{ color:"var(--text-secondary)", marginBottom:4 }}>{label}</p>
      <p style={{ fontWeight:700, color:"var(--macro-calories)" }}>{formatCalories(payload[0].value)} kcal</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const today = todayISO();
  const start = addDays(today,-6);
  const { data: entries=[] } = useEntriesByRange(start, today);
  const { data: foods=[] } = useFoods();
  const { data: goals } = useGoals();
  const foodMap = useMemo(() => new Map(foods.map(f=>[f.id,f])),[foods]);

  const calGoal = goals?.calories??2000;
  const protGoal = goals?.protein??150;
  const carbGoal = goals?.carbs??200;
  const fatGoal = goals?.fat??67;

  const days = useMemo(() => Array.from({length:7},(_,i)=>{
    const date = addDays(today,i-6);
    const t = compute(entries.filter(e=>e.date===date), foodMap);
    return { date, label:shortDay(date), ...t, isToday:date===today };
  }), [entries,foodMap,today]);

  const logged = days.filter(d=>d.calories>0);
  const avg = (key:keyof typeof days[0]) => logged.length ? Math.round(logged.reduce((s,d)=>s+(d[key] as number),0)/logged.length) : 0;
  const avgCal=avg("calories"), avgProt=avg("protein"), avgCarbs=avg("carbs");

  const todayTotals = compute(entries.filter(e=>e.date===today), foodMap);
  const totalMacroCal = todayTotals.protein*4 + todayTotals.carbs*4 + todayTotals.fat*9;
  const pieData = totalMacroCal>0 ? [
    { name:"Protein", value:Math.round(todayTotals.protein*4), color:"var(--macro-protein)" },
    { name:"Carbs", value:Math.round(todayTotals.carbs*4), color:"var(--macro-carbs)" },
    { name:"Fat", value:Math.round(todayTotals.fat*9), color:"var(--macro-fat)" },
  ] : [];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
      <h1>Stats</h1>

      <div className="stats-grid">
        {/* Left col: tiles + chart */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {/* Summary tiles */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            {[
              { label:"Avg calories", value:avgCal?formatCalories(avgCal):"—", unit:"kcal", goal:`Goal ${formatCalories(calGoal)}`, color:"var(--macro-calories)" },
              { label:"Avg protein", value:avgProt?`${avgProt}`:"—", unit:"g", goal:`Goal ${protGoal}g`, color:"var(--macro-protein)" },
              { label:"Days logged", value:`${logged.length}`, unit:"/7", goal:"this week", color:"var(--teal-400)" },
              { label:"Avg carbs", value:avgCarbs?`${avgCarbs}`:"—", unit:"g", goal:`Goal ${carbGoal}g`, color:"var(--macro-carbs)" },
            ].map(({ label,value,unit,goal,color }) => (
              <div key={label} className="card" style={{ padding:"14px 14px" }}>
                <p style={{ fontSize:11, color:"var(--text-tertiary)", marginBottom:6, textTransform:"uppercase", letterSpacing:0.5 }}>{label}</p>
                <p style={{ fontSize:22, fontWeight:700, color, letterSpacing:"-0.5px" }}>{value}<span style={{ fontSize:13, fontWeight:400, color:"var(--text-tertiary)" }}>{unit}</span></p>
                <p style={{ fontSize:11, color:"var(--text-tertiary)", marginTop:4 }}>{goal}</p>
              </div>
            ))}
          </div>

          {/* Calorie chart */}
          <div className="card">
            <h3 style={{ marginBottom:16 }}>Calories — 7 days</h3>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={days} barCategoryGap="30%">
                <XAxis dataKey="label" tick={{ fontSize:11, fill:"var(--text-tertiary)" }} axisLine={false} tickLine={false} />
                <YAxis hide domain={[0,Math.max(calGoal*1.3,500)]} />
                <Tooltip content={<CalTooltip />} cursor={{ fill:"rgba(255,255,255,0.03)", radius:4 }} />
                <Bar dataKey="calories" radius={[6,6,0,0]}>
                  {days.map((d,i) => (
                    <Cell key={i} fill={d.calories===0?"var(--bg-elevated)":d.calories>calGoal?"var(--coral-600)":d.isToday?"var(--accent-muted)":"var(--accent)"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", justifyContent:"center", gap:16, marginTop:8 }}>
              {[{ c:"var(--accent)", l:"Under goal" },{ c:"var(--accent-muted)", l:"Today" },{ c:"var(--coral-600)", l:"Over goal" }].map(({ c,l }) => (
                <div key={l} style={{ display:"flex", alignItems:"center", gap:5 }}>
                  <div style={{ width:8,height:8,borderRadius:"50%",background:c }} />
                  <span style={{ fontSize:11, color:"var(--text-tertiary)" }}>{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right col: macro split */}
        <div className="card" style={{ height:"fit-content" }}>
          <h3 style={{ marginBottom:12 }}>Today&apos;s macro split</h3>
          {pieData.length===0 ? (
            <p style={{ fontSize:13, color:"var(--text-tertiary)" }}>No food logged today.</p>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
              <div style={{ display:"flex", justifyContent:"center" }}>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                      {pieData.map((e,i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {[
                  { label:"Protein", value:todayTotals.protein, goal:protGoal, color:"var(--macro-protein)" },
                  { label:"Carbs", value:todayTotals.carbs, goal:carbGoal, color:"var(--macro-carbs)" },
                  { label:"Fat", value:todayTotals.fat, goal:fatGoal, color:"var(--macro-fat)" },
                ].map(({ label,value,goal,color }) => (
                  <div key={label}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4, fontSize:12 }}>
                      <span style={{ color:"var(--text-secondary)" }}>{label}</span>
                      <span style={{ fontWeight:600, color }}>{formatMacro(value)}g<span style={{ color:"var(--text-tertiary)", fontWeight:400 }}>/{goal}g</span></span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width:`${Math.min(100,(value/goal)*100)}%`, background:color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
