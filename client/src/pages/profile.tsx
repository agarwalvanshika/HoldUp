import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, Trophy, Target, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: recentWorkouts = [] } = useQuery({
    queryKey: ["/api/workouts/recent"],
    enabled: isAuthenticated,
  });

  const { data: sequences = [] } = useQuery({
    queryKey: ["/api/sequences"],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-holdUp-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  const totalWorkouts = recentWorkouts.length;
  const totalSequences = sequences.length;
  const totalSets = recentWorkouts.reduce((sum: number, workout: any) => sum + (workout.totalSets || 0), 0);
  const totalWeight = recentWorkouts.reduce((sum: number, workout: any) => sum + (workout.totalWeight || 0), 0);

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U';

  return (
    <div className="px-4 py-6 space-y-6">
      {/* Profile Header */}
      <Card className="shadow-material">
        <CardContent className="p-6 text-center">
          <Avatar className="w-20 h-20 mx-auto mb-4">
            <AvatarImage src={user.profileImageUrl || ''} />
            <AvatarFallback className="bg-holdUp-primary text-white text-xl">
              {initials}
            </AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-semibold text-holdUp-text-primary">
            {user.firstName && user.lastName 
              ? `${user.firstName} ${user.lastName}`
              : user.email || 'User'
            }
          </h1>
          {user.email && (
            <p className="text-holdUp-text-secondary mt-1">{user.email}</p>
          )}
          <div className="flex items-center justify-center text-sm text-holdUp-text-secondary mt-2">
            <Calendar className="w-4 h-4 mr-1" />
            Member since {new Date(user.createdAt).toLocaleDateString()}
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="shadow-material">
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-holdUp-primary/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Activity className="w-6 h-6 text-holdUp-primary" />
            </div>
            <p className="text-2xl font-bold text-holdUp-text-primary">{totalWorkouts}</p>
            <p className="text-sm text-holdUp-text-secondary">Workouts</p>
          </CardContent>
        </Card>

        <Card className="shadow-material">
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-holdUp-secondary/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Target className="w-6 h-6 text-holdUp-secondary" />
            </div>
            <p className="text-2xl font-bold text-holdUp-text-primary">{totalSequences}</p>
            <p className="text-sm text-holdUp-text-secondary">Sequences</p>
          </CardContent>
        </Card>

        <Card className="shadow-material">
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-holdUp-accent/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Trophy className="w-6 h-6 text-holdUp-primary" />
            </div>
            <p className="text-2xl font-bold text-holdUp-text-primary">{totalSets}</p>
            <p className="text-sm text-holdUp-text-secondary">Total Sets</p>
          </CardContent>
        </Card>

        <Card className="shadow-material">
          <CardContent className="p-4 text-center">
            <div className="w-12 h-12 bg-holdUp-primary/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Activity className="w-6 h-6 text-holdUp-primary" />
            </div>
            <p className="text-2xl font-bold text-holdUp-text-primary">{totalWeight}</p>
            <p className="text-sm text-holdUp-text-secondary">lbs Lifted</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      {recentWorkouts.length > 0 && (
        <Card className="shadow-material">
          <CardHeader>
            <CardTitle className="text-lg text-holdUp-text-primary">Recent Workouts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentWorkouts.slice(0, 3).map((workout: any) => (
              <div key={workout.id} className="flex justify-between items-center p-3 bg-holdUp-surface rounded-lg">
                <div>
                  <p className="font-medium text-holdUp-text-primary">{workout.sequenceName}</p>
                  <p className="text-sm text-holdUp-text-secondary">
                    {new Date(workout.startTime).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-holdUp-text-primary">{workout.totalSets} sets</p>
                  <p className="text-sm text-holdUp-text-secondary">{workout.totalWeight} lbs</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Logout Button */}
      <div className="pt-4">
        <Button
          onClick={() => window.location.href = '/api/logout'}
          variant="outline"
          className="w-full"
        >
          Sign Out
        </Button>
      </div>
    </div>
  );
}