import { z } from "zod";

/* ─── Enums ─── */
export const ServingUnitSchema = z.enum(["g", "ml", "oz", "cup", "tbsp", "tsp", "piece", "slice"]);
export const MealTypeSchema = z.enum(["breakfast", "lunch", "dinner", "snacks"]);
export const ActivityLevelSchema = z.enum(["sedentary", "light", "moderate", "active", "veryActive"]);
export const GoalTypeSchema = z.enum(["lose", "maintain", "gain"]);
export const SplitTypeSchema = z.enum(["balanced", "highProtein", "keto", "lowCarb", "custom"]);
export const CalorieStrategySchema = z.enum(["deficit", "maintain", "surplus"]);
export const SexSchema = z.enum(["male", "female", "other"]);
export const WeightUnitSchema = z.enum(["kg", "lb"]);
export const HeightUnitSchema = z.enum(["cm", "ft"]);
export const VolumeUnitSchema = z.enum(["ml", "floz"]);
export const EnergyUnitSchema = z.enum(["kcal", "kj"]);
export const ThemeSchema = z.enum(["system", "light", "dark"]);
export const WeekStartSchema = z.enum(["sunday", "monday"]);

/* ─── Food ─── */
export const FoodSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  brand: z.string().optional(),
  servingSize: z.number().positive(),
  servingUnit: ServingUnitSchema,
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fat: z.number().min(0),
  fiber: z.number().min(0).optional(),
  sugar: z.number().min(0).optional(),
  sodium: z.number().min(0).optional(),
  saturatedFat: z.number().min(0).optional(),
  cholesterol: z.number().min(0).optional(),
  potassium: z.number().min(0).optional(),
  favorite: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  timesUsed: z.number().int().min(0).default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreateFoodSchema = FoodSchema.omit({ id: true, createdAt: true, updatedAt: true, timesUsed: true });

/* ─── Entry ─── */
export const EntrySchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  mealType: MealTypeSchema,
  foodId: z.string(),
  servings: z.number().positive(),
  notes: z.string().optional(),
  createdAt: z.string(),
});

export const CreateEntrySchema = EntrySchema.omit({ id: true, createdAt: true });

/* ─── Recipe ─── */
export const RecipeItemSchema = z.object({
  foodId: z.string(),
  servings: z.number().positive(),
});

export const RecipeSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  description: z.string().optional(),
  servings: z.number().positive(),
  items: z.array(RecipeItemSchema),
  favorite: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  createdAt: z.string(),
});

export const CreateRecipeSchema = RecipeSchema.omit({ id: true, createdAt: true });

/* ─── Weight log ─── */
export const WeightLogSchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weight: z.number().positive(),
  bodyFat: z.number().min(0).max(100).optional(),
  notes: z.string().optional(),
});

export const CreateWeightLogSchema = WeightLogSchema.omit({ id: true });

/* ─── Measurements ─── */
export const MeasurementsSchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  waist: z.number().positive().optional(),
  chest: z.number().positive().optional(),
  arms: z.number().positive().optional(),
  hips: z.number().positive().optional(),
  thighs: z.number().positive().optional(),
  neck: z.number().positive().optional(),
});

export const CreateMeasurementsSchema = MeasurementsSchema.omit({ id: true });

/* ─── Exercise ─── */
export const ExerciseSchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  type: z.string().min(1),
  duration: z.number().positive(),
  caloriesBurned: z.number().min(0),
  notes: z.string().optional(),
});

export const CreateExerciseSchema = ExerciseSchema.omit({ id: true });

/* ─── Goals ─── */
export const GoalsSchema = z.object({
  calories: z.number().positive(),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fat: z.number().min(0),
  fiber: z.number().min(0).optional(),
  sugar: z.number().min(0).optional(),
  sodium: z.number().min(0).optional(),
  water: z.number().min(0).default(8),
  splitType: SplitTypeSchema.default("balanced"),
  calorieStrategy: CalorieStrategySchema.default("maintain"),
  deficitPercent: z.number().min(0).max(50).optional(),
});

/* ─── Profile ─── */
export const ProfileSchema = z.object({
  name: z.string().optional(),
  sex: SexSchema.default("male"),
  age: z.number().int().positive(),
  heightCm: z.number().positive(),
  weightKg: z.number().positive(),
  activityLevel: ActivityLevelSchema.default("moderate"),
  goal: GoalTypeSchema.default("maintain"),
});

/* ─── Settings ─── */
export const SettingsSchema = z.object({
  trackedMacros: z.array(z.string()).default(["calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium"]),
  units: z.object({
    weight: WeightUnitSchema.default("kg"),
    height: HeightUnitSchema.default("cm"),
    volume: VolumeUnitSchema.default("ml"),
    energy: EnergyUnitSchema.default("kcal"),
  }),
  theme: ThemeSchema.default("system"),
  weekStart: WeekStartSchema.default("monday"),
});

/* ─── Sleep ─── */
export const SleepSchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hours: z.number().min(0).max(24),
  quality: z.number().int().min(1).max(5).optional(),
  notes: z.string().optional(),
});

export const CreateSleepSchema = SleepSchema.omit({ id: true });

/* ─── Mood ─── */
export const MoodSchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mood: z.number().int().min(1).max(5),
  energy: z.number().int().min(1).max(5).optional(),
  hunger: z.number().int().min(1).max(5).optional(),
  notes: z.string().optional(),
});

export const CreateMoodSchema = MoodSchema.omit({ id: true });

/* ─── Supplement ─── */
export const SupplementSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  dose: z.string().optional(),
  active: z.boolean().default(true),
});

export const SupplementLogSchema = z.object({
  id: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  supplementId: z.string(),
  taken: z.boolean(),
});
