"use client";

import { useState, useMemo } from "react";
import { ChevronLeft } from "lucide-react";
import {
  useFoods, useCreateEntry,
  useEntriesByRange, useUpdateFood, useCreateFood,
} from "@/hooks/use-db";
import { todayISO, formatCalories, formatMacro } from "@/lib/utils";
import { useAddFoodStore } from "@/store/add-food";
import type { Food } from "@/lib/db/types";

const MEAL_ORDER = ["breakfast","lunch","dinner","snacks"] as const;
const MEAL_LABELS: Record<string,string> = { breakfast:"Breakfast", lunch:"Lunch", dinner:"Dinner", snacks:"Snacks" };
const MEAL_ICONS:  Record<string,string> = { breakfast:"🌅", lunch:"☀️", dinner:"🌙", snacks:"🍎" };
const UNITS = ["g","kg","ml","L","oz","fl oz","cup","tbsp","tsp","piece","slice"] as const;
type ServingUnit = typeof UNITS[number];

function addDays(iso:string, n:number) {
  const d = new Date(iso+"T12:00:00"); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10);
}
function nowTime() {
  const d = new Date(); return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
}
function calcServings(amount:number, selectedUnit:string, food:Food) {
  if (!amount||amount<=0) return 1;
  const su = food.servingUnit as string;
  if (selectedUnit===su) return amount/food.servingSize;
  if (selectedUnit==="g"  &&su==="kg")  return (amount/1000)/food.servingSize;
  if (selectedUnit==="kg" &&su==="g")   return (amount*1000)/food.servingSize;
  if (selectedUnit==="ml" &&su==="L")   return (amount/1000)/food.servingSize;
  if (selectedUnit==="L"  &&su==="ml")  return (amount*1000)/food.servingSize;
  if (selectedUnit==="oz" &&su==="g")   return (amount*28.35)/food.servingSize;
  if (selectedUnit==="g"  &&su==="oz")  return (amount/28.35)/food.servingSize;
  if (selectedUnit==="fl oz"&&su==="ml") return (amount*29.57)/food.servingSize;
  if (selectedUnit==="cup"  &&su==="ml") return (amount*240)/food.servingSize;
  if (selectedUnit==="tbsp" &&su==="ml") return (amount*14.79)/food.servingSize;
  if (selectedUnit==="tsp"  &&su==="ml") return (amount*4.93)/food.servingSize;
  return amount;
}

const unitSelectStyle: React.CSSProperties = {
  background: "var(--bg-elevated)",
  border: "1px solid var(--border)",
  borderRadius: 10,
  color: "var(--text-primary)",
  fontSize: 13,
  fontWeight: 500,
  padding: "10px 12px",
  outline: "none",
  cursor: "pointer",
  appearance: "none",
  WebkitAppearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
  paddingRight: 30,
};

function MacroInput({ label, value, unit, color, onChange }: {
  label:string; value:string; unit:string; color:string; onChange:(v:string)=>void;
}) {
  return (
    <div style={{ background:"var(--bg-elevated)", border:"1px solid var(--border)", borderRadius:10, padding:"10px 10px 8px" }}>
      <label className="lbl" style={{ display:"block", marginBottom:6 }}>{label}</label>
      <div style={{ display:"flex", alignItems:"baseline", gap:4 }}>
        <input
          type="number" min="0" value={value}
          onChange={e=>onChange(e.target.value)}
          style={{ flex:1, background:"none", border:"none", outline:"none",
            color, fontFamily:"var(--font-serif,'Cormorant Garamond'),serif",
            fontSize:20, fontWeight:400, width:"100%" }}
        />
        <span style={{ fontSize:10, color:"var(--text-tertiary)", flexShrink:0 }}>{unit}</span>
      </div>
    </div>
  );
}

function EditField({ label, value, unit, color, onChange }: {
  label:string; value:number; unit:string; color:string; onChange:(v:number)=>void;
}) {
  const [editing, setEditing] = useState(false);
  const [raw, setRaw] = useState(String(Math.round(value*10)/10));
  function commit() { const n=parseFloat(raw); if(!isNaN(n)&&n>=0) onChange(n); setEditing(false); }
  if (editing) return (
    <div style={{ flex:1, display:"flex", flexDirection:"column", gap:3, alignItems:"center" }}>
      <span style={{ fontSize:10, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5 }}>{label}</span>
      <input autoFocus type="number" value={raw} onChange={e=>setRaw(e.target.value)}
        onBlur={commit} onKeyDown={e=>e.key==="Enter"&&commit()}
        style={{ width:"100%", padding:"7px 8px", borderRadius:8, border:"1px solid var(--accent)",
          background:"var(--bg-elevated)", color:"var(--text-primary)", fontSize:14, fontWeight:700,
          outline:"none", boxSizing:"border-box", textAlign:"center" }}/>
      <span style={{ fontSize:10, color:"var(--text-tertiary)" }}>{unit}</span>
    </div>
  );
  return (
    <button onClick={()=>{setRaw(String(Math.round(value*10)/10));setEditing(true);}}
      style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3,
        background:"none", border:"none", cursor:"pointer", padding:"10px 6px", borderRadius:10, width:"100%" }}>
      <span style={{ fontSize:10, color:"var(--text-tertiary)", textTransform:"uppercase", letterSpacing:0.5 }}>{label}</span>
      <span style={{ fontSize:18, fontWeight:700, color, lineHeight:1.2 }}>{Math.round(value*10)/10}</span>
      <span style={{ fontSize:10, color:"var(--text-tertiary)" }}>{unit}</span>
    </button>
  );
}

function FoodEditor({ food, date, meal, onClose, onBack }: {
  food:Food; date:string; meal:string; onClose:()=>void; onBack:()=>void;
}) {
  const defaultUnit = (UNITS.includes(food.servingUnit as ServingUnit)?food.servingUnit:"g") as ServingUnit;
  const [amount, setAmount] = useState(String(food.servingSize));
  const [unit,   setUnit]   = useState<ServingUnit>(defaultUnit);
  const [overrides, setOverrides] = useState({
    calories:food.calories, protein:food.protein, carbs:food.carbs, fat:food.fat,
    fiber:food.fiber??0, sugar:food.sugar??0, sodium:food.sodium??0, saturatedFat:food.saturatedFat??0,
  });
  const createEntry = useCreateEntry();
  const updateFood  = useUpdateFood();
  const parsedAmount = parseFloat(amount)||0;
  const servings     = calcServings(parsedAmount, unit, food);
  const scaledCal    = Math.round(overrides.calories*servings);

  async function submit() {
    if (servings<=0) return;
    const changed = overrides.calories!==food.calories||overrides.protein!==food.protein||overrides.carbs!==food.carbs||overrides.fat!==food.fat;
    if (changed) await updateFood.mutateAsync({ id:food.id, data:{...overrides} });
    await createEntry.mutateAsync({ date, time:nowTime(), mealType:meal as "breakfast"|"lunch"|"dinner"|"snacks", foodId:food.id, servings:Math.round(servings*1000)/1000 });
    onClose();
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", flex:1, overflow:"hidden" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 16px", borderBottom:"1px solid var(--border)" }}>
        <button onClick={onBack} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-secondary)", padding:4, display:"flex" }}>
          <ChevronLeft size={20}/>
        </button>
        <div>
          <p style={{ fontWeight:600, fontSize:15 }}>{food.name}</p>
          {food.brand && <p style={{ fontSize:11, color:"var(--text-tertiary)" }}>{food.brand}</p>}
        </div>
      </div>

      <div style={{ padding:"12px 16px", borderBottom:"1px solid var(--border)", background:"var(--bg-elevated)" }}>
        <p className="lbl" style={{ marginBottom:8 }}>Amount</p>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <input type="number" min="0" value={amount} onChange={e=>setAmount(e.target.value)}
            className="input" style={{ flex:1, textAlign:"center", fontFamily:"var(--font-serif,'Cormorant Garamond'),serif", fontSize:22, fontWeight:400, padding:"10px 12px" }}/>
          <select value={unit} onChange={e=>setUnit(e.target.value as ServingUnit)} style={{ ...unitSelectStyle, minWidth:90 }}>
            {UNITS.map(u=><option key={u} value={u}>{u}</option>)}
          </select>
        </div>
        <div style={{ marginTop:10, padding:"8px 12px", background:"var(--bg-card)", borderRadius:8, border:"1px solid var(--border)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:12, color:"var(--text-secondary)" }}>{parsedAmount}{unit} = {Math.round(servings*100)/100} serving{servings!==1?"s":""}</span>
          <span className="num" style={{ fontSize:16, color:"var(--macro-calories)" }}>{scaledCal} kcal</span>
        </div>
      </div>

      <div style={{ flex:1, overflowY:"auto", padding:"12px 16px", display:"flex", flexDirection:"column", gap:8 }}>
        <p className="lbl">Nutrition facts <span style={{ fontWeight:400, textTransform:"none", letterSpacing:0 }}>— tap to edit</span></p>
        <div style={{ background:"var(--bg-elevated)", borderRadius:12, padding:"4px 8px", border:"1px solid var(--border)", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:14, fontWeight:600, paddingLeft:6 }}>Calories</span>
          <EditField label="" value={overrides.calories} unit="kcal" color="var(--macro-calories)" onChange={v=>setOverrides(o=>({...o,calories:v}))}/>
          {servings!==1&&<span style={{ fontSize:12, color:"var(--text-tertiary)", whiteSpace:"nowrap", paddingRight:6 }}>= {scaledCal} total</span>}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
          {([{key:"protein",label:"Protein",unit:"g",color:"var(--macro-protein)"},{key:"carbs",label:"Carbs",unit:"g",color:"var(--macro-carbs)"},{key:"fat",label:"Fat",unit:"g",color:"var(--macro-fat)"}] as const).map(({key,label,unit:u,color})=>(
            <div key={key} style={{ background:"var(--bg-elevated)", borderRadius:10, border:"1px solid var(--border)" }}>
              <EditField label={label} unit={u} color={color} value={(overrides as Record<string,number>)[key]} onChange={v=>setOverrides(o=>({...o,[key]:v}))}/>
            </div>
          ))}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {([{key:"fiber",label:"Fiber",unit:"g",color:"var(--macro-fiber)"},{key:"sugar",label:"Sugar",unit:"g",color:"var(--macro-sugar)"},{key:"sodium",label:"Sodium",unit:"mg",color:"var(--macro-sodium)"},{key:"saturatedFat",label:"Sat. fat",unit:"g",color:"var(--macro-fat)"}] as const).map(({key,label,unit:u,color})=>(
            <div key={key} style={{ background:"var(--bg-elevated)", borderRadius:10, border:"1px solid var(--border)" }}>
              <EditField label={label} unit={u} color={color} value={(overrides as Record<string,number>)[key]} onChange={v=>setOverrides(o=>({...o,[key]:v}))}/>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:"12px 16px 8px", borderTop:"1px solid var(--border)" }}>
        <button onClick={submit} disabled={createEntry.isPending||servings<=0} className="btn-primary">
          {createEntry.isPending?"Adding…":`Add to ${MEAL_LABELS[meal]}`}
        </button>
      </div>
    </div>
  );
}

function CustomFoodForm({ meal, date, onClose }: { meal:string; date:string; onClose:()=>void }) {
  const [name,    setName]    = useState("");
  const [amount,  setAmount]  = useState("100");
  const [unit,    setUnit]    = useState<ServingUnit>("g");
  const [cals,    setCals]    = useState("");
  const [protein, setProtein] = useState("");
  const [carbs,   setCarbs]   = useState("");
  const [fat,     setFat]     = useState("");
  const [fiber,   setFiber]   = useState("");
  const [sugar,   setSugar]   = useState("");
  const [sodium,  setSodium]  = useState("");

  const createFood  = useCreateFood();
  const createEntry = useCreateEntry();
  const canLog = name.trim() && parseFloat(amount)>0 && parseFloat(cals)>=0;

  async function log() {
    if (!canLog) return;
    const food = await createFood.mutateAsync({
      name: name.trim(),
      servingSize: parseFloat(amount),
      servingUnit: unit,
      calories:    parseFloat(cals)||0,
      protein:     parseFloat(protein)||0,
      carbs:       parseFloat(carbs)||0,
      fat:         parseFloat(fat)||0,
      fiber:       parseFloat(fiber)||0,
      sugar:       parseFloat(sugar)||0,
      sodium:      parseFloat(sodium)||0,
    });
    await createEntry.mutateAsync({
      date, time:nowTime(),
      mealType: meal as "breakfast"|"lunch"|"dinner"|"snacks",
      foodId: food.id,
      servings: 1,
    });
    onClose();
  }

  return (
    <div style={{ flex:1, overflowY:"auto", padding:"14px 16px", display:"flex", flexDirection:"column", gap:10 }}>
      {/* Name */}
      <div style={{ background:"var(--bg-elevated)", border:"1px solid var(--border)", borderRadius:12, padding:"10px 14px" }}>
        <label className="lbl" style={{ display:"block", marginBottom:6 }}>Food name</label>
        <input
          autoFocus value={name} onChange={e=>setName(e.target.value)}
          placeholder="e.g. Apple, Chicken breast…"
          style={{ width:"100%", background:"none", border:"none", outline:"none",
            color:"var(--text-primary)", fontFamily:"var(--font-sans,'Outfit'),sans-serif",
            fontSize:15, fontWeight:500 }}
        />
      </div>

      {/* Amount + unit */}
      <div style={{ display:"flex", gap:8 }}>
        <div style={{ flex:1, background:"var(--bg-elevated)", border:"1px solid var(--border)", borderRadius:12, padding:"10px 14px" }}>
          <label className="lbl" style={{ display:"block", marginBottom:6 }}>Amount</label>
          <input type="number" min="0" value={amount} onChange={e=>setAmount(e.target.value)}
            style={{ width:"100%", background:"none", border:"none", outline:"none",
              color:"var(--text-primary)", fontFamily:"var(--font-serif,'Cormorant Garamond'),serif",
              fontSize:22, fontWeight:400 }}/>
        </div>
        <div style={{ background:"var(--bg-elevated)", border:"1px solid var(--border)", borderRadius:12, padding:"10px 14px", display:"flex", flexDirection:"column", justifyContent:"space-between" }}>
          <label className="lbl" style={{ display:"block", marginBottom:6 }}>Unit</label>
          <select value={unit} onChange={e=>setUnit(e.target.value as ServingUnit)} style={{ ...unitSelectStyle, fontSize:14 }}>
            {UNITS.map(u=><option key={u} value={u}>{u}</option>)}
          </select>
        </div>
      </div>

      {/* Main macros */}
      <p className="lbl" style={{ marginTop:4 }}>Nutrition per serving</p>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
        <MacroInput label="Calories" value={cals}    unit="kcal" color="var(--macro-calories)" onChange={setCals}/>
        <MacroInput label="Protein"  value={protein} unit="g"    color="var(--macro-protein)"  onChange={setProtein}/>
        <MacroInput label="Carbs"    value={carbs}   unit="g"    color="var(--macro-carbs)"    onChange={setCarbs}/>
        <MacroInput label="Fat"      value={fat}     unit="g"    color="var(--macro-fat)"      onChange={setFat}/>
      </div>

      {/* Optional macros */}
      <p className="lbl" style={{ marginTop:2 }}>Optional</p>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8 }}>
        <MacroInput label="Fiber"  value={fiber}  unit="g"  color="var(--macro-fiber)"  onChange={setFiber}/>
        <MacroInput label="Sugar"  value={sugar}  unit="g"  color="var(--macro-sugar)"  onChange={setSugar}/>
        <MacroInput label="Sodium" value={sodium} unit="mg" color="var(--macro-sodium)" onChange={setSodium}/>
      </div>

      <button onClick={log} disabled={!canLog||createFood.isPending||createEntry.isPending} className="btn-primary" style={{ marginTop:4 }}>
        {createFood.isPending||createEntry.isPending ? "Adding…" : `Log to ${MEAL_LABELS[meal]}`}
      </button>
    </div>
  );
}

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
        <p className="num" style={{ fontSize:15, color:"var(--macro-calories)" }}>{formatCalories(food.calories)}</p>
        <p style={{ fontSize:10, color:"var(--text-tertiary)" }}>kcal</p>
      </div>
    </button>
  );
}

export function GlobalAddFoodSheet() {
  const { open, defaultMeal, date: activeDate, closeSheet } = useAddFoodStore();
  const [meal,     setMeal]     = useState(defaultMeal);
  const [selected, setSelected] = useState<Food|null>(null);

  const today = activeDate;
  const { data: foods=[] }         = useFoods();
  const { data: recentEntries=[] } = useEntriesByRange(addDays(today,-30), today);
  const foodMap = useMemo(()=>new Map(foods.map(f=>[f.id,f])),[foods]);

  // All unique foods the user has ever logged (any meal)
  const everLogged = useMemo(()=>{
    const seen=new Set<string>(); const out:Food[]=[];
    for (const e of [...recentEntries].reverse()) {
      if (!seen.has(e.foodId)) { seen.add(e.foodId); const f=foodMap.get(e.foodId); if(f) out.push(f); }
    }
    return out;
  },[recentEntries,foodMap]);

  // Foods logged for the currently selected meal, ordered by recency
  const mealFoods = useMemo(()=>{
    const seen=new Set<string>(); const out:Food[]=[];
    for (const e of [...recentEntries].filter(e=>e.mealType===meal).reverse()) {
      if (!seen.has(e.foodId)) { seen.add(e.foodId); const f=foodMap.get(e.foodId); if(f) out.push(f); }
    }
    return out;
  },[recentEntries,foodMap,meal]);

  const hasHistory = everLogged.length > 0;
  const [tab, setTab] = useState<"quick"|"custom">(hasHistory ? "quick" : "custom");

  function handleClose() { closeSheet(); setSelected(null); setTab(hasHistory?"quick":"custom"); }

  if (!open) return null;

  return (
    <div className="sheet-overlay" onClick={e=>e.target===e.currentTarget&&handleClose()}>
      <div className="sheet">
        <div className="sheet-handle"/>

        {/* Header */}
        <div style={{ padding:"4px 20px 16px", borderBottom:"1px solid var(--border)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:10 }}>
            <p className="num" style={{ fontSize:20, fontWeight:400 }}>Log Food</p>
            <span style={{ fontSize:11, color:"var(--accent)", fontWeight:600 }}>
              {activeDate === todayISO() ? "Today" : new Date(activeDate+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}
            </span>
          </div>

          {/* Meal tabs */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8, marginBottom:14, width:"100%" }}>
            {MEAL_ORDER.map(m=>(
              <button key={m} onClick={()=>setMeal(m)} style={{
                all:"unset",
                boxSizing:"border-box",
                width:"100%",
                display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                gap:8, padding:"18px 0", borderRadius:14,
                border:`1.5px solid ${meal===m?"var(--accent)":"var(--border)"}`,
                cursor:"pointer",
                background:meal===m?"var(--accent-dim)":"var(--bg-elevated)",
                transition:"border-color 0.15s, background 0.15s",
              }}>
                <span style={{ fontSize:24, lineHeight:"1", display:"flex", alignItems:"center", justifyContent:"center" }}>{MEAL_ICONS[m]}</span>
                <span style={{ fontSize:11, fontWeight:600, color:meal===m?"var(--accent)":"var(--text-secondary)", letterSpacing:0.3, display:"flex", alignItems:"center", justifyContent:"center" }}>{MEAL_LABELS[m]}</span>
              </button>
            ))}
          </div>

          {/* Search / Custom toggle — search only shown once foods exist */}
          <div style={{ display:"flex", background:"var(--bg-elevated)", borderRadius:10, padding:3 }}>
            {(["quick","custom"] as const).map(t=>(
              <button key={t} onClick={()=>{setTab(t);setSelected(null);}} style={{
                flex:1, padding:"7px", borderRadius:8, border:"none", cursor:"pointer",
                fontSize:"8.5px", fontWeight:700, letterSpacing:2, textTransform:"uppercase",
                background:tab===t?"var(--bg-card)":"transparent",
                color:tab===t?"var(--text-primary)":"var(--text-tertiary)",
                transition:"all 0.16s",
              }}>{t==="quick"?"Quick Add":"Custom Food"}</button>
            ))}
          </div>
        </div>

        {tab==="custom" ? (
          <CustomFoodForm meal={meal} date={today} onClose={handleClose}/>
        ) : !selected ? (
          <div style={{ overflowY:"auto", flex:1 }}>
            {mealFoods.length===0 ? (
              <div style={{ textAlign:"center", padding:"44px 20px", color:"var(--text-tertiary)" }}>
                <div style={{ fontSize:34, marginBottom:10 }}>🍽</div>
                <p style={{ fontSize:13 }}>{everLogged.length===0 ? "No foods logged yet" : `No ${meal} history yet`}</p>
                <p style={{ fontSize:11, marginTop:6, color:"var(--accent)" }}>
                  {everLogged.length===0
                    ? "Switch to Custom Food to add your first entry"
                    : `Foods you log for ${meal} will appear here`}
                </p>
              </div>
            ) : (
              <>
                <div style={{ padding:"10px 16px 6px" }}>
                  <span className="lbl">Your {meal} foods</span>
                </div>
                {mealFoods.map(f=><FoodRow key={f.id} food={f} onSelect={()=>setSelected(f)}/>)}
              </>
            )}
          </div>
        ) : (
          <FoodEditor food={selected} date={today} meal={meal} onClose={handleClose} onBack={()=>setSelected(null)}/>
        )}
      </div>
    </div>
  );
}
