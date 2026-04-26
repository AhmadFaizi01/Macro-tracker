"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Trash2, Plus, Search } from "lucide-react";
import {
  useEntriesByDate, useFoods, useGoals,
  useCreateEntry, useDeleteEntry, useFoodSearch,
  useEntriesByRange, useUpdateFood,
} from "@/hooks/use-db";
import { todayISO, dateLabel, formatCalories, formatMacro, pct } from "@/lib/utils";
import type { Entry, Food } from "@/lib/db/types";

const MEAL_ORDER = ["breakfast","lunch","dinner","snacks"] as const;
const MEAL_LABELS: Record<string,string> = { breakfast:"Breakfast", lunch:"Lunch", dinner:"Dinner", snacks:"Snacks" };
const MEAL_ICONS:  Record<string,string> = { breakfast:"🌅", lunch:"☀️", dinner:"🌙", snacks:"🍎" };

/* unit groups for the selector */
const UNITS = ["g","kg","ml","L","oz","fl oz","cup","tbsp","tsp","piece","slice"] as const;
type ServingUnit = typeof UNITS[number];

function addDays(iso:string, n:number) {
  const d = new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n);
  return d.toISOString().slice(0,10);
}
function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
}

/* Convert amount in selectedUnit to servings based on food's servingSize+servingUnit */
function calcServings(amount: number, selectedUnit: string, food: Food): number {
  if (!amount || amount <= 0) return 1;
  const su = food.servingUnit as string;
  // Same unit family → direct ratio
  if (selectedUnit === su) return amount / food.servingSize;
  // g ↔ kg
  if (selectedUnit === "g"  && su === "kg")  return (amount / 1000) / food.servingSize;
  if (selectedUnit === "kg" && su === "g")   return (amount * 1000) / food.servingSize;
  // ml ↔ L
  if (selectedUnit === "ml" && su === "L")   return (amount / 1000) / food.servingSize;
  if (selectedUnit === "L"  && su === "ml")  return (amount * 1000) / food.servingSize;
  // oz ↔ g (1 oz ≈ 28.35g)
  if (selectedUnit === "oz" && su === "g")   return (amount * 28.35) / food.servingSize;
  if (selectedUnit === "g"  && su === "oz")  return (amount / 28.35) / food.servingSize;
  // fl oz ↔ ml (1 fl oz ≈ 29.57ml)
  if (selectedUnit === "fl oz" && su === "ml") return (amount * 29.57) / food.servingSize;
  if (selectedUnit === "ml" && su === "fl oz") return (amount / 29.57) / food.servingSize;
  // cup ↔ ml (1 cup = 240ml)
  if (selectedUnit === "cup" && su === "ml") return (amount * 240) / food.servingSize;
  // tbsp ↔ ml (1 tbsp ≈ 14.79ml)
  if (selectedUnit === "tbsp" && su === "ml") return (amount * 14.79) / food.servingSize;
  // tsp ↔ ml (1 tsp ≈ 4.93ml)
  if (selectedUnit === "tsp" && su === "ml") return (amount * 4.93) / food.servingSize;
  // fallback: treat amount as multiplier of servings
  return amount;
}

/* ─── Editable field ─── */
function EditField({ label, value, unit, color, onChange }: {
  label:string; value:number; unit:string; color:string; onChange:(v:number)=>void;
}) {
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState(String(Math.round(value*10)/10));

  function commit() {
    const n = parseFloat(raw);
    if (!isNaN(n) && n >= 0) onChange(n);
    setEditing(false);
  }

  if (editing) return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", gap:3, alignItems:"center" }}>
      <span style={{ fontSize:10, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5 }}>{label}</span>
      <input
        autoFocus type="number" value={raw}
        onChange={e=>setRaw(e.target.value)}
        onBlur={commit}
        onKeyDown={e=>e.key==="Enter"&&commit()}
        style={{
          width:"100%", padding:"7px 8px", borderRadius:8,
          border:"1px solid var(--accent)",
          background:"var(--bg-elevated)", color:"var(--text-primary)",
          fontSize:14, fontWeight:700, outline:"none",
          boxSizing:"border-box", textAlign:"center",
        }}
      />
      <span style={{ fontSize:10, color:"var(--text-tertiary)" }}>{unit}</span>
    </div>
  );

  return (
    <button
      onClick={()=>{ setRaw(String(Math.round(value*10)/10)); setEditing(true); }}
      style={{
        flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3,
        background:"none", border:"none", cursor:"pointer", padding:"10px 6px", borderRadius:10,
        width:"100%",
      }}
    >
      <span style={{ fontSize:10, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5 }}>{label}</span>
      <span style={{ fontSize:18, fontWeight:700, color, lineHeight:1.2 }}>{Math.round(value*10)/10}</span>
      <span style={{ fontSize:10, color:"var(--text-tertiary)" }}>{unit}</span>
    </button>
  );
}

/* ─── Food label editor ─── */
function FoodEditor({ food: initialFood, date, meal, onClose }: {
  food:Food; date:string; meal:string; onClose:()=>void;
}) {
  const defaultUnit: ServingUnit = (UNITS.includes(initialFood.servingUnit as ServingUnit)
    ? initialFood.servingUnit : "g") as ServingUnit;

  const [amount, setAmount]   = useState(String(initialFood.servingSize));
  const [unit,   setUnit]     = useState<ServingUnit>(defaultUnit);
  const [overrides, setOverrides] = useState({
    calories:     initialFood.calories,
    protein:      initialFood.protein,
    carbs:        initialFood.carbs,
    fat:          initialFood.fat,
    fiber:        initialFood.fiber     ?? 0,
    sugar:        initialFood.sugar     ?? 0,
    sodium:       initialFood.sodium    ?? 0,
    saturatedFat: initialFood.saturatedFat ?? 0,
  });

  const createEntry = useCreateEntry();
  const updateFood  = useUpdateFood();

  const parsedAmount = parseFloat(amount) || 0;
  const servings     = calcServings(parsedAmount, unit, initialFood);
  const scaledCal    = Math.round(overrides.calories * servings);

  async function submit() {
    if (servings <= 0) return;
    const changed =
      overrides.calories !== initialFood.calories ||
      overrides.protein  !== initialFood.protein  ||
      overrides.carbs    !== initialFood.carbs     ||
      overrides.fat      !== initialFood.fat;
    if (changed) {
      await updateFood.mutateAsync({ id: initialFood.id, data: {
        calories: overrides.calories, protein: overrides.protein,
        carbs: overrides.carbs,       fat: overrides.fat,
        fiber: overrides.fiber,       sugar: overrides.sugar,
        sodium: overrides.sodium,     saturatedFat: overrides.saturatedFat,
      }});
    }
    await createEntry.mutateAsync({
      date, time: nowTime(),
      mealType: meal as "breakfast"|"lunch"|"dinner"|"snacks",
      foodId: initialFood.id,
      servings: Math.round(servings * 1000) / 1000,
    });
    onClose();
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", flex:1, overflow:"hidden" }}>
      {/* Food name */}
      <div style={{ padding:"14px 16px 12px", borderBottom:"1px solid var(--border)" }}>
        <p style={{ fontWeight:600, fontSize:16, marginBottom:2 }}>{initialFood.name}</p>
        {initialFood.brand && <p style={{ fontSize:12, color:"var(--text-tertiary)" }}>{initialFood.brand}</p>}
      </div>

      {/* Amount + unit row */}
      <div style={{ padding:"12px 16px", borderBottom:"1px solid var(--border)", background:"var(--bg-elevated)" }}>
        <p style={{ fontSize:11, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5, marginBottom:8, fontWeight:500 }}>Amount</p>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <input
            type="number"
            min="0"
            step="1"
            value={amount}
            onChange={e=>setAmount(e.target.value)}
            className="input"
            style={{ flex:1, textAlign:"center", fontWeight:700, fontSize:20, padding:"10px 12px" }}
          />
          {/* Unit selector */}
          <div style={{ display:"flex", gap:4, flexWrap:"wrap", flex:2 }}>
            {UNITS.map(u => (
              <button
                key={u}
                onClick={()=>setUnit(u)}
                style={{
                  padding:"6px 10px", borderRadius:8,
                  border:`1px solid ${unit===u ? "var(--accent)" : "var(--border)"}`,
                  background: unit===u ? "var(--accent-dim)" : "var(--bg-card)",
                  color: unit===u ? "var(--accent)" : "var(--text-tertiary)",
                  fontSize:12, fontWeight:500, cursor:"pointer",
                  transition:"all 0.15s",
                }}
              >
                {u}
              </button>
            ))}
          </div>
        </div>
        {/* Preview total */}
        <div style={{ marginTop:10, padding:"8px 12px", background:"var(--bg-card)", borderRadius:8, border:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:12, color:"var(--text-secondary)" }}>
            {parsedAmount}{unit} = {(Math.round(servings*100)/100)} serving{servings!==1?"s":""}
          </span>
          <span style={{ fontSize:14, fontWeight:700, color:"var(--macro-calories)" }}>{scaledCal} kcal</span>
        </div>
      </div>

      {/* Nutrition label */}
      <div style={{ flex:1, overflowY:"auto", padding:"12px 16px", display:"flex", flexDirection:"column", gap:8 }}>
        <p style={{ fontSize:11, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5, fontWeight:500 }}>
          Nutrition facts <span style={{ fontWeight:400 }}>— tap to edit per serving</span>
        </p>

        {/* Calories big row */}
        <div style={{ background:"var(--bg-elevated)", borderRadius:12, padding:"4px 8px", border:"1px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:14, fontWeight:600, paddingLeft:6 }}>Calories</span>
          <EditField label="" value={overrides.calories} unit="kcal" color="var(--macro-calories)"
            onChange={v=>setOverrides(o=>({...o,calories:v}))}/>
          {servings!==1 && <span style={{ fontSize:12, color:"var(--text-tertiary)", whiteSpace:"nowrap", paddingRight:6 }}>= {scaledCal} total</span>}
        </div>

        {/* Main macros 3-col */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
          {([
            { key:"protein",  label:"Protein",  unit:"g", color:"var(--macro-protein)" },
            { key:"carbs",    label:"Carbs",    unit:"g", color:"var(--macro-carbs)"   },
            { key:"fat",      label:"Fat",      unit:"g", color:"var(--macro-fat)"     },
          ] as const).map(({ key, label, unit:u, color }) => (
            <div key={key} style={{ background:"var(--bg-elevated)", borderRadius:10, border:"1px solid var(--border)" }}>
              <EditField label={label} unit={u} color={color}
                value={(overrides as Record<string,number>)[key]}
                onChange={v=>setOverrides(o=>({...o,[key]:v}))}/>
            </div>
          ))}
        </div>

        {/* Secondary macros 2-col */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {([
            { key:"fiber",       label:"Fiber",    unit:"g",  color:"var(--macro-fiber)"  },
            { key:"sugar",       label:"Sugar",    unit:"g",  color:"var(--macro-sugar)"  },
            { key:"sodium",      label:"Sodium",   unit:"mg", color:"var(--macro-sodium)" },
            { key:"saturatedFat",label:"Sat. fat", unit:"g",  color:"var(--macro-fat)"    },
          ] as const).map(({ key, label, unit:u, color }) => (
            <div key={key} style={{ background:"var(--bg-elevated)", borderRadius:10, border:"1px solid var(--border)" }}>
              <EditField label={label} unit={u} color={color}
                value={(overrides as Record<string,number>)[key]}
                onChange={v=>setOverrides(o=>({...o,[key]:v}))}/>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:"12px 16px 8px", borderTop:"1px solid var(--border)" }}>
        <button onClick={submit} disabled={createEntry.isPending || servings<=0} className="btn-primary">
          {createEntry.isPending ? "Adding…" : `Add to ${MEAL_LABELS[meal]}`}
        </button>
      </div>
    </div>
  );
}

/* ─── Food row ─── */
function FoodRow({ food, onSelect }: { food:Food; onSelect:()=>void }) {
  return (
    <button onClick={onSelect} style={{
      width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between",
      padding:"12px 16px", borderBottom:"1px solid var(--border-subtle)",
      background:"none", border:"none", cursor:"pointer", textAlign:"left",
    }}>
      <div style={{ flex:1, minWidth:0 }}>
        <p style={{ fontSize:14, fontWeight:500, color:"var(--text-primary)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{food.name}</p>
        <p style={{ fontSize:12, color:"var(--text-tertiary)", marginTop:2 }}>
          {food.servingSize}{food.servingUnit} · P{formatMacro(food.protein)} C{formatMacro(food.carbs)} F{formatMacro(food.fat)}g
        </p>
      </div>
      <div style={{ textAlign:"right", marginLeft:12, flexShrink:0 }}>
        <p style={{ fontSize:14, fontWeight:700, color:"var(--macro-calories)" }}>{formatCalories(food.calories)}</p>
        <p style={{ fontSize:10, color:"var(--text-tertiary)" }}>kcal</p>
      </div>
    </button>
  );
}

/* ─── Add food sheet ─── */
function AddFoodSheet({ date, defaultMeal, recentFoods, onClose }: {
  date:string; defaultMeal:string; recentFoods:Food[]; onClose:()=>void;
}) {
  const [query,    setQuery]    = useState("");
  const [meal,     setMeal]     = useState(defaultMeal);
  const [selected, setSelected] = useState<Food|null>(null);
  const { data: results=[] }    = useFoodSearch(query);
  const displayList = query.trim() ? results : results.slice(0,25);

  return (
    <div className="sheet-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="sheet">
        <div className="sheet-handle"/>

        {/* Meal selector */}
        <div style={{ display:"flex", gap:6, padding:"4px 16px 12px", overflowX:"auto" }}>
          {MEAL_ORDER.map(m=>(
            <button key={m} onClick={()=>setMeal(m)} style={{
              padding:"6px 14px", borderRadius:99,
              border:`1px solid ${meal===m?"var(--accent)":"var(--border)"}`,
              fontSize:12, fontWeight:500, cursor:"pointer", whiteSpace:"nowrap",
              background: meal===m ? "var(--accent-dim)" : "var(--bg-elevated)",
              color: meal===m ? "var(--accent)" : "var(--text-secondary)",
              transition:"all 0.15s",
            }}>
              {MEAL_ICONS[m]} {MEAL_LABELS[m]}
            </button>
          ))}
        </div>

        {!selected ? (
          <>
            <div style={{ padding:"0 16px 10px", borderBottom:"1px solid var(--border)" }}>
              <div style={{ position:"relative" }}>
                <Search size={15} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--text-tertiary)" }}/>
                <input autoFocus value={query} onChange={e=>setQuery(e.target.value)}
                  placeholder="Search foods…" className="input" style={{ paddingLeft:38 }}/>
              </div>
            </div>
            <div style={{ overflowY:"auto", flex:1 }}>
              {!query.trim() && recentFoods.length>0 && (
                <>
                  <div style={{ padding:"10px 16px 6px" }}>
                    <span style={{ fontSize:11, fontWeight:600, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5 }}>Recent</span>
                  </div>
                  {recentFoods.slice(0,6).map(f=>(
                    <FoodRow key={f.id} food={f} onSelect={()=>setSelected(f)}/>
                  ))}
                  <div style={{ padding:"10px 16px 6px", borderTop:"1px solid var(--border)", marginTop:4 }}>
                    <span style={{ fontSize:11, fontWeight:600, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5 }}>All foods</span>
                  </div>
                </>
              )}
              {displayList.map(f=>(
                <FoodRow key={f.id} food={f} onSelect={()=>setSelected(f)}/>
              ))}
            </div>
          </>
        ) : (
          <>
            <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 16px", borderBottom:"1px solid var(--border)" }}>
              <button onClick={()=>setSelected(null)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-secondary)", padding:4, display:"flex" }}>
                <ChevronLeft size={20}/>
              </button>
              <span style={{ fontSize:14, color:"var(--text-secondary)" }}>{MEAL_ICONS[meal]} {MEAL_LABELS[meal]}</span>
            </div>
            <FoodEditor food={selected} date={date} meal={meal} onClose={onClose}/>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── Log page ─── */
export default function LogPage() {
  const [date,    setDate]    = useState(todayISO());
  const [addMeal, setAddMeal] = useState<string|null>(null);

  const { data: entries=[]      } = useEntriesByDate(date);
  const { data: foods=[]        } = useFoods();
  const { data: goals           } = useGoals();
  const { data: recentEntries=[] } = useEntriesByRange(addDays(todayISO(),-7), todayISO());

  const foodMap     = useMemo(()=>new Map(foods.map(f=>[f.id,f])),[foods]);
  const deleteEntry = useDeleteEntry();

  const recentFoods = useMemo(()=>{
    const seen = new Set<string>(); const result:Food[]=[];
    for (const e of [...recentEntries].reverse()) {
      if (!seen.has(e.foodId)) { seen.add(e.foodId); const f=foodMap.get(e.foodId); if(f) result.push(f); }
    }
    return result;
  },[recentEntries,foodMap]);

  const totals = useMemo(()=>{
    let calories=0,protein=0,carbs=0,fat=0;
    for (const e of entries) { const f=foodMap.get(e.foodId); if(!f) continue; calories+=f.calories*e.servings; protein+=f.protein*e.servings; carbs+=f.carbs*e.servings; fat+=f.fat*e.servings; }
    return { calories,protein,carbs,fat };
  },[entries,foodMap]);

  const calGoal = goals?.calories??2000;
  const isToday = date===todayISO();

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {/* Date nav */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <button onClick={()=>setDate(d=>addDays(d,-1))} style={{ background:"none", border:"1px solid var(--border)", cursor:"pointer", color:"var(--text-secondary)", padding:"6px 8px", borderRadius:10, display:"flex" }}>
          <ChevronLeft size={20}/>
        </button>
        <div style={{ textAlign:"center" }}>
          <h2>{isToday?"Today":dateLabel(date)}</h2>
          {!isToday&&<button onClick={()=>setDate(todayISO())} style={{ fontSize:12, color:"var(--accent)", background:"none", border:"none", cursor:"pointer", marginTop:2 }}>Back to today</button>}
        </div>
        <button onClick={()=>setDate(d=>addDays(d,1))} disabled={date>=todayISO()}
          style={{ background:"none", border:"1px solid var(--border)", cursor:date>=todayISO()?"default":"pointer", color:date>=todayISO()?"var(--text-tertiary)":"var(--text-secondary)", padding:"6px 8px", borderRadius:10, display:"flex", opacity:date>=todayISO()?0.3:1 }}>
          <ChevronRight size={20}/>
        </button>
      </div>

      {/* Summary */}
      <div className="card" style={{ padding:"14px 16px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:8 }}>
          <span style={{ fontSize:24, fontWeight:700, letterSpacing:"-1px" }}>{formatCalories(totals.calories)}<span style={{ fontSize:13, fontWeight:400, color:"var(--text-tertiary)", marginLeft:4 }}>kcal</span></span>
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

      {/* Meal cards */}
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
              <button onClick={()=>setAddMeal(meal)} style={{
                display:"flex", alignItems:"center", gap:4,
                padding:"6px 12px", borderRadius:99,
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

      {addMeal&&(
        <AddFoodSheet date={date} defaultMeal={addMeal} recentFoods={recentFoods} onClose={()=>setAddMeal(null)}/>
      )}
    </div>
  );
}
