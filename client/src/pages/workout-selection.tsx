import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { ArrowLeft, Play } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { WorkoutSequence } from "@shared/schema";

export default function WorkoutSelection() {
  const [, setLocation] = useLocation();

  const { data: sequences = [], isLoading } = useQuery<WorkoutSequence[]>({
    queryKey: ["/api/sequences"],
  });

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffTime = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Created today";
    if (diffDays === 1) return "Created yesterday";
    return `Created ${diffDays} days ago`;
  };

  const startWorkout = (sequence: WorkoutSequence) => {
    setLocation(`/active-workout/${sequence.id}`);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center space-x-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/")}
          className="p-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h2 className="text-xl font-medium text-holdUp-text-primary">Start Workout</h2>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium text-holdUp-text-primary">Select Workout Sequence</h3>
        
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <Card key={i} className="shadow-material">
                <CardContent className="p-4">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t">
                      <div className="h-3 bg-gray-200 rounded w-24"></div>
                      <div className="h-8 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : sequences.length === 0 ? (
          <Card className="shadow-material">
            <CardContent className="p-4 text-center">
              <p className="text-holdUp-text-secondary mb-4">No workout sequences found.</p>
              <Button
                onClick={() => setLocation("/create-sequence")}
                className="bg-holdUp-primary text-white hover:bg-holdUp-primary-dark"
              >
                Create Your First Sequence
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sequences.map((sequence) => (
              <Card key={sequence.id} className="shadow-material cursor-pointer hover:shadow-material-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-holdUp-text-primary">{sequence.name}</h4>
                    <span className="text-xs bg-gray-100 text-holdUp-text-secondary px-2 py-1 rounded-full">
                      {sequence.exercises.length} exercises
                    </span>
                  </div>
                  
                  {sequence.description && (
                    <p className="text-sm text-holdUp-text-secondary mb-3">{sequence.description}</p>
                  )}
                  
                  <div className="flex flex-wrap gap-2 mb-3">
                    {sequence.exercises.map((exercise, index) => (
                      <span
                        key={index}
                        className="text-xs bg-holdUp-primary/10 text-holdUp-primary px-2 py-1 rounded"
                      >
                        {exercise}
                      </span>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-sm text-holdUp-text-secondary">
                      {formatDate(sequence.createdAt)}
                    </span>
                    <Button
                      onClick={() => startWorkout(sequence)}
                      className="bg-holdUp-secondary text-white px-4 py-2 text-sm font-medium hover:bg-opacity-80"
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Start Workout
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
