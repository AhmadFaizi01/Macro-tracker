import Dexie, { type Table } from "dexie";
import type { DbAdapter } from "./types";
import type {
  Food, CreateFood,
  Entry, CreateEntry,
  Recipe, CreateRecipe,
  WeightLog, CreateWeightLog,
  Measurements, CreateMeasurements,
  Exercise, CreateExercise,
  Goals, Profile, Settings,
  Sleep, CreateSleep,
  Mood, CreateMood,
  Supplement, SupplementLog,
} from "../types";

/* ─── Dexie schema ─── */
class MacroTrackDB extends Dexie {
  foods!: Table<Food>;
  entries!: Table<Entry>;
  recipes!: Table<Recipe>;
  weightLog!: Table<WeightLog>;
  measurements!: Table<Measurements>;
  exercise!: Table<Exercise>;
  goals!: Table<Goals & { _id: string }>;
  profile!: Table<Profile & { _id: string }>;
  settings!: Table<Settings & { _id: string }>;
  sleep!: Table<Sleep>;
  mood!: Table<Mood>;
  supplements!: Table<Supplement>;
  supplementLog!: Table<SupplementLog>;

  constructor() {
    super("macrotrack");
    this.version(1).stores({
      foods: "id, name, favorite, timesUsed, createdAt",
      entries: "id, date, mealType, foodId, createdAt",
      recipes: "id, name, favorite, createdAt",
      weightLog: "id, date",
      measurements: "id, date",
      exercise: "id, date",
      goals: "_id",
      profile: "_id",
      settings: "_id",
      sleep: "id, date",
      mood: "id, date",
      supplements: "id",
      supplementLog: "id, date, supplementId",
    });
  }
}

function uid() {
  return crypto.randomUUID();
}

function now() {
  return new Date().toISOString();
}

const DEFAULT_GOALS: Goals = {
  calories: 2000,
  protein: 150,
  carbs: 200,
  fat: 67,
  fiber: 25,
  sugar: 50,
  sodium: 2300,
  water: 8,
  splitType: "balanced",
  calorieStrategy: "maintain",
};

const DEFAULT_PROFILE: Profile = {
  sex: "male",
  age: 30,
  heightCm: 175,
  weightKg: 75,
  activityLevel: "moderate",
  goal: "maintain",
};

const DEFAULT_SETTINGS: Settings = {
  trackedMacros: ["calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium"],
  units: { weight: "kg", height: "cm", volume: "ml", energy: "kcal" },
  theme: "system",
  weekStart: "monday",
};

const SEED_FOODS: Omit<Food, "id" | "createdAt" | "updatedAt">[] = [
  { name: "Chicken breast", brand: undefined, servingSize: 100, servingUnit: "g", calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, sugar: 0, sodium: 74, favorite: false, tags: ["protein", "meat"], timesUsed: 0 },
  { name: "White rice (cooked)", brand: undefined, servingSize: 100, servingUnit: "g", calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, sugar: 0, sodium: 1, favorite: false, tags: ["carbs", "grain"], timesUsed: 0 },
  { name: "Brown rice (cooked)", brand: undefined, servingSize: 100, servingUnit: "g", calories: 112, protein: 2.6, carbs: 24, fat: 0.9, fiber: 1.8, sugar: 0.4, sodium: 5, favorite: false, tags: ["carbs", "grain"], timesUsed: 0 },
  { name: "Whole egg", brand: undefined, servingSize: 50, servingUnit: "piece", calories: 72, protein: 6.3, carbs: 0.4, fat: 5, fiber: 0, sugar: 0.4, sodium: 71, saturatedFat: 1.6, cholesterol: 186, favorite: false, tags: ["protein", "dairy-free"], timesUsed: 0 },
  { name: "Rolled oats (dry)", brand: undefined, servingSize: 40, servingUnit: "g", calories: 152, protein: 5.1, carbs: 26, fat: 2.7, fiber: 4, sugar: 0.8, sodium: 2, favorite: false, tags: ["carbs", "breakfast"], timesUsed: 0 },
  { name: "Broccoli (raw)", brand: undefined, servingSize: 100, servingUnit: "g", calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6, sugar: 1.7, sodium: 33, potassium: 316, favorite: false, tags: ["vegetable"], timesUsed: 0 },
  { name: "Olive oil", brand: undefined, servingSize: 14, servingUnit: "tbsp", calories: 119, protein: 0, carbs: 0, fat: 14, fiber: 0, sugar: 0, sodium: 0, saturatedFat: 1.9, favorite: false, tags: ["fat"], timesUsed: 0 },
  { name: "Greek yogurt (0% fat)", brand: undefined, servingSize: 170, servingUnit: "g", calories: 100, protein: 17, carbs: 6, fat: 0.7, fiber: 0, sugar: 6, sodium: 65, favorite: false, tags: ["protein", "dairy"], timesUsed: 0 },
  { name: "Banana", brand: undefined, servingSize: 120, servingUnit: "piece", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1, sugar: 14, sodium: 1, potassium: 422, favorite: false, tags: ["fruit"], timesUsed: 0 },
  { name: "Apple", brand: undefined, servingSize: 182, servingUnit: "piece", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4, sugar: 19, sodium: 2, potassium: 195, favorite: false, tags: ["fruit"], timesUsed: 0 },
  { name: "Peanut butter (natural)", brand: undefined, servingSize: 32, servingUnit: "tbsp", calories: 188, protein: 8, carbs: 6, fat: 16, fiber: 2, sugar: 3, sodium: 147, saturatedFat: 3, favorite: false, tags: ["fat", "protein"], timesUsed: 0 },
  { name: "Salmon (atlantic, raw)", brand: undefined, servingSize: 100, servingUnit: "g", calories: 208, protein: 20, carbs: 0, fat: 13, fiber: 0, sugar: 0, sodium: 59, saturatedFat: 3, cholesterol: 63, potassium: 363, favorite: false, tags: ["protein", "fish"], timesUsed: 0 },
  { name: "Ground beef 93/7", brand: undefined, servingSize: 100, servingUnit: "g", calories: 152, protein: 21, carbs: 0, fat: 7.5, fiber: 0, sugar: 0, sodium: 75, saturatedFat: 2.9, cholesterol: 71, favorite: false, tags: ["protein", "meat"], timesUsed: 0 },
  { name: "Sweet potato (baked)", brand: undefined, servingSize: 150, servingUnit: "piece", calories: 130, protein: 2.9, carbs: 31, fat: 0.1, fiber: 4.8, sugar: 10, sodium: 65, potassium: 690, favorite: false, tags: ["carbs", "vegetable"], timesUsed: 0 },
  { name: "Avocado", brand: undefined, servingSize: 150, servingUnit: "piece", calories: 240, protein: 3, carbs: 13, fat: 22, fiber: 10, sugar: 1, sodium: 11, saturatedFat: 3.2, potassium: 728, favorite: false, tags: ["fat"], timesUsed: 0 },
  { name: "Almonds (raw)", brand: undefined, servingSize: 28, servingUnit: "g", calories: 164, protein: 6, carbs: 6, fat: 14, fiber: 3.5, sugar: 1.2, sodium: 0, saturatedFat: 1.1, potassium: 200, favorite: false, tags: ["fat", "snack"], timesUsed: 0 },
  { name: "Whole milk", brand: undefined, servingSize: 244, servingUnit: "ml", calories: 149, protein: 8, carbs: 12, fat: 8, fiber: 0, sugar: 12, sodium: 105, saturatedFat: 4.6, cholesterol: 24, potassium: 322, favorite: false, tags: ["dairy"], timesUsed: 0 },
  { name: "Cheddar cheese", brand: undefined, servingSize: 28, servingUnit: "g", calories: 113, protein: 7, carbs: 0.4, fat: 9.3, fiber: 0, sugar: 0.1, sodium: 174, saturatedFat: 5.4, cholesterol: 29, favorite: false, tags: ["dairy", "fat"], timesUsed: 0 },
  { name: "Quinoa (cooked)", brand: undefined, servingSize: 185, servingUnit: "g", calories: 222, protein: 8.1, carbs: 39, fat: 3.6, fiber: 5.2, sugar: 1.6, sodium: 13, potassium: 318, favorite: false, tags: ["carbs", "protein", "grain"], timesUsed: 0 },
  { name: "Black beans (cooked)", brand: undefined, servingSize: 172, servingUnit: "g", calories: 227, protein: 15, carbs: 41, fat: 0.9, fiber: 15, sugar: 0.6, sodium: 2, potassium: 611, favorite: false, tags: ["carbs", "protein", "legume"], timesUsed: 0 },
  { name: "Spinach (raw)", brand: undefined, servingSize: 30, servingUnit: "g", calories: 7, protein: 0.9, carbs: 1.1, fat: 0.1, fiber: 0.7, sugar: 0.1, sodium: 24, potassium: 167, favorite: false, tags: ["vegetable"], timesUsed: 0 },
  { name: "Tomato (raw)", brand: undefined, servingSize: 123, servingUnit: "piece", calories: 22, protein: 1.1, carbs: 4.8, fat: 0.2, fiber: 1.5, sugar: 3.2, sodium: 6, potassium: 292, favorite: false, tags: ["vegetable"], timesUsed: 0 },
  { name: "Whole-wheat pasta (cooked)", brand: undefined, servingSize: 140, servingUnit: "g", calories: 174, protein: 7.5, carbs: 37, fat: 0.8, fiber: 4.5, sugar: 0.7, sodium: 4, potassium: 123, favorite: false, tags: ["carbs", "grain"], timesUsed: 0 },
  { name: "Whole-wheat bread", brand: undefined, servingSize: 28, servingUnit: "slice", calories: 69, protein: 3.6, carbs: 12, fat: 1, fiber: 1.9, sugar: 1.5, sodium: 132, potassium: 71, favorite: false, tags: ["carbs", "grain"], timesUsed: 0 },
  { name: "Tofu (firm)", brand: undefined, servingSize: 126, servingUnit: "g", calories: 94, protein: 10, carbs: 2.3, fat: 5.4, fiber: 0.3, sugar: 0.7, sodium: 9, potassium: 150, favorite: false, tags: ["protein", "vegan"], timesUsed: 0 },
];

/* ─── Singleton ─── */
let _db: MacroTrackDB | null = null;

function getDB(): MacroTrackDB {
  if (!_db) _db = new MacroTrackDB();
  return _db;
}

async function ensureSeeded(db: MacroTrackDB) {
  const count = await db.foods.count();
  if (count > 0) return;

  const ts = now();
  await db.foods.bulkAdd(
    SEED_FOODS.map((f) => ({ ...f, id: uid(), createdAt: ts, updatedAt: ts }))
  );

  await db.goals.put({ ...DEFAULT_GOALS, _id: "singleton" });
  await db.profile.put({ ...DEFAULT_PROFILE, _id: "singleton" });
  await db.settings.put({ ...DEFAULT_SETTINGS, _id: "singleton" });
}

/* ─── Adapter implementation ─── */
export function createLocalAdapter(): DbAdapter {
  let seeded = false;

  async function ready(): Promise<MacroTrackDB> {
    const db = getDB();
    if (!seeded) {
      await ensureSeeded(db);
      seeded = true;
    }
    return db;
  }

  return {
    foods: {
      async list() {
        const db = await ready();
        return db.foods.orderBy("name").toArray();
      },
      async get(id) {
        const db = await ready();
        return db.foods.get(id);
      },
      async create(data) {
        const db = await ready();
        const ts = now();
        const food: Food = { ...data, id: uid(), timesUsed: 0, favorite: data.favorite ?? false, tags: data.tags ?? [], createdAt: ts, updatedAt: ts };
        await db.foods.add(food);
        return food;
      },
      async update(id, data) {
        const db = await ready();
        await db.foods.update(id, { ...data, updatedAt: now() });
        return (await db.foods.get(id))!;
      },
      async delete(id) {
        const db = await ready();
        await db.foods.delete(id);
      },
      async search(query) {
        const db = await ready();
        const q = query.toLowerCase();
        return db.foods
          .filter((f) => f.name.toLowerCase().includes(q) || (f.brand ?? "").toLowerCase().includes(q))
          .sortBy("timesUsed")
          .then((r) => r.reverse());
      },
      async incrementUsed(id) {
        const db = await ready();
        const food = await db.foods.get(id);
        if (food) await db.foods.update(id, { timesUsed: food.timesUsed + 1, updatedAt: now() });
      },
      async toggleFavorite(id) {
        const db = await ready();
        const food = await db.foods.get(id);
        if (!food) throw new Error("Food not found");
        await db.foods.update(id, { favorite: !food.favorite, updatedAt: now() });
        return (await db.foods.get(id))!;
      },
    },

    entries: {
      async listByDate(date) {
        const db = await ready();
        return db.entries.where("date").equals(date).toArray();
      },
      async listByRange(start, end) {
        const db = await ready();
        return db.entries.where("date").between(start, end, true, true).toArray();
      },
      async create(data) {
        const db = await ready();
        const entry: Entry = { ...data, id: uid(), createdAt: now() };
        await db.entries.add(entry);
        return entry;
      },
      async update(id, data) {
        const db = await ready();
        await db.entries.update(id, data);
        return (await db.entries.get(id))!;
      },
      async delete(id) {
        const db = await ready();
        await db.entries.delete(id);
      },
    },

    recipes: {
      async list() {
        const db = await ready();
        return db.recipes.orderBy("name").toArray();
      },
      async get(id) {
        const db = await ready();
        return db.recipes.get(id);
      },
      async create(data) {
        const db = await ready();
        const recipe: Recipe = { ...data, id: uid(), createdAt: now(), favorite: data.favorite ?? false, tags: data.tags ?? [] };
        await db.recipes.add(recipe);
        return recipe;
      },
      async update(id, data) {
        const db = await ready();
        await db.recipes.update(id, data);
        return (await db.recipes.get(id))!;
      },
      async delete(id) {
        const db = await ready();
        await db.recipes.delete(id);
      },
    },

    weightLog: {
      async list() {
        const db = await ready();
        return db.weightLog.orderBy("date").toArray();
      },
      async create(data) {
        const db = await ready();
        const entry: WeightLog = { ...data, id: uid() };
        await db.weightLog.add(entry);
        return entry;
      },
      async update(id, data) {
        const db = await ready();
        await db.weightLog.update(id, data);
        return (await db.weightLog.get(id))!;
      },
      async delete(id) {
        const db = await ready();
        await db.weightLog.delete(id);
      },
    },

    measurements: {
      async list() {
        const db = await ready();
        return db.measurements.orderBy("date").toArray();
      },
      async create(data) {
        const db = await ready();
        const m: Measurements = { ...data, id: uid() };
        await db.measurements.add(m);
        return m;
      },
      async delete(id) {
        const db = await ready();
        await db.measurements.delete(id);
      },
    },

    exercise: {
      async list() {
        const db = await ready();
        return db.exercise.orderBy("date").toArray();
      },
      async listByDate(date) {
        const db = await ready();
        return db.exercise.where("date").equals(date).toArray();
      },
      async create(data) {
        const db = await ready();
        const e: Exercise = { ...data, id: uid() };
        await db.exercise.add(e);
        return e;
      },
      async delete(id) {
        const db = await ready();
        await db.exercise.delete(id);
      },
    },

    goals: {
      async get() {
        const db = await ready();
        const g = await db.goals.get("singleton");
        return g ?? { ...DEFAULT_GOALS, _id: "singleton" };
      },
      async update(data) {
        const db = await ready();
        const current = await db.goals.get("singleton") ?? { ...DEFAULT_GOALS, _id: "singleton" };
        const updated = { ...current, ...data };
        await db.goals.put(updated);
        return updated;
      },
    },

    profile: {
      async get() {
        const db = await ready();
        const p = await db.profile.get("singleton");
        return p ?? { ...DEFAULT_PROFILE, _id: "singleton" };
      },
      async update(data) {
        const db = await ready();
        const current = await db.profile.get("singleton") ?? { ...DEFAULT_PROFILE, _id: "singleton" };
        const updated = { ...current, ...data };
        await db.profile.put(updated);
        return updated;
      },
    },

    settings: {
      async get() {
        const db = await ready();
        const s = await db.settings.get("singleton");
        return s ?? { ...DEFAULT_SETTINGS, _id: "singleton" };
      },
      async update(data) {
        const db = await ready();
        const current = await db.settings.get("singleton") ?? { ...DEFAULT_SETTINGS, _id: "singleton" };
        const updated = { ...current, ...data, units: { ...current.units, ...(data.units ?? {}) } };
        await db.settings.put(updated);
        return updated;
      },
    },

    sleep: {
      async list() {
        const db = await ready();
        return db.sleep.orderBy("date").toArray();
      },
      async listByDate(date) {
        const db = await ready();
        return db.sleep.where("date").equals(date).toArray();
      },
      async create(data) {
        const db = await ready();
        const s: Sleep = { ...data, id: uid() };
        await db.sleep.add(s);
        return s;
      },
      async delete(id) {
        const db = await ready();
        await db.sleep.delete(id);
      },
    },

    mood: {
      async list() {
        const db = await ready();
        return db.mood.orderBy("date").toArray();
      },
      async listByDate(date) {
        const db = await ready();
        return db.mood.where("date").equals(date).toArray();
      },
      async create(data) {
        const db = await ready();
        const m: Mood = { ...data, id: uid() };
        await db.mood.add(m);
        return m;
      },
      async delete(id) {
        const db = await ready();
        await db.mood.delete(id);
      },
    },

    supplements: {
      async list() {
        const db = await ready();
        return db.supplements.toArray();
      },
      async create(data) {
        const db = await ready();
        const s: Supplement = { ...data, id: uid() };
        await db.supplements.add(s);
        return s;
      },
      async update(id, data) {
        const db = await ready();
        await db.supplements.update(id, data);
        return (await db.supplements.get(id))!;
      },
      async delete(id) {
        const db = await ready();
        await db.supplements.delete(id);
      },
      async logDay(date, supplementId, taken) {
        const db = await ready();
        const existing = await db.supplementLog
          .where("date").equals(date)
          .and((l) => l.supplementId === supplementId)
          .first();
        if (existing) {
          await db.supplementLog.update(existing.id, { taken });
        } else {
          await db.supplementLog.add({ id: uid(), date, supplementId, taken });
        }
      },
      async getLog(date) {
        const db = await ready();
        return db.supplementLog.where("date").equals(date).toArray();
      },
    },

    async exportAll() {
      const db = await ready();
      return {
        version: 1,
        exportedAt: now(),
        foods: await db.foods.toArray(),
        entries: await db.entries.toArray(),
        recipes: await db.recipes.toArray(),
        weightLog: await db.weightLog.toArray(),
        measurements: await db.measurements.toArray(),
        exercise: await db.exercise.toArray(),
        goals: await db.goals.toArray(),
        profile: await db.profile.toArray(),
        settings: await db.settings.toArray(),
        sleep: await db.sleep.toArray(),
        mood: await db.mood.toArray(),
        supplements: await db.supplements.toArray(),
        supplementLog: await db.supplementLog.toArray(),
      };
    },

    async importAll(json) {
      const db = await ready();
      await db.transaction(
        "rw",
        [db.foods, db.entries, db.recipes, db.weightLog, db.measurements, db.exercise, db.goals, db.profile, db.settings, db.sleep, db.mood, db.supplements, db.supplementLog],
        async () => {
          await db.foods.clear();
          await db.entries.clear();
          await db.recipes.clear();
          await db.weightLog.clear();
          await db.measurements.clear();
          await db.exercise.clear();
          await db.goals.clear();
          await db.profile.clear();
          await db.settings.clear();
          await db.sleep.clear();
          await db.mood.clear();
          await db.supplements.clear();
          await db.supplementLog.clear();

          if (json.foods) await db.foods.bulkAdd(json.foods as Food[]);
          if (json.entries) await db.entries.bulkAdd(json.entries as Entry[]);
          if (json.recipes) await db.recipes.bulkAdd(json.recipes as Recipe[]);
          if (json.weightLog) await db.weightLog.bulkAdd(json.weightLog as WeightLog[]);
          if (json.measurements) await db.measurements.bulkAdd(json.measurements as Measurements[]);
          if (json.exercise) await db.exercise.bulkAdd(json.exercise as Exercise[]);
          if (json.goals) await db.goals.bulkAdd(json.goals as (Goals & { _id: string })[]);
          if (json.profile) await db.profile.bulkAdd(json.profile as (Profile & { _id: string })[]);
          if (json.settings) await db.settings.bulkAdd(json.settings as (Settings & { _id: string })[]);
          if (json.sleep) await db.sleep.bulkAdd(json.sleep as Sleep[]);
          if (json.mood) await db.mood.bulkAdd(json.mood as Mood[]);
          if (json.supplements) await db.supplements.bulkAdd(json.supplements as Supplement[]);
          if (json.supplementLog) await db.supplementLog.bulkAdd(json.supplementLog as SupplementLog[]);
        }
      );
      seeded = true;
    },

    async resetAll() {
      const db = await ready();
      await db.foods.clear();
      await db.entries.clear();
      await db.recipes.clear();
      await db.weightLog.clear();
      await db.measurements.clear();
      await db.exercise.clear();
      await db.goals.clear();
      await db.profile.clear();
      await db.settings.clear();
      await db.sleep.clear();
      await db.mood.clear();
      await db.supplements.clear();
      await db.supplementLog.clear();
      seeded = false;
      await ensureSeeded(db);
      seeded = true;
    },
  };
}
