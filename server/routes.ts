import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkoutSequenceSchema, insertWorkoutSchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);
  // Workout Sequences routes
  app.get("/api/sequences", async (req, res) => {
    try {
      const sequences = await storage.getWorkoutSequences();
      res.json(sequences);
    } catch (error) {
      res.status(500).json({ message: "Failed to get workout sequences" });
    }
  });

  app.get("/api/sequences/:id", async (req, res) => {
    try {
      const sequence = await storage.getWorkoutSequence(req.params.id);
      if (!sequence) {
        return res.status(404).json({ message: "Workout sequence not found" });
      }
      res.json(sequence);
    } catch (error) {
      res.status(500).json({ message: "Failed to get workout sequence" });
    }
  });

  app.post("/api/sequences", async (req, res) => {
    try {
      const validatedData = insertWorkoutSequenceSchema.parse(req.body);
      const sequence = await storage.createWorkoutSequence(validatedData);
      res.status(201).json(sequence);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create workout sequence" });
    }
  });

  app.delete("/api/sequences/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteWorkoutSequence(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Workout sequence not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete workout sequence" });
    }
  });

  // Workouts routes
  app.get("/api/workouts", async (req, res) => {
    try {
      const workouts = await storage.getWorkouts();
      res.json(workouts);
    } catch (error) {
      res.status(500).json({ message: "Failed to get workouts" });
    }
  });

  app.get("/api/workouts/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const workouts = await storage.getRecentWorkouts(limit);
      res.json(workouts);
    } catch (error) {
      res.status(500).json({ message: "Failed to get recent workouts" });
    }
  });

  app.get("/api/workouts/:id", async (req, res) => {
    try {
      const workout = await storage.getWorkout(req.params.id);
      if (!workout) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      res.status(500).json({ message: "Failed to get workout" });
    }
  });

  app.post("/api/workouts", async (req, res) => {
    try {
      // Convert date strings to Date objects
      const bodyWithDates = {
        ...req.body,
        startTime: new Date(req.body.startTime),
        endTime: req.body.endTime ? new Date(req.body.endTime) : null,
      };
      
      const validatedData = insertWorkoutSchema.parse(bodyWithDates);
      const workout = await storage.createWorkout(validatedData);
      res.status(201).json(workout);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create workout" });
    }
  });

  app.patch("/api/workouts/:id", async (req, res) => {
    try {
      // Convert date strings to Date objects if present
      const updates = { ...req.body };
      if (updates.startTime) updates.startTime = new Date(updates.startTime);
      if (updates.endTime) updates.endTime = new Date(updates.endTime);
      
      const workout = await storage.updateWorkout(req.params.id, updates);
      if (!workout) {
        return res.status(404).json({ message: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      res.status(500).json({ message: "Failed to update workout" });
    }
  });

  app.get("/api/sequences/:id/workouts", async (req, res) => {
    try {
      const workouts = await storage.getWorkoutsBySequence(req.params.id);
      res.json(workouts);
    } catch (error) {
      res.status(500).json({ message: "Failed to get workouts for sequence" });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
