"use client";

import { useSettingsStore, type AppTheme } from "@/store/settings";
import { Check } from "lucide-react";

const THEMES: { id: AppTheme; name: string; desc: string; bg: string; card: string; accent: string }[] = [
  { id:"obsidian",   name:"Obsidian",   desc:"Night · OLED · Premium",   bg:"#0E0E10", card:"#1A1A1D", accent:"#D4AF37" },
  { id:"champagne",  name:"Champagne",  desc:"Daytime · Apple-style",     bg:"#FAFAF7", card:"#FFFFFF",  accent:"#C6A85C" },
  { id:"glass",      name:"Glass",      desc:"Liquid · Light · Frosted",    bg:"#E4E8F0", card:"#FFFFFF",  accent:"#007AFF" },
  { id:"midnight",   name:"Midnight",   desc:"Blue-tinted · Daily use",   bg:"#121417", card:"#1E2228",  accent:"#D6B25E" },
];

function ThemeCard({ theme, active, onSelect }: {
  theme: typeof THEMES[0]; active: boolean; onSelect: ()=>void;
}) {
  return (
    <button
      onClick={onSelect}
      style={{
        display:"flex", flexDirection:"column", gap:10,
        padding:14, borderRadius:16,
        border:`1.5px solid ${active ? theme.accent : "var(--border)"}`,
        background:"var(--bg-card)",
        cursor:"pointer", textAlign:"left",
        transition:"border-color 0.15s",
        position:"relative",
      }}
    >
      {/* Mini preview */}
      <div style={{ borderRadius:10, overflow:"hidden", border:"1px solid rgba(255,255,255,0.06)", height:56, background:theme.bg, display:"flex", gap:4, padding:8, alignItems:"flex-end" }}>
        <div style={{ flex:2, background:theme.card, borderRadius:6, height:"100%" }}/>
        <div style={{ flex:1, display:"flex", flexDirection:"column", gap:3, justifyContent:"flex-end" }}>
          <div style={{ height:6, borderRadius:99, background:theme.accent, width:"80%" }}/>
          <div style={{ height:4, borderRadius:99, background:theme.accent, opacity:0.5, width:"60%" }}/>
          <div style={{ height:4, borderRadius:99, background:theme.accent, opacity:0.3, width:"40%" }}/>
        </div>
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <p style={{ fontSize:14, fontWeight:600, color:"var(--text-primary)" }}>{theme.name}</p>
          <p style={{ fontSize:11, color:"var(--text-secondary)", marginTop:2 }}>{theme.desc}</p>
        </div>
        {active && (
          <div style={{ width:22, height:22, borderRadius:"50%", background:theme.accent, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <Check size={12} color="#0E0E10" strokeWidth={3}/>
          </div>
        )}
      </div>
    </button>
  );
}

export default function SettingsPage() {
  const { theme, setTheme } = useSettingsStore();

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      <div>
        <h1>Settings</h1>
        <p style={{ fontSize:13, color:"var(--text-secondary)", marginTop:4 }}>Customize your MacroTrack experience</p>
      </div>

      {/* Theme section */}
      <div className="card" style={{ padding:0, overflow:"hidden" }}>
        <div style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)" }}>
          <h3>Theme</h3>
          <p style={{ fontSize:12, color:"var(--text-secondary)", marginTop:3 }}>Choose your visual style</p>
        </div>
        <div style={{ padding:14, display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {THEMES.map(t=>(
            <ThemeCard key={t.id} theme={t} active={theme===t.id} onSelect={()=>setTheme(t.id)}/>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="card" style={{ padding:0, overflow:"hidden" }}>
        <div style={{ padding:"14px 16px", borderBottom:"1px solid var(--border)" }}>
          <h3>About</h3>
        </div>
        <div style={{ padding:"12px 16px", display:"flex", flexDirection:"column", gap:12 }}>
          {[
            { label:"App", value:"MacroTrack" },
            { label:"Storage", value:"Local (IndexedDB)" },
            { label:"Data", value:"Stays on your device" },
          ].map(({ label, value })=>(
            <div key={label} style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:14, color:"var(--text-secondary)" }}>{label}</span>
              <span style={{ fontSize:14, fontWeight:500 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
