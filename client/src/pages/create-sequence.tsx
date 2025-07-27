import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Plus, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AVAILABLE_EXERCISES } from "@shared/schema";

const createSequenceSchema = z.object({
  name: z.string().min(1, "Sequence name is required"),
  description: z.string().optional(),
});

export default function CreateSequence() {
  const [, setLocation] = useLocation();
  const [selectedExercises, setSelectedExercises] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof createSequenceSchema>>({
    resolver: zodResolver(createSequenceSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const createSequenceMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; exercises: string[] }) => {
      const response = await apiRequest("POST", "/api/sequences", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sequences"] });
      toast({
        title: "Success",
        description: "Workout sequence created successfully!",
      });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create workout sequence. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: z.infer<typeof createSequenceSchema>) => {
    if (selectedExercises.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one exercise.",
        variant: "destructive",
      });
      return;
    }

    createSequenceMutation.mutate({
      ...data,
      exercises: selectedExercises,
    });
  };

  const addExercise = () => {
    if (selectedExercises.length < 5) {
      setSelectedExercises([...selectedExercises, ""]);
    }
  };

  const removeExercise = (index: number) => {
    setSelectedExercises(selectedExercises.filter((_, i) => i !== index));
  };

  const updateExercise = (index: number, exercise: string) => {
    const updated = [...selectedExercises];
    updated[index] = exercise;
    setSelectedExercises(updated);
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
        <h2 className="text-xl font-medium text-holdUp-text-primary">Create Workout Sequence</h2>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Sequence Details */}
        <Card className="shadow-material">
          <CardContent className="p-4 space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm font-medium text-holdUp-text-primary">
                Sequence Name
              </Label>
              <Input
                id="name"
                placeholder="e.g., Upper Body Strength"
                {...form.register("name")}
                className="mt-2"
              />
              {form.formState.errors.name && (
                <p className="text-sm text-red-500 mt-1">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="description" className="text-sm font-medium text-holdUp-text-primary">
                Description (Optional)
              </Label>
              <Textarea
                id="description"
                placeholder="Brief description of this workout..."
                rows={2}
                {...form.register("description")}
                className="mt-2 resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* Exercise Selection */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-holdUp-text-primary">Exercises (Max 5)</h3>
            <span className="text-sm text-holdUp-text-secondary">{selectedExercises.length}/5</span>
          </div>

          {selectedExercises.map((exercise, index) => (
            <Card key={index} className="shadow-material">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <Select
                      value={exercise}
                      onValueChange={(value) => updateExercise(index, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Exercise" />
                      </SelectTrigger>
                      <SelectContent>
                        {AVAILABLE_EXERCISES.map((ex) => (
                          <SelectItem key={ex} value={ex}>
                            {ex}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeExercise(index)}
                    className="text-red-500 hover:text-red-700 p-2"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {selectedExercises.length < 5 && (
            <Button
              type="button"
              variant="outline"
              onClick={addExercise}
              className="w-full border-2 border-dashed border-gray-300 p-4 text-holdUp-text-secondary hover:border-holdUp-primary hover:text-holdUp-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Exercise
            </Button>
          )}
        </div>

        {/* Save Button */}
        <Button
          type="submit"
          disabled={createSequenceMutation.isPending}
          className="w-full bg-holdUp-primary text-white p-4 font-medium hover:bg-holdUp-primary-dark"
        >
          {createSequenceMutation.isPending ? "Saving..." : "Save Workout Sequence"}
        </Button>
      </form>
    </div>
  );
}
