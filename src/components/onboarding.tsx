"use client";

import { useState } from "react";
import { Check, ChevronLeft } from "lucide-react";
import { useUpdateGoals, useUpdateProfile } from "@/hooks/use-db";
import { useSettingsStore, type AppTheme } from "@/store/settings";

// ── Theme preview swatches (hardcoded — CSS vars can't cross-theme) ──────
const THEMES: {id:AppTheme;name:string;desc:string;bg:string;card:string;elevated:string;accent:string;textDim:string}[] = [
  {id:"obsidian",  name:"Obsidian",  desc:"Night / OLED",  bg:"#0E0E10",card:"#1A1A1D",elevated:"#242428",accent:"#D4AF37",textDim:"#5A5A65"},
  {id:"champagne", name:"Champagne", desc:"Clean Daytime", bg:"#EFEFEF",card:"#FFFFFF",elevated:"#E4E4E4",accent:"#C6A85C",textDim:"#999999"},
  {id:"glass",     name:"Glass",     desc:"Liquid / Light", bg:"#E4E8F0",card:"#FFFFFF",elevated:"#F4F6FA",accent:"#007AFF",textDim:"#9A9CA8"},
  {id:"midnight",  name:"Midnight",  desc:"Blue Dark",     bg:"#121417",card:"#1E2228",elevated:"#272D36",accent:"#D6B25E",textDim:"#4B5563"},
];

const ACTIVITIES = [
  {id:"sedentary", label:"Sedentary",         desc:"Desk job, little or no exercise",       factor:1.2  },
  {id:"light",     label:"Lightly Active",    desc:"Light exercise 1–3× per week",          factor:1.375},
  {id:"moderate",  label:"Moderately Active", desc:"Moderate exercise 3–5× per week",       factor:1.55 },
  {id:"active",    label:"Very Active",       desc:"Hard training 6–7× per week",           factor:1.725},
  {id:"veryActive",label:"Athlete",           desc:"Intense daily training or physical job", factor:1.9 },
];

const GOALS = [
  {id:"lose"    as const, cal:"deficit"  as const, label:"Cut",      desc:"Lose body fat",          adj:-400, macros:{p:35,c:35,f:30}},
  {id:"maintain"as const, cal:"maintain" as const, label:"Maintain", desc:"Stay at current weight", adj:0,    macros:{p:25,c:50,f:25}},
  {id:"gain"    as const, cal:"surplus"  as const, label:"Build",    desc:"Gain muscle mass",       adj:300,  macros:{p:30,c:45,f:25}},
];

const STEPS = ["name","basics","body","activity","goal","review","theme","ready"] as const;
type Step = typeof STEPS[number];

// ── TDEE calc (Mifflin-St Jeor) ──────────────────────────────────────────
function tdee(sex:string, age:number, hCm:number, wKg:number, activity:string) {
  const base = 10*wKg + 6.25*hCm - 5*age;
  const bmr  = sex==="male" ? base+5 : sex==="female" ? base-161 : base-78;
  const factor = ACTIVITIES.find(a=>a.id===activity)?.factor ?? 1.55;
  return Math.round(bmr * factor);
}

function recommend(sex:string, age:number, hCm:number, wKg:number, activity:string, goal:string) {
  if (!hCm||!wKg||!age) return {tdee:0,calories:2000,protein:150,carbs:200,fat:67};
  const g   = GOALS.find(x=>x.id===goal) ?? GOALS[1];
  const t   = tdee(sex,age,hCm,wKg,activity);
  const cal = Math.max(1200, t + g.adj);
  return {
    tdee: t,
    calories: cal,
    protein:  Math.round((cal*g.macros.p/100)/4),
    carbs:    Math.round((cal*g.macros.c/100)/4),
    fat:      Math.round((cal*g.macros.f/100)/9),
  };
}

// ── Shared sub-styles ────────────────────────────────────────────────────
const cardStyle: React.CSSProperties = {
  background:"var(--bg-card)", border:"1px solid var(--border)",
  borderRadius:16, padding:"14px 18px",
};

function numInput(color="var(--text-primary)"): React.CSSProperties {
  return {
    background:"none", border:"none", outline:"none", padding:0, width:"100%",
    color, fontFamily:"var(--font-serif,'Cormorant Garamond'),serif",
    fontSize:40, fontWeight:300, letterSpacing:"-1px",
  };
}

function ContinueBtn({onClick, disabled=false, label="Continue"}: {onClick:()=>void; disabled?:boolean; label?:string}) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      width:"100%", padding:15, borderRadius:14, border:"none",
      background:"linear-gradient(135deg,var(--accent),#E6C96E)",
      color:"#0E0E10", fontWeight:700, fontSize:13, letterSpacing:2,
      textTransform:"uppercase", cursor:disabled?"not-allowed":"pointer",
      opacity:disabled?0.35:1, transition:"opacity 0.15s",
      boxShadow:"0 4px 20px rgba(212,175,55,0.22)",
    }}>{label}</button>
  );
}

// ── Main component ───────────────────────────────────────────────────────
export function Onboarding({onDone}: {onDone: ()=>void}) {
  const {theme, setTheme, setOnboardingDone} = useSettingsStore();
  const updateGoals   = useUpdateGoals();
  const updateProfile = useUpdateProfile();

  const [step,    setStep]    = useState<Step>("name");
  const [saving,  setSaving]  = useState(false);

  // Form state
  const [name,      setName]      = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [sex,       setSex]       = useState<"male"|"female"|"other">("male");
  const [age,       setAge]       = useState("");
  const [metric,    setMetric]    = useState(true);
  const [heightCm,  setHeightCm]  = useState("");
  const [heightFt,  setHeightFt]  = useState("");
  const [heightIn,  setHeightIn]  = useState("0");
  const [weightKg,  setWeightKg]  = useState("");
  const [weightLbs, setWeightLbs] = useState("");
  const [activity,  setActivity]  = useState("moderate");
  const [goal,      setGoal]      = useState<"lose"|"maintain"|"gain">("maintain");

  // Custom override state (only active when customizing=true)
  const [customizing, setCustomizing] = useState(false);
  const [customCal,   setCustomCal]   = useState("");
  const [customProt,  setCustomProt]  = useState("");
  const [customCarbs, setCustomCarbs] = useState("");
  const [customFat,   setCustomFat]   = useState("");

  // Derived
  const hCm = metric
    ? (parseFloat(heightCm)||0)
    : (parseFloat(heightFt)||0)*30.48 + (parseFloat(heightIn)||0)*2.54;
  const wKg = metric
    ? (parseFloat(weightKg)||0)
    : (parseFloat(weightLbs)||0)*0.4536;

  const rec = recommend(sex, parseInt(age)||0, hCm, wKg, activity, goal);

  const finalCal  = customizing ? (parseInt(customCal) ||rec.calories) : rec.calories;
  const finalProt = customizing ? (parseInt(customProt)||rec.protein)  : rec.protein;
  const finalCarb = customizing ? (parseInt(customCarbs)||rec.carbs)   : rec.carbs;
  const finalFat  = customizing ? (parseInt(customFat) ||rec.fat)      : rec.fat;

  const stepIdx  = STEPS.indexOf(step);
  const progress = step === "ready" ? 1 : stepIdx / 6;

  function next() { setStep(STEPS[stepIdx+1]); }
  function back() { if (stepIdx > 0) setStep(STEPS[stepIdx-1]); }

  function enterCustomize() {
    setCustomCal(String(rec.calories));
    setCustomProt(String(rec.protein));
    setCustomCarbs(String(rec.carbs));
    setCustomFat(String(rec.fat));
    setCustomizing(true);
  }

  async function finish() {
    setSaving(true);
    const g = GOALS.find(x=>x.id===goal)!;
    try {
      await Promise.all([
        updateProfile.mutateAsync({
          name: (!anonymous && name.trim()) ? name.trim() : undefined,
          sex, age: parseInt(age)||25,
          heightCm: Math.round(hCm)||170,
          weightKg: Math.round(wKg*10)/10||70,
          activityLevel: activity as "sedentary"|"light"|"moderate"|"active"|"veryActive",
          goal,
        }),
        updateGoals.mutateAsync({
          calories: finalCal, protein: finalProt, carbs: finalCarb, fat: finalFat,
          fiber: 25, sodium: 2300, water: 8, calorieStrategy: g.cal,
        }),
      ]);
    } catch(e) { console.error(e); }
    setOnboardingDone(true);
    onDone();
  }

  const bodyReady = metric ? (!!heightCm && !!weightKg) : (!!heightFt && !!weightLbs);

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:100, overflowY:"auto",
      background:"var(--bg)", display:"flex", flexDirection:"column",
    }}>
      {/* Progress bar */}
      {step !== "ready" && (
        <div style={{height:3, background:"var(--bg-elevated)", flexShrink:0, position:"sticky", top:0, zIndex:1}}>
          <div style={{
            height:"100%", background:"var(--accent)", borderRadius:99,
            width:`${progress*100}%`, transition:"width 0.4s cubic-bezier(0.4,0,0.2,1)",
          }}/>
        </div>
      )}

      {/* Back */}
      {stepIdx > 0 && step !== "ready" && (
        <button onClick={back} style={{
          position:"fixed", top:16, left:16, zIndex:2,
          background:"none", border:"none", cursor:"pointer", padding:"6px 4px",
          color:"var(--text-secondary)", display:"flex", alignItems:"center", gap:3, fontSize:13, fontWeight:500,
        }}>
          <ChevronLeft size={18}/> Back
        </button>
      )}

      {/* Page content */}
      <div style={{
        flex:1, display:"flex", flexDirection:"column",
        alignItems:"center", padding:"64px 20px 40px",
        margin:"0 auto", width:"100%", maxWidth:440, boxSizing:"border-box",
      }}>

        {/* ══ NAME ════════════════════════════════════════════════════════ */}
        {step==="name" && (
          <div style={{display:"flex",flexDirection:"column",gap:28,width:"100%"}}>
            <div>
              <p className="lbl" style={{marginBottom:10}}>Welcome to</p>
              <h1 className="num" style={{fontSize:48,fontWeight:300,letterSpacing:"-2px",color:"var(--accent)",lineHeight:1}}>
                MacroTrack
              </h1>
              <p style={{fontSize:14,color:"var(--text-secondary)",marginTop:12,lineHeight:1.7}}>
                Let&apos;s build your personalized nutrition plan.<br/>Takes about a minute.
              </p>
            </div>

            <div>
              <p className="lbl" style={{marginBottom:10}}>What should we call you?</p>
              <div style={{...cardStyle, padding:"16px 18px"}}>
                <input
                  autoFocus value={name}
                  onChange={e=>setName(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&next()}
                  placeholder="Your name…"
                  disabled={anonymous}
                  style={{
                    width:"100%", background:"none", border:"none", outline:"none",
                    fontSize:22, fontWeight:500, color:anonymous?"var(--text-tertiary)":"var(--text-primary)",
                    fontFamily:"var(--font-sans,'Outfit'),sans-serif",
                  }}
                />
              </div>
              <button onClick={()=>{setAnonymous(a=>!a); if(!anonymous) setName("");}}
                style={{
                  display:"flex", alignItems:"center", gap:8,
                  background:"none", border:"none", cursor:"pointer", padding:"10px 0",
                  color:anonymous?"var(--accent)":"var(--text-secondary)", fontSize:13, fontWeight:500,
                }}>
                <div style={{
                  width:20, height:20, borderRadius:6, flexShrink:0,
                  border:`1.5px solid ${anonymous?"var(--accent)":"var(--border)"}`,
                  background:anonymous?"var(--accent)":"transparent",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  transition:"all 0.15s",
                }}>
                  {anonymous && <Check size={12} color="#080808" strokeWidth={3}/>}
                </div>
                Stay anonymous
              </button>
            </div>

            <ContinueBtn onClick={next} label="Let's Go"/>
          </div>
        )}

        {/* ══ BASICS ══════════════════════════════════════════════════════ */}
        {step==="basics" && (
          <div style={{display:"flex",flexDirection:"column",gap:24,width:"100%"}}>
            <div>
              <p className="lbl" style={{marginBottom:8}}>Step 1 of 6 — About you</p>
              <h2 className="num" style={{fontSize:34,fontWeight:300}}>A little about you</h2>
              <p style={{fontSize:13,color:"var(--text-tertiary)",marginTop:6}}>
                Used to estimate your metabolism accurately.
              </p>
            </div>

            <div>
              <p className="lbl" style={{marginBottom:10}}>Biological sex</p>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                {(["male","female","other"] as const).map(s=>(
                  <button key={s} onClick={()=>setSex(s)} style={{
                    all:"unset", boxSizing:"border-box", cursor:"pointer",
                    borderRadius:12, padding:"13px 8px", textAlign:"center",
                    border:`1.5px solid ${sex===s?"var(--accent)":"var(--border)"}`,
                    background:sex===s?"var(--accent-dim)":"var(--bg-card)",
                    transition:"all 0.15s",
                  }}>
                    <span style={{fontSize:13,fontWeight:600,color:sex===s?"var(--accent)":"var(--text-primary)"}}>
                      {s.charAt(0).toUpperCase()+s.slice(1)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="lbl" style={{marginBottom:10}}>Age</p>
              <div style={cardStyle}>
                <input
                  type="number" min="10" max="120" value={age}
                  onChange={e=>setAge(e.target.value)}
                  placeholder="e.g. 25"
                  style={numInput("var(--macro-calories)")}
                />
                <span style={{fontSize:12,color:"var(--text-tertiary)"}}>years old</span>
              </div>
            </div>

            <ContinueBtn onClick={next} disabled={!age} />
          </div>
        )}

        {/* ══ BODY ════════════════════════════════════════════════════════ */}
        {step==="body" && (
          <div style={{display:"flex",flexDirection:"column",gap:24,width:"100%"}}>
            <div>
              <p className="lbl" style={{marginBottom:8}}>Step 2 of 6 — Body stats</p>
              <h2 className="num" style={{fontSize:34,fontWeight:300}}>Height &amp; weight</h2>
            </div>

            {/* Unit toggle */}
            <div style={{display:"flex",background:"var(--bg-elevated)",borderRadius:10,padding:3}}>
              {(["Metric (kg / cm)","Imperial (lbs / ft)"] as const).map((label,i)=>{
                const active=(metric&&i===0)||(!metric&&i===1);
                return (
                  <button key={label} onClick={()=>setMetric(i===0)} style={{
                    flex:1, padding:"7px 4px", borderRadius:8, border:"none", cursor:"pointer",
                    fontSize:"8px", fontWeight:700, letterSpacing:1.5, textTransform:"uppercase",
                    background:active?"var(--bg-card)":"transparent",
                    color:active?"var(--text-primary)":"var(--text-tertiary)",
                    transition:"all 0.16s", whiteSpace:"nowrap",
                  }}>{label}</button>
                );
              })}
            </div>

            {/* Height */}
            <div>
              <p className="lbl" style={{marginBottom:10}}>Height</p>
              {metric ? (
                <div style={cardStyle}>
                  <input type="number" value={heightCm} onChange={e=>setHeightCm(e.target.value)}
                    placeholder="175" style={numInput("var(--macro-protein)")}/>
                  <span style={{fontSize:12,color:"var(--text-tertiary)"}}>cm</span>
                </div>
              ) : (
                <div style={{display:"flex",gap:8}}>
                  <div style={{...cardStyle,flex:1}}>
                    <input type="number" value={heightFt} onChange={e=>setHeightFt(e.target.value)}
                      placeholder="5" style={{...numInput("var(--macro-protein)"),fontSize:36}}/>
                    <span style={{fontSize:12,color:"var(--text-tertiary)"}}>ft</span>
                  </div>
                  <div style={{...cardStyle,flex:1}}>
                    <input type="number" min="0" max="11" value={heightIn} onChange={e=>setHeightIn(e.target.value)}
                      style={{...numInput("var(--macro-protein)"),fontSize:36}}/>
                    <span style={{fontSize:12,color:"var(--text-tertiary)"}}>in</span>
                  </div>
                </div>
              )}
            </div>

            {/* Weight */}
            <div>
              <p className="lbl" style={{marginBottom:10}}>Weight</p>
              <div style={cardStyle}>
                {metric ? (
                  <>
                    <input type="number" value={weightKg} onChange={e=>setWeightKg(e.target.value)}
                      placeholder="70" style={numInput("var(--macro-carbs)")}/>
                    <span style={{fontSize:12,color:"var(--text-tertiary)"}}>kg</span>
                  </>
                ) : (
                  <>
                    <input type="number" value={weightLbs} onChange={e=>setWeightLbs(e.target.value)}
                      placeholder="155" style={numInput("var(--macro-carbs)")}/>
                    <span style={{fontSize:12,color:"var(--text-tertiary)"}}>lbs</span>
                  </>
                )}
              </div>
            </div>

            <ContinueBtn onClick={next} disabled={!bodyReady}/>
          </div>
        )}

        {/* ══ ACTIVITY ════════════════════════════════════════════════════ */}
        {step==="activity" && (
          <div style={{display:"flex",flexDirection:"column",gap:20,width:"100%"}}>
            <div>
              <p className="lbl" style={{marginBottom:8}}>Step 3 of 6 — Activity</p>
              <h2 className="num" style={{fontSize:34,fontWeight:300}}>How active are you?</h2>
              <p style={{fontSize:13,color:"var(--text-tertiary)",marginTop:6}}>Think of a typical week.</p>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {ACTIVITIES.map(a=>(
                <button key={a.id} onClick={()=>setActivity(a.id)} style={{
                  all:"unset", boxSizing:"border-box", cursor:"pointer",
                  borderRadius:13, padding:"14px 16px",
                  border:`1.5px solid ${activity===a.id?"var(--accent)":"var(--border)"}`,
                  background:activity===a.id?"var(--accent-dim)":"var(--bg-card)",
                  display:"flex", justifyContent:"space-between", alignItems:"center",
                  transition:"all 0.15s",
                }}>
                  <div style={{flex:1}}>
                    <p style={{fontSize:13,fontWeight:600,color:activity===a.id?"var(--accent)":"var(--text-primary)"}}>{a.label}</p>
                    <p style={{fontSize:11,color:"var(--text-tertiary)",marginTop:2}}>{a.desc}</p>
                  </div>
                  {activity===a.id && (
                    <div style={{width:22,height:22,borderRadius:99,background:"var(--accent)",
                      display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      <Check size={13} color="#0E0E10" strokeWidth={3}/>
                    </div>
                  )}
                </button>
              ))}
            </div>
            <ContinueBtn onClick={next}/>
          </div>
        )}

        {/* ══ GOAL ════════════════════════════════════════════════════════ */}
        {step==="goal" && (
          <div style={{display:"flex",flexDirection:"column",gap:24,width:"100%"}}>
            <div>
              <p className="lbl" style={{marginBottom:8}}>Step 4 of 6 — Your goal</p>
              <h2 className="num" style={{fontSize:34,fontWeight:300}}>What are you working toward?</h2>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {GOALS.map(g=>(
                <button key={g.id} onClick={()=>setGoal(g.id)} style={{
                  all:"unset", boxSizing:"border-box", cursor:"pointer",
                  borderRadius:14, padding:"20px 18px",
                  border:`2px solid ${goal===g.id?"var(--accent)":"var(--border)"}`,
                  background:goal===g.id?"var(--accent-dim)":"var(--bg-card)",
                  display:"flex", justifyContent:"space-between", alignItems:"center",
                  transition:"all 0.15s",
                }}>
                  <div>
                    <p style={{fontSize:18,fontWeight:700,color:goal===g.id?"var(--accent)":"var(--text-primary)"}}>{g.label}</p>
                    <p style={{fontSize:12,color:"var(--text-tertiary)",marginTop:4}}>{g.desc}</p>
                  </div>
                  {goal===g.id && (
                    <div style={{width:26,height:26,borderRadius:99,background:"var(--accent)",
                      display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                      <Check size={15} color="#0E0E10" strokeWidth={3}/>
                    </div>
                  )}
                </button>
              ))}
            </div>
            <ContinueBtn onClick={next} label="See My Numbers"/>
          </div>
        )}

        {/* ══ REVIEW ══════════════════════════════════════════════════════ */}
        {step==="review" && (
          <div style={{display:"flex",flexDirection:"column",gap:20,width:"100%"}}>
            <div>
              <p className="lbl" style={{marginBottom:8}}>Step 5 of 6 — Your plan</p>
              <h2 className="num" style={{fontSize:34,fontWeight:300}}>Here&apos;s what we recommend</h2>
              {rec.tdee>0 && (
                <p style={{fontSize:12,color:"var(--text-tertiary)",marginTop:6}}>
                  Your estimated TDEE is <span style={{color:"var(--accent)",fontWeight:600}}>{rec.tdee} kcal/day</span>
                </p>
              )}
            </div>

            {!customizing ? (
              <>
                {/* Calorie card */}
                <div style={{...cardStyle,textAlign:"center",padding:"24px 20px"}}>
                  <p className="lbl" style={{marginBottom:8}}>Daily calorie target</p>
                  <p className="num" style={{fontSize:60,fontWeight:300,color:"var(--macro-calories)",letterSpacing:"-2px",lineHeight:1}}>
                    {rec.calories}
                  </p>
                  <p style={{fontSize:12,color:"var(--text-tertiary)",marginTop:6}}>kcal / day</p>
                </div>

                {/* Macro cards */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                  {[
                    {label:"Protein",value:rec.protein,color:"var(--macro-protein)"},
                    {label:"Carbs",  value:rec.carbs,  color:"var(--macro-carbs)" },
                    {label:"Fat",    value:rec.fat,     color:"var(--macro-fat)"   },
                  ].map(({label,value,color})=>(
                    <div key={label} style={{...cardStyle,textAlign:"center",padding:"16px 8px"}}>
                      <p className="lbl" style={{marginBottom:6}}>{label}</p>
                      <p className="num" style={{fontSize:30,fontWeight:300,color,lineHeight:1}}>{value}</p>
                      <p style={{fontSize:9,color:"var(--text-tertiary)",marginTop:4}}>g / day</p>
                    </div>
                  ))}
                </div>

                <button onClick={enterCustomize} style={{
                  background:"none", border:"1px solid var(--border)", borderRadius:12,
                  padding:"12px", width:"100%", cursor:"pointer",
                  color:"var(--text-secondary)", fontSize:12, fontWeight:600,
                  transition:"border-color 0.15s",
                }}>
                  I want to customize these
                </button>
              </>
            ) : (
              <>
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <div style={cardStyle}>
                    <p className="lbl" style={{marginBottom:8}}>Daily Calories</p>
                    <div style={{display:"flex",alignItems:"baseline",gap:6}}>
                      <input type="number" value={customCal} onChange={e=>setCustomCal(e.target.value)}
                        style={numInput("var(--macro-calories)")}/>
                      <span style={{fontSize:12,color:"var(--text-tertiary)",flexShrink:0}}>kcal</span>
                    </div>
                  </div>

                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                    {[
                      {label:"Protein",value:customProt, set:setCustomProt, color:"var(--macro-protein)"},
                      {label:"Carbs",  value:customCarbs,set:setCustomCarbs,color:"var(--macro-carbs)" },
                      {label:"Fat",    value:customFat,  set:setCustomFat,  color:"var(--macro-fat)"   },
                    ].map(({label,value,set,color})=>(
                      <div key={label} style={{...cardStyle,padding:"13px 12px 11px"}}>
                        <p className="lbl" style={{marginBottom:6}}>{label}</p>
                        <input type="number" value={value} onChange={e=>set(e.target.value)}
                          style={{...numInput(color),fontSize:30}}/>
                        <span style={{fontSize:9,color:"var(--text-tertiary)"}}>g</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={()=>setCustomizing(false)} style={{
                  background:"none", border:"1px solid var(--border)", borderRadius:12,
                  padding:"12px", width:"100%", cursor:"pointer",
                  color:"var(--text-secondary)", fontSize:12, fontWeight:600,
                }}>
                  Use recommended values
                </button>
              </>
            )}

            <ContinueBtn onClick={next} label="Looks Good!"/>
          </div>
        )}

        {/* ══ THEME ═══════════════════════════════════════════════════════ */}
        {step==="theme" && (
          <div style={{display:"flex",flexDirection:"column",gap:20,width:"100%"}}>
            <div>
              <p className="lbl" style={{marginBottom:8}}>Step 6 of 6 — Appearance</p>
              <h2 className="num" style={{fontSize:34,fontWeight:300}}>Pick your style</h2>
              <p style={{fontSize:13,color:"var(--text-tertiary)",marginTop:6}}>You can change this anytime in Goals &amp; Settings.</p>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {THEMES.map(t=>{
                const active=theme===t.id;
                return (
                  <button key={t.id} onClick={()=>setTheme(t.id)} style={{
                    all:"unset", cursor:"pointer", borderRadius:16, overflow:"hidden",
                    boxSizing:"border-box",
                    border:`2px solid ${active?"var(--accent)":"var(--border)"}`,
                    transition:"border-color 0.18s",
                  }}>
                    <div style={{background:t.bg,padding:"14px 12px 10px"}}>
                      <div style={{background:t.card,borderRadius:8,padding:"8px 10px",marginBottom:7,
                        border:`1px solid ${t.elevated}`}}>
                        <div style={{width:"55%",height:6,borderRadius:3,background:t.accent,marginBottom:5}}/>
                        <div style={{display:"flex",gap:4}}>
                          <div style={{width:"30%",height:4,borderRadius:2,background:t.textDim}}/>
                          <div style={{width:"20%",height:4,borderRadius:2,background:t.textDim,opacity:0.5}}/>
                        </div>
                      </div>
                      <div style={{display:"flex",gap:4}}>
                        <div style={{flex:3,height:3,borderRadius:2,background:t.accent}}/>
                        <div style={{flex:2,height:3,borderRadius:2,background:t.elevated}}/>
                        <div style={{flex:2,height:3,borderRadius:2,background:t.textDim,opacity:0.4}}/>
                      </div>
                    </div>
                    <div style={{background:"var(--bg-card)",padding:"9px 12px",
                      display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                      <div>
                        <p style={{fontSize:12,fontWeight:700,color:"var(--text-primary)"}}>{t.name}</p>
                        <p style={{fontSize:9,color:"var(--text-tertiary)",marginTop:1}}>{t.desc}</p>
                      </div>
                      {active && <Check size={14} color="var(--accent)" strokeWidth={2.5}/>}
                    </div>
                  </button>
                );
              })}
            </div>

            <ContinueBtn onClick={next} label="Finish Setup"/>
          </div>
        )}

        {/* ══ READY ═══════════════════════════════════════════════════════ */}
        {step==="ready" && (
          <div style={{display:"flex",flexDirection:"column",gap:24,width:"100%",alignItems:"center",textAlign:"center",paddingTop:24}}>
            <div style={{
              width:80,height:80,borderRadius:24,
              background:"linear-gradient(135deg,var(--accent),#E6C96E)",
              display:"flex",alignItems:"center",justifyContent:"center",
              boxShadow:"0 8px 32px rgba(212,175,55,0.4)",
            }}>
              <Check size={38} color="#0E0E10" strokeWidth={2.5}/>
            </div>

            <div>
              <h2 className="num" style={{fontSize:38,fontWeight:300,lineHeight:1.2}}>
                {(!anonymous && name.trim()) ? `Ready, ${name.trim()}!` : "You're all set!"}
              </h2>
              <p style={{fontSize:14,color:"var(--text-secondary)",marginTop:12,lineHeight:1.7}}>
                Your personalized plan is locked in.<br/>
                Track your meals, hit your macros, feel great.
              </p>
            </div>

            {/* Summary card */}
            <div style={{width:"100%",...cardStyle,padding:"18px 20px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,
                paddingBottom:12,borderBottom:"1px solid var(--border)"}}>
                <span style={{fontSize:12,color:"var(--text-secondary)"}}>Daily calories</span>
                <span className="num" style={{fontSize:22,color:"var(--macro-calories)"}}>{finalCal} kcal</span>
              </div>
              <div style={{display:"flex",justifyContent:"space-around"}}>
                {[
                  {l:"Protein",v:finalProt,c:"var(--macro-protein)"},
                  {l:"Carbs",  v:finalCarb, c:"var(--macro-carbs)"},
                  {l:"Fat",    v:finalFat,  c:"var(--macro-fat)"  },
                ].map(({l,v,c})=>(
                  <div key={l} style={{textAlign:"center"}}>
                    <p className="num" style={{fontSize:22,color:c,lineHeight:1}}>{v}g</p>
                    <p style={{fontSize:10,color:"var(--text-tertiary)",marginTop:4}}>{l}</p>
                  </div>
                ))}
              </div>
            </div>

            <button onClick={finish} disabled={saving} style={{
              width:"100%", padding:16, borderRadius:14, border:"none",
              background:"linear-gradient(135deg,var(--accent),#E6C96E)",
              color:"#0E0E10", fontWeight:700, fontSize:14, letterSpacing:2,
              textTransform:"uppercase", cursor:saving?"not-allowed":"pointer",
              opacity:saving?0.7:1,
              boxShadow:"0 6px 24px rgba(212,175,55,0.35)",
              transition:"opacity 0.15s",
            }}>
              {saving ? "Setting up…" : "Start Tracking"}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
