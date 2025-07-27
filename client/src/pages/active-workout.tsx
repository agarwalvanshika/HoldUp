import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StopCircle, Plus, ArrowRight, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import WorkoutTimer from "@/components/ui/workout-timer";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { WorkoutSequence, WorkoutExercise, WorkoutSet } from "@shared/schema";

export default function ActiveWorkout() {
  const { sequenceId } = useParams<{ sequenceId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [workoutId, setWorkoutId] = useState<string | null>(null);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [startTime] = useState(new Date());

  const { data: sequence, isLoading } = useQuery<WorkoutSequence>({
    queryKey: ["/api/sequences", sequenceId],
    enabled: !!sequenceId,
  });

  const createWorkoutMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/workouts", data);
      return response.json();
    },
    onSuccess: (workout) => {
      setWorkoutId(workout.id);
    },
  });

  const updateWorkoutMutation = useMutation({
    mutationFn: async (data: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/workouts/${data.id}`, data.updates);
      return response.json();
    },
  });

  useEffect(() => {
    if (sequence && !workoutId) {
      const initialExercises: WorkoutExercise[] = sequence.exercises.map(name => ({
        name,
        sets: [{ weight: 0, reps: 0, completed: false }]
      }));
      
      setExercises(initialExercises);
      
      createWorkoutMutation.mutate({
        sequenceId: sequence.id,
        sequenceName: sequence.name,
        startTime,
        exercises: initialExercises,
        isCompleted: false,
        totalSets: 0,
        totalReps: 0,
        totalWeight: 0,
      });
    }
  }, [sequence, workoutId]);

  const updateExercises = (newExercises: WorkoutExercise[]) => {
    setExercises(newExercises);
    
    if (workoutId) {
      const stats = calculateStats(newExercises);
      updateWorkoutMutation.mutate({
        id: workoutId,
        updates: {
          exercises: newExercises,
          ...stats,
        },
      });
    }
  };

  const calculateStats = (exercises: WorkoutExercise[]) => {
    const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).length, 0);
    const totalReps = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).reduce((r, s) => r + s.reps, 0), 0);
    const totalWeight = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).reduce((w, s) => w + (s.weight * s.reps), 0), 0);
    
    return { totalSets, totalReps, totalWeight };
  };

  const addSet = () => {
    const newExercises = [...exercises];
    newExercises[currentExerciseIndex].sets.push({ weight: 0, reps: 0, completed: false });
    updateExercises(newExercises);
  };

  const updateSet = (setIndex: number, field: 'weight' | 'reps', value: number) => {
    const newExercises = [...exercises];
    newExercises[currentExerciseIndex].sets[setIndex][field] = value;
    updateExercises(newExercises);
  };

  const completeSet = (setIndex: number) => {
    const newExercises = [...exercises];
    const currentSet = newExercises[currentExerciseIndex].sets[setIndex];
    
    if (currentSet.weight <= 0 || currentSet.reps <= 0) {
      toast({
        title: "Invalid Set",
        description: "Please enter valid weight and reps before completing the set.",
        variant: "destructive",
      });
      return;
    }
    
    currentSet.completed = true;
    updateExercises(newExercises);
  };

  const nextExercise = () => {
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    } else {
      finishWorkout();
    }
  };

  const finishWorkout = () => {
    if (workoutId) {
      const stats = calculateStats(exercises);
      updateWorkoutMutation.mutate({
        id: workoutId,
        updates: {
          endTime: new Date(),
          isCompleted: true,
          ...stats,
        },
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/workouts"] });
      setLocation(`/workout-summary/${workoutId}`);
    }
  };

  const stopWorkout = () => {
    if (confirm("Are you sure you want to stop this workout? Your progress will be saved.")) {
      finishWorkout();
    }
  };

  if (isLoading || !sequence) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-48 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const currentExercise = exercises[currentExerciseIndex];
  const completedExercises = exercises.slice(0, currentExerciseIndex);
  const progress = ((currentExerciseIndex + 1) / exercises.length) * 100;

  return (
    <div className="p-4 space-y-6">
      {/* Workout Header */}
      <Card className="shadow-material">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-medium text-holdUp-text-primary">{sequence.name}</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={stopWorkout}
              className="text-red-500 hover:text-red-700 p-2"
            >
              <StopCircle className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex items-center space-x-4 text-sm text-holdUp-text-secondary">
            <WorkoutTimer startTime={startTime} isActive={true} />
            <div className="flex items-center space-x-1">
              <span>{currentExerciseIndex + 1}/{exercises.length} exercises</span>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
            <div
              className="bg-holdUp-secondary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>

      {/* Current Exercise */}
      {currentExercise && (
        <Card className="shadow-material">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-holdUp-text-primary">{currentExercise.name}</h3>
              <span className="text-sm bg-holdUp-primary text-white px-3 py-1 rounded-full">
                Exercise {currentExerciseIndex + 1}/{exercises.length}
              </span>
            </div>

            {/* Set Logging */}
            <div className="space-y-3">
              {currentExercise.sets.map((set, index) => (
                <div key={index} className={`flex items-center space-x-3 p-3 rounded-lg ${set.completed ? 'bg-green-50' : 'bg-gray-50'}`}>
                  <span className="text-sm font-medium text-holdUp-text-secondary w-12">
                    Set {index + 1}
                  </span>
                  <div className="flex-1 grid grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs text-holdUp-text-secondary">Weight (lbs)</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        min="0"
                        value={set.weight || ""}
                        onChange={(e) => updateSet(index, 'weight', Math.max(0, parseInt(e.target.value) || 0))}
                        disabled={set.completed}
                        className="text-center"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-holdUp-text-secondary">Reps</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        min="0"
                        value={set.reps || ""}
                        onChange={(e) => updateSet(index, 'reps', Math.max(0, parseInt(e.target.value) || 0))}
                        disabled={set.completed}
                        className="text-center"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button
                        onClick={() => completeSet(index)}
                        disabled={set.completed}
                        className={`w-full p-2 text-sm font-medium ${
                          set.completed 
                            ? 'bg-holdUp-secondary text-white opacity-75' 
                            : 'bg-holdUp-secondary text-white hover:bg-opacity-80'
                        }`}
                      >
                        {set.completed ? <Check className="w-4 h-4" /> : "✓"}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Set & Exercise Controls */}
            <div className="flex space-x-3 mt-4">
              <Button
                onClick={addSet}
                variant="outline"
                className="flex-1 p-3 font-medium"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Set
              </Button>
              <Button
                onClick={nextExercise}
                className="flex-1 bg-holdUp-primary text-white p-3 font-medium hover:bg-holdUp-primary-dark"
              >
                {currentExerciseIndex === exercises.length - 1 ? "Finish Workout" : "Next Exercise"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Completed Exercises */}
      {completedExercises.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-holdUp-text-secondary">Completed Exercises</h4>
          {completedExercises.map((exercise, index) => {
            const completedSets = exercise.sets.filter(s => s.completed);
            const totalReps = completedSets.reduce((sum, s) => sum + s.reps, 0);
            const avgWeight = completedSets.length > 0 
              ? Math.round(completedSets.reduce((sum, s) => sum + s.weight, 0) / completedSets.length)
              : 0;
            
            return (
              <Card key={index} className="shadow-material opacity-75">
                <CardContent className="p-3">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-holdUp-text-primary">{exercise.name}</span>
                    <span className="text-sm text-holdUp-secondary">✓ Complete</span>
                  </div>
                  <div className="text-sm text-holdUp-text-secondary mt-1">
                    {completedSets.length} sets • {avgWeight} lbs • {totalReps} total reps
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
