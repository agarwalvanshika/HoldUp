import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const workoutSequences = pgTable("workout_sequences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  exercises: jsonb("exercises").notNull().$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const workouts = pgTable("workouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sequenceId: varchar("sequence_id").notNull(),
  sequenceName: text("sequence_name").notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time"),
  exercises: jsonb("exercises").notNull().$type<WorkoutExercise[]>(),
  isCompleted: boolean("is_completed").default(false),
  totalSets: integer("total_sets").default(0),
  totalReps: integer("total_reps").default(0),
  totalWeight: integer("total_weight").default(0),
});

export const insertWorkoutSequenceSchema = createInsertSchema(workoutSequences).omit({
  id: true,
  createdAt: true,
});

export const insertWorkoutSchema = createInsertSchema(workouts).omit({
  id: true,
});

export type InsertWorkoutSequence = z.infer<typeof insertWorkoutSequenceSchema>;
export type WorkoutSequence = typeof workoutSequences.$inferSelect;

export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type Workout = typeof workouts.$inferSelect;

export interface WorkoutSet {
  weight: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExercise {
  name: string;
  sets: WorkoutSet[];
}

export const AVAILABLE_EXERCISES = [
  "Push-ups",
  "Squats", 
  "Deadlifts",
  "Bench Press",
  "Pull-ups",
  "Overhead Press",
  "Rows",
  "Lunges",
  "Planks",
  "Bicep Curls",
] as const;
