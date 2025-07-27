import { type WorkoutSequence, type InsertWorkoutSequence, type Workout, type InsertWorkout, type WorkoutExercise } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Workout Sequences
  getWorkoutSequences(): Promise<WorkoutSequence[]>;
  getWorkoutSequence(id: string): Promise<WorkoutSequence | undefined>;
  createWorkoutSequence(sequence: InsertWorkoutSequence): Promise<WorkoutSequence>;
  deleteWorkoutSequence(id: string): Promise<boolean>;

  // Workouts
  getWorkouts(): Promise<Workout[]>;
  getWorkout(id: string): Promise<Workout | undefined>;
  getRecentWorkouts(limit?: number): Promise<Workout[]>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  updateWorkout(id: string, updates: Partial<Workout>): Promise<Workout | undefined>;
  getWorkoutsBySequence(sequenceId: string): Promise<Workout[]>;
}

export class MemStorage implements IStorage {
  private workoutSequences: Map<string, WorkoutSequence>;
  private workouts: Map<string, Workout>;

  constructor() {
    this.workoutSequences = new Map();
    this.workouts = new Map();
  }

  // Workout Sequences
  async getWorkoutSequences(): Promise<WorkoutSequence[]> {
    return Array.from(this.workoutSequences.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getWorkoutSequence(id: string): Promise<WorkoutSequence | undefined> {
    return this.workoutSequences.get(id);
  }

  async createWorkoutSequence(insertSequence: InsertWorkoutSequence): Promise<WorkoutSequence> {
    const id = randomUUID();
    const sequence: WorkoutSequence = {
      id,
      name: insertSequence.name,
      description: insertSequence.description || null,
      exercises: insertSequence.exercises as string[],
      createdAt: new Date(),
    };
    this.workoutSequences.set(id, sequence);
    return sequence;
  }

  async deleteWorkoutSequence(id: string): Promise<boolean> {
    return this.workoutSequences.delete(id);
  }

  // Workouts
  async getWorkouts(): Promise<Workout[]> {
    return Array.from(this.workouts.values()).sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
  }

  async getWorkout(id: string): Promise<Workout | undefined> {
    return this.workouts.get(id);
  }

  async getRecentWorkouts(limit: number = 10): Promise<Workout[]> {
    const workouts = await this.getWorkouts();
    return workouts.filter(w => w.isCompleted).slice(0, limit);
  }

  async createWorkout(insertWorkout: InsertWorkout): Promise<Workout> {
    const id = randomUUID();
    const workout: Workout = {
      id,
      sequenceId: insertWorkout.sequenceId,
      sequenceName: insertWorkout.sequenceName,
      startTime: insertWorkout.startTime,
      endTime: insertWorkout.endTime || null,
      exercises: insertWorkout.exercises as WorkoutExercise[],
      isCompleted: insertWorkout.isCompleted || false,
      totalSets: insertWorkout.totalSets || 0,
      totalReps: insertWorkout.totalReps || 0,
      totalWeight: insertWorkout.totalWeight || 0,
    };
    this.workouts.set(id, workout);
    return workout;
  }

  async updateWorkout(id: string, updates: Partial<Workout>): Promise<Workout | undefined> {
    const workout = this.workouts.get(id);
    if (!workout) return undefined;

    const updatedWorkout = { ...workout, ...updates };
    this.workouts.set(id, updatedWorkout);
    return updatedWorkout;
  }

  async getWorkoutsBySequence(sequenceId: string): Promise<Workout[]> {
    return Array.from(this.workouts.values())
      .filter(w => w.sequenceId === sequenceId && w.isCompleted)
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }
}

export const storage = new MemStorage();
