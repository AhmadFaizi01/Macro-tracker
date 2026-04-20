import { z } from "zod";
import {
  FoodSchema, CreateFoodSchema,
  EntrySchema, CreateEntrySchema,
  RecipeSchema, CreateRecipeSchema,
  WeightLogSchema, CreateWeightLogSchema,
  MeasurementsSchema, CreateMeasurementsSchema,
  ExerciseSchema, CreateExerciseSchema,
  GoalsSchema, ProfileSchema, SettingsSchema,
  SleepSchema, CreateSleepSchema,
  MoodSchema, CreateMoodSchema,
  SupplementSchema, SupplementLogSchema,
} from "./schema";

export type Food = z.infer<typeof FoodSchema>;
export type CreateFood = z.infer<typeof CreateFoodSchema>;

export type Entry = z.infer<typeof EntrySchema>;
export type CreateEntry = z.infer<typeof CreateEntrySchema>;

export type Recipe = z.infer<typeof RecipeSchema>;
export type CreateRecipe = z.infer<typeof CreateRecipeSchema>;

export type WeightLog = z.infer<typeof WeightLogSchema>;
export type CreateWeightLog = z.infer<typeof CreateWeightLogSchema>;

export type Measurements = z.infer<typeof MeasurementsSchema>;
export type CreateMeasurements = z.infer<typeof CreateMeasurementsSchema>;

export type Exercise = z.infer<typeof ExerciseSchema>;
export type CreateExercise = z.infer<typeof CreateExerciseSchema>;

export type Goals = z.infer<typeof GoalsSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Settings = z.infer<typeof SettingsSchema>;

export type Sleep = z.infer<typeof SleepSchema>;
export type CreateSleep = z.infer<typeof CreateSleepSchema>;

export type Mood = z.infer<typeof MoodSchema>;
export type CreateMood = z.infer<typeof CreateMoodSchema>;

export type Supplement = z.infer<typeof SupplementSchema>;
export type SupplementLog = z.infer<typeof SupplementLogSchema>;

/* Composite: entry with resolved food data */
export interface EntryWithFood extends Entry {
  food: Food;
}

/* Computed macros for a set of entries */
export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
}
