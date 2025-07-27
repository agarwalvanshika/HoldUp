import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Plus, Play, TrendingUp, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Workout } from "@shared/schema";

export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { data: recentWorkouts = [], isLoading } = useQuery<Workout[]>({
    queryKey: ["/api/workouts/recent"],
  });

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    const now = new Date();
    const diffTime = now.getTime() - d.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString();
  };

  const formatDuration = (start: string | Date, end: string | Date | null) => {
    if (!end) return "In progress";
    const startTime = new Date(start);
    const endTime = new Date(end);
    const diff = Math.floor((endTime.getTime() - startTime.getTime()) / (1000 * 60));
    return `${diff} min`;
  };

  const weeklyStats = {
    completed: recentWorkouts.filter(w => {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return new Date(w.startTime) >= weekAgo;
    }).length,
    target: 5,
    totalTime: recentWorkouts
      .filter(w => {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return new Date(w.startTime) >= weekAgo && w.endTime;
      })
      .reduce((total, w) => {
        if (!w.endTime) return total;
        const duration = Math.floor((new Date(w.endTime).getTime() - new Date(w.startTime).getTime()) / (1000 * 60));
        return total + duration;
      }, 0)
  };

  return (
    <div className="p-4 space-y-6">
      {/* Quick Actions */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-holdUp-text-primary">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => setLocation("/create-sequence")}
            className="bg-holdUp-primary text-white p-4 h-auto flex flex-col items-center space-y-2 hover:bg-holdUp-primary-dark"
          >
            <Plus className="w-6 h-6" />
            <span className="text-sm font-medium">Create Sequence</span>
          </Button>
          <Button
            onClick={() => setLocation("/workout-selection")}
            className="bg-holdUp-secondary text-white p-4 h-auto flex flex-col items-center space-y-2 hover:bg-opacity-80"
          >
            <Play className="w-6 h-6" />
            <span className="text-sm font-medium">Start Workout</span>
          </Button>
        </div>
      </section>

      {/* Recent Workouts */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-holdUp-text-primary">Recent Workouts</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <Card key={i} className="shadow-material">
                <CardContent className="p-4">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-3"></div>
                    <div className="flex space-x-4">
                      <div className="h-3 bg-gray-200 rounded w-20"></div>
                      <div className="h-3 bg-gray-200 rounded w-20"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : recentWorkouts.length === 0 ? (
          <Card className="shadow-material">
            <CardContent className="p-4 text-center">
              <p className="text-holdUp-text-secondary">No workouts yet. Start your first workout!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {recentWorkouts.map((workout) => (
              <Card key={workout.id} className="shadow-material">
                <CardContent className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-holdUp-text-primary">{workout.sequenceName}</h3>
                      <p className="text-sm text-holdUp-text-secondary">
                        {formatDate(workout.startTime)}
                      </p>
                    </div>
                    <span className="text-xs bg-holdUp-secondary text-white px-2 py-1 rounded-full">
                      {formatDuration(workout.startTime, workout.endTime)}
                    </span>
                  </div>
                  <div className="flex space-x-4 text-sm text-holdUp-text-secondary">
                    <span>{workout.exercises.length} exercises</span>
                    <span>{workout.totalSets} sets</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Weekly Progress */}
      <section className="space-y-4">
        <h2 className="text-lg font-medium text-holdUp-text-primary">This Week</h2>
        <Card className="shadow-material">
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-holdUp-text-secondary">Workouts Completed</span>
              <span className="text-lg font-medium text-holdUp-primary">
                {weeklyStats.completed}/{weeklyStats.target}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-holdUp-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(weeklyStats.completed / weeklyStats.target) * 100}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-3 text-sm text-holdUp-text-secondary">
              <span>{Math.floor(weeklyStats.totalTime / 60)}h {weeklyStats.totalTime % 60}m total</span>
              <span>{weeklyStats.target - weeklyStats.completed} more to go!</span>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
