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

export interface DbAdapter {
  /* Foods */
  foods: {
    list(): Promise<Food[]>;
    get(id: string): Promise<Food | undefined>;
    create(data: CreateFood): Promise<Food>;
    update(id: string, data: Partial<CreateFood>): Promise<Food>;
    delete(id: string): Promise<void>;
    search(query: string): Promise<Food[]>;
    incrementUsed(id: string): Promise<void>;
    toggleFavorite(id: string): Promise<Food>;
  };

  /* Entries */
  entries: {
    listByDate(date: string): Promise<Entry[]>;
    listByRange(start: string, end: string): Promise<Entry[]>;
    create(data: CreateEntry): Promise<Entry>;
    update(id: string, data: Partial<CreateEntry>): Promise<Entry>;
    delete(id: string): Promise<void>;
  };

  /* Recipes */
  recipes: {
    list(): Promise<Recipe[]>;
    get(id: string): Promise<Recipe | undefined>;
    create(data: CreateRecipe): Promise<Recipe>;
    update(id: string, data: Partial<CreateRecipe>): Promise<Recipe>;
    delete(id: string): Promise<void>;
  };

  /* Weight */
  weightLog: {
    list(): Promise<WeightLog[]>;
    create(data: CreateWeightLog): Promise<WeightLog>;
    update(id: string, data: Partial<CreateWeightLog>): Promise<WeightLog>;
    delete(id: string): Promise<void>;
  };

  /* Measurements */
  measurements: {
    list(): Promise<Measurements[]>;
    create(data: CreateMeasurements): Promise<Measurements>;
    delete(id: string): Promise<void>;
  };

  /* Exercise */
  exercise: {
    list(): Promise<Exercise[]>;
    listByDate(date: string): Promise<Exercise[]>;
    create(data: CreateExercise): Promise<Exercise>;
    delete(id: string): Promise<void>;
  };

  /* Goals — singleton */
  goals: {
    get(): Promise<Goals>;
    update(data: Partial<Goals>): Promise<Goals>;
  };

  /* Profile — singleton */
  profile: {
    get(): Promise<Profile>;
    update(data: Partial<Profile>): Promise<Profile>;
  };

  /* Settings — singleton */
  settings: {
    get(): Promise<Settings>;
    update(data: Partial<Settings>): Promise<Settings>;
  };

  /* Sleep */
  sleep: {
    list(): Promise<Sleep[]>;
    listByDate(date: string): Promise<Sleep[]>;
    create(data: CreateSleep): Promise<Sleep>;
    delete(id: string): Promise<void>;
  };

  /* Mood */
  mood: {
    list(): Promise<Mood[]>;
    listByDate(date: string): Promise<Mood[]>;
    create(data: CreateMood): Promise<Mood>;
    delete(id: string): Promise<void>;
  };

  /* Supplements */
  supplements: {
    list(): Promise<Supplement[]>;
    create(data: Omit<Supplement, "id">): Promise<Supplement>;
    update(id: string, data: Partial<Supplement>): Promise<Supplement>;
    delete(id: string): Promise<void>;
    logDay(date: string, supplementId: string, taken: boolean): Promise<void>;
    getLog(date: string): Promise<SupplementLog[]>;
  };

  /* Data management */
  exportAll(): Promise<Record<string, unknown>>;
  importAll(json: Record<string, unknown>): Promise<void>;
  resetAll(): Promise<void>;
}
