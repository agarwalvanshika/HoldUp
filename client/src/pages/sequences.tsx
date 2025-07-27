import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, Trash2, Play } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { WorkoutSequence } from "@shared/schema";

export default function Sequences() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: sequences = [], isLoading } = useQuery<WorkoutSequence[]>({
    queryKey: ["/api/sequences"],
  });

  const deleteSequenceMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/sequences/${id}`);
      if (!response.ok) throw new Error("Failed to delete sequence");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sequences"] });
      toast({
        title: "Success",
        description: "Workout sequence deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete workout sequence. Please try again.",
        variant: "destructive",
      });
    },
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

  const deleteSequence = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      deleteSequenceMutation.mutate(id);
    }
  };

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-medium text-holdUp-text-primary">My Sequences</h2>
        <Button
          onClick={() => setLocation("/create-sequence")}
          className="bg-holdUp-primary text-white hover:bg-holdUp-primary-dark"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create New
        </Button>
      </div>

      {/* Sequences List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="shadow-material">
                <CardContent className="p-4">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <div className="h-6 bg-gray-200 rounded w-16"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                      <div className="h-6 bg-gray-200 rounded w-14"></div>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t">
                      <div className="h-3 bg-gray-200 rounded w-24"></div>
                      <div className="flex space-x-2">
                        <div className="h-8 bg-gray-200 rounded w-20"></div>
                        <div className="h-8 bg-gray-200 rounded w-8"></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : sequences.length === 0 ? (
          <Card className="shadow-material">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-holdUp-text-primary mb-2">No sequences yet</h3>
              <p className="text-holdUp-text-secondary mb-4">Create your first workout sequence to get started</p>
              <Button
                onClick={() => setLocation("/create-sequence")}
                className="bg-holdUp-primary text-white hover:bg-holdUp-primary-dark"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Sequence
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {sequences.map((sequence) => (
              <Card key={sequence.id} className="shadow-material">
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
                    <div className="flex space-x-2">
                      <Button
                        onClick={() => startWorkout(sequence)}
                        className="bg-holdUp-secondary text-white px-3 py-2 text-sm font-medium hover:bg-opacity-80"
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Start
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteSequence(sequence.id, sequence.name)}
                        className="text-red-500 hover:text-red-700 p-2"
                        disabled={deleteSequenceMutation.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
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