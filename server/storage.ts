import { type WorkoutSequence, type InsertWorkoutSequence, type Workout, type InsertWorkout, type WorkoutExercise, type User, type UpsertUser, workoutSequences, workouts, users } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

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

  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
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

  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    // In memory storage doesn't persist users - would need to be implemented
    return undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // In memory storage doesn't persist users - would need to be implemented
    const user: User = {
      id: userData.id || randomUUID(),
      email: userData.email || null,
      firstName: userData.firstName || null,
      lastName: userData.lastName || null,
      profileImageUrl: userData.profileImageUrl || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    return user;
  }
}

export class DatabaseStorage implements IStorage {
  async getWorkoutSequences(): Promise<WorkoutSequence[]> {
    const sequences = await db.select().from(workoutSequences).orderBy(desc(workoutSequences.createdAt));
    return sequences;
  }

  async getWorkoutSequence(id: string): Promise<WorkoutSequence | undefined> {
    const [sequence] = await db.select().from(workoutSequences).where(eq(workoutSequences.id, id));
    return sequence || undefined;
  }

  async createWorkoutSequence(insertSequence: InsertWorkoutSequence): Promise<WorkoutSequence> {
    const [sequence] = await db
      .insert(workoutSequences)
      .values({
        name: insertSequence.name,
        description: insertSequence.description,
        exercises: insertSequence.exercises as string[],
      })
      .returning();
    return sequence;
  }

  async deleteWorkoutSequence(id: string): Promise<boolean> {
    const result = await db.delete(workoutSequences).where(eq(workoutSequences.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getWorkouts(): Promise<Workout[]> {
    const workoutList = await db.select().from(workouts).orderBy(desc(workouts.startTime));
    return workoutList;
  }

  async getWorkout(id: string): Promise<Workout | undefined> {
    const [workout] = await db.select().from(workouts).where(eq(workouts.id, id));
    return workout || undefined;
  }

  async getRecentWorkouts(limit: number = 10): Promise<Workout[]> {
    const workoutList = await db
      .select()
      .from(workouts)
      .where(eq(workouts.isCompleted, true))
      .orderBy(desc(workouts.startTime))
      .limit(limit);
    return workoutList;
  }

  async createWorkout(insertWorkout: InsertWorkout): Promise<Workout> {
    const [workout] = await db
      .insert(workouts)
      .values({
        sequenceId: insertWorkout.sequenceId,
        sequenceName: insertWorkout.sequenceName,
        startTime: insertWorkout.startTime,
        endTime: insertWorkout.endTime,
        exercises: insertWorkout.exercises as WorkoutExercise[],
        isCompleted: insertWorkout.isCompleted,
        totalSets: insertWorkout.totalSets,
        totalReps: insertWorkout.totalReps,
        totalWeight: insertWorkout.totalWeight,
      })
      .returning();
    return workout;
  }

  async updateWorkout(id: string, updates: Partial<Workout>): Promise<Workout | undefined> {
    const [workout] = await db
      .update(workouts)
      .set(updates)
      .where(eq(workouts.id, id))
      .returning();
    return workout || undefined;
  }

  async getWorkoutsBySequence(sequenceId: string): Promise<Workout[]> {
    const workoutList = await db
      .select()
      .from(workouts)
      .where(eq(workouts.sequenceId, sequenceId))
      .orderBy(desc(workouts.startTime));
    return workoutList.filter(w => w.isCompleted);
  }

  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }
}

export const storage = new DatabaseStorage();
