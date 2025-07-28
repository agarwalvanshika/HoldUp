import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dumbbell, BarChart3, Timer, Trophy } from "lucide-react";

export default function Landing() {
  return (
    <div className="px-4 py-8 space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <div className="w-20 h-20 bg-holdUp-primary rounded-full flex items-center justify-center mx-auto">
          <Dumbbell className="w-10 h-10 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-holdUp-text-primary mb-2">
            Welcome to HoldUp
          </h1>
          <p className="text-lg text-holdUp-text-secondary">
            Your personal workout tracking companion
          </p>
        </div>
      </div>

      {/* Features */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-holdUp-text-primary text-center mb-6">
          Track Your Fitness Journey
        </h2>
        
        <div className="grid gap-4">
          <Card className="shadow-material">
            <CardContent className="p-4 flex items-center space-x-4">
              <div className="w-12 h-12 bg-holdUp-secondary/20 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-holdUp-secondary" />
              </div>
              <div>
                <h3 className="font-medium text-holdUp-text-primary">Create Sequences</h3>
                <p className="text-sm text-holdUp-text-secondary">Build custom workout routines</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-material">
            <CardContent className="p-4 flex items-center space-x-4">
              <div className="w-12 h-12 bg-holdUp-accent/20 rounded-lg flex items-center justify-center">
                <Timer className="w-6 h-6 text-holdUp-primary" />
              </div>
              <div>
                <h3 className="font-medium text-holdUp-text-primary">Track Workouts</h3>
                <p className="text-sm text-holdUp-text-secondary">Log sets, reps, and weights in real-time</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-material">
            <CardContent className="p-4 flex items-center space-x-4">
              <div className="w-12 h-12 bg-holdUp-primary/20 rounded-lg flex items-center justify-center">
                <Trophy className="w-6 h-6 text-holdUp-primary" />
              </div>
              <div>
                <h3 className="font-medium text-holdUp-text-primary">View Progress</h3>
                <p className="text-sm text-holdUp-text-secondary">See your fitness journey unfold</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center space-y-4 pt-8">
        <p className="text-holdUp-text-secondary">
          Ready to start your fitness journey?
        </p>
        <Button
          onClick={() => window.location.href = '/api/login'}
          className="bg-holdUp-primary text-white px-8 py-3 text-lg font-medium hover:bg-holdUp-primary-dark"
        >
          Get Started
        </Button>
      </div>
    </div>
  );
}