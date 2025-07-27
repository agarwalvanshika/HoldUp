import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle, Home, Share } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Workout } from "@shared/schema";

export default function WorkoutSummary() {
  const { workoutId } = useParams<{ workoutId: string }>();
  const [, setLocation] = useLocation();

  const { data: workout, isLoading } = useQuery<Workout>({
    queryKey: ["/api/workouts", workoutId],
    enabled: !!workoutId,
  });

  if (isLoading || !workout) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-6">
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-48 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const formatDuration = () => {
    if (!workout.endTime) return "0:00";
    const start = new Date(workout.startTime);
    const end = new Date(workout.endTime);
    const diffMinutes = Math.max(0, Math.floor((end.getTime() - start.getTime()) / (1000 * 60)));
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    return hours > 0 ? `${hours}:${minutes.toString().padStart(2, '0')}` : `${minutes}:00`;
  };

  const getProgressHighlights = () => {
    const highlights = [];
    
    if ((workout.totalWeight || 0) > 2000) {
      highlights.push({
        title: "Volume Achievement!",
        description: `Moved ${(workout.totalWeight || 0).toLocaleString()} lbs total weight`,
        type: "achievement"
      });
    }
    
    if ((workout.totalSets || 0) >= 15) {
      highlights.push({
        title: "High Volume Session",
        description: `Completed ${workout.totalSets || 0} sets - great endurance!`,
        type: "volume"
      });
    }
    
    if (workout.exercises.length >= 4) {
      highlights.push({
        title: "Full Body Workout",
        description: `Trained ${workout.exercises.length} different exercises`,
        type: "variety"
      });
    }
    
    return highlights;
  };

  const progressHighlights = getProgressHighlights();

  return (
    <div className="p-4 space-y-6">
      {/* Summary Header */}
      <Card className="shadow-material">
        <CardContent className="p-6 text-center">
          <div className="w-16 h-16 bg-holdUp-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-xl font-medium text-holdUp-text-primary mb-2">Workout Complete!</h2>
          <p className="text-holdUp-text-secondary">Great job on your {workout.sequenceName.toLowerCase()}</p>
        </CardContent>
      </Card>

      {/* Workout Stats */}
      <Card className="shadow-material">
        <CardContent className="p-4">
          <h3 className="text-lg font-medium text-holdUp-text-primary mb-4">Workout Summary</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-holdUp-primary">{formatDuration()}</div>
              <div className="text-sm text-holdUp-text-secondary">Duration</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-holdUp-primary">{workout.totalSets}</div>
              <div className="text-sm text-holdUp-text-secondary">Total Sets</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-holdUp-primary">{workout.totalReps}</div>
              <div className="text-sm text-holdUp-text-secondary">Total Reps</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-holdUp-primary">{(workout.totalWeight || 0).toLocaleString()}</div>
              <div className="text-sm text-holdUp-text-secondary">lbs Moved</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Exercise Breakdown */}
      <Card className="shadow-material">
        <CardContent className="p-4">
          <h3 className="text-lg font-medium text-holdUp-text-primary mb-4">Exercise Breakdown</h3>
          
          <div className="space-y-3">
            {workout.exercises.map((exercise, index) => {
              const completedSets = exercise.sets.filter(s => s.completed);
              const repsText = completedSets.map(s => s.reps).join(", ");
              const weightsText = completedSets.length > 0 
                ? completedSets.every(s => s.weight === completedSets[0].weight)
                  ? `${completedSets[0].weight} lbs`
                  : `${completedSets.map(s => s.weight).join(", ")} lbs`
                : "Bodyweight";
              
              return (
                <div key={index} className="border-b border-gray-100 pb-3 last:border-b-0">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-holdUp-text-primary">{exercise.name}</span>
                    <span className="text-sm text-holdUp-text-secondary">{completedSets.length} sets</span>
                  </div>
                  <div className="text-sm text-holdUp-text-secondary">
                    {repsText} reps • {weightsText}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Progress Highlights */}
      {progressHighlights.length > 0 && (
        <Card className="shadow-material">
          <CardContent className="p-4">
            <h3 className="text-lg font-medium text-holdUp-text-primary mb-4">Progress Highlights</h3>
            
            <div className="space-y-3">
              {progressHighlights.map((highlight, index) => (
                <div key={index} className={`flex items-center space-x-3 p-3 rounded-lg ${
                  highlight.type === 'achievement' ? 'bg-holdUp-secondary/10' :
                  highlight.type === 'volume' ? 'bg-holdUp-primary/10' : 'bg-orange-100'
                }`}>
                  <div className={`p-1 rounded ${
                    highlight.type === 'achievement' ? 'bg-holdUp-secondary text-white' :
                    highlight.type === 'volume' ? 'bg-holdUp-primary text-white' : 'bg-orange-500 text-white'
                  }`}>
                    {highlight.type === 'achievement' ? '🏆' : 
                     highlight.type === 'volume' ? '📈' : '🎯'}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-holdUp-text-primary">{highlight.title}</div>
                    <div className="text-xs text-holdUp-text-secondary">{highlight.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        <Button
          onClick={() => setLocation("/")}
          className="w-full bg-holdUp-primary text-white p-4 font-medium hover:bg-holdUp-primary-dark"
        >
          <Home className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: 'My Workout Summary',
                text: `Just completed ${workout.sequenceName}! ${workout.totalSets} sets, ${workout.totalReps} reps, ${workout.totalWeight} lbs moved.`,
              });
            }
          }}
          className="w-full p-4 font-medium"
        >
          <Share className="w-4 h-4 mr-2" />
          Share Workout
        </Button>
      </div>
    </div>
  );
}
