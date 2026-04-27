import { create } from "zustand";

export function mealFromTime(): string {
  const h = new Date().getHours();
  if (h >= 5  && h < 10) return "breakfast";
  if (h >= 10 && h < 14) return "lunch";
  if (h >= 14 && h < 18) return "snacks";
  return "dinner";
}

interface AddFoodState {
  open: boolean;
  defaultMeal: string;
  date: string;
  openSheet: (meal?: string) => void;
  closeSheet: () => void;
  setActiveDate: (date: string) => void;
}

export const useAddFoodStore = create<AddFoodState>()((set) => ({
  open: false,
  defaultMeal: mealFromTime(),
  date: new Date().toISOString().slice(0, 10),
  openSheet: (meal) => set({ open: true, defaultMeal: meal ?? mealFromTime() }),
  closeSheet: () => set({ open: false }),
  setActiveDate: (date) => set({ date }),
}));
