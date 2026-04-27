"use client";

import { useState } from "react";
import { Search, Plus, Trash2 } from "lucide-react";
import { useFoods, useDeleteFood } from "@/hooks/use-db";
import type { Food } from "@/lib/db/types";

const CATS = ["All", "Protein", "Carbs", "Dairy", "Fruit", "Veg", "Snacks", "Other"];

function FoodItem({ food, onDelete }: { food: Food; onDelete: () => void }) {
  return (
    <div style={{
      background: "var(--bg-card)", border: "1px solid var(--border)",
      borderRadius: 15, padding: "12px 13px",
      display: "flex", alignItems: "center", gap: 10,
      transition: "border-color 0.13s",
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{food.name}</p>
        <p style={{ fontSize: 9, color: "var(--text-tertiary)", marginTop: 2, letterSpacing: 0.3 }}>
          P {food.protein}g · C {food.carbs}g · F {food.fat}g · {food.servingSize}{food.servingUnit}
        </p>
        {food.timesUsed > 0 && (
          <p style={{ fontSize: 8, color: "var(--accent)", marginTop: 2, letterSpacing: 0.5 }}>Used {food.timesUsed}×</p>
        )}
      </div>
      <span className="num" style={{ fontSize: 16, color: "var(--text-secondary)", flexShrink: 0 }}>
        {Math.round(food.calories)}
        <span style={{ fontSize: 9, color: "var(--text-tertiary)" }}>kcal</span>
      </span>
      <button onClick={onDelete} style={{
        background: "none", border: "none", cursor: "pointer",
        color: "var(--text-tertiary)", padding: 4, display: "flex", flexShrink: 0,
        transition: "color 0.12s",
      }}
      onMouseEnter={e => (e.currentTarget.style.color = "var(--danger)")}
      onMouseLeave={e => (e.currentTarget.style.color = "var(--text-tertiary)")}
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

export default function LibraryPage() {
  const { data: foods = [] } = useFoods();
  const deleteFood = useDeleteFood();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");

  const filtered = foods.filter(f => {
    const matchQ = f.name.toLowerCase().includes(query.toLowerCase());
    const matchC = cat === "All" || (f as unknown as { category?: string }).category === cat;
    return matchQ && matchC;
  }).sort((a, b) => (b.timesUsed ?? 0) - (a.timesUsed ?? 0));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div>
        <h1 className="num" style={{ fontSize: 29, fontWeight: 300 }}>My Foods</h1>
        <p style={{ fontSize: 11, color: "var(--text-tertiary)", marginTop: 3 }}>{foods.length} saved foods</p>
      </div>

      {/* Search */}
      <div style={{
        display: "flex", alignItems: "center", gap: 9,
        background: "var(--bg-card)", border: "1px solid var(--border)",
        borderRadius: 14, padding: "11px 13px", transition: "border-color 0.18s",
      }}
      onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(212,175,55,0.35)")}
      onBlur={(e)  => (e.currentTarget.style.borderColor = "var(--border)")}
      >
        <Search size={14} color="var(--text-tertiary)" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search saved foods…"
          style={{
            flex: 1, background: "none", border: "none", outline: "none",
            color: "var(--text-primary)", fontFamily: "var(--font-sans, 'Outfit'), sans-serif", fontSize: 13,
          }}
        />
      </div>

      {/* Category chips */}
      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
        {CATS.map(c => (
          <button key={c} onClick={() => setCat(c)} style={{
            flexShrink: 0,
            background: cat === c ? "var(--accent-dim)" : "var(--bg-card)",
            border: `1px solid ${cat === c ? "rgba(212,175,55,0.35)" : "var(--border)"}`,
            borderRadius: 20, padding: "5px 12px",
            fontSize: 10, fontWeight: 600, letterSpacing: 0.5,
            color: cat === c ? "var(--accent)" : "var(--text-secondary)",
            cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.16s",
          }}>{c}</button>
        ))}
      </div>

      {/* Food list */}
      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "52px 0", color: "var(--text-tertiary)" }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🍽</div>
          <p style={{ fontSize: 12 }}>No foods saved yet</p>
          <p style={{ fontSize: 10, color: "var(--accent)", marginTop: 6 }}>Log a food and save it to build your library</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {filtered.map(f => (
            <FoodItem key={f.id} food={f} onDelete={() => deleteFood.mutate(f.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
