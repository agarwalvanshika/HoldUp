import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import CreateSequence from "@/pages/create-sequence";
import WorkoutSelection from "@/pages/workout-selection";
import ActiveWorkout from "@/pages/active-workout";
import WorkoutSummary from "@/pages/workout-summary";
import Sequences from "@/pages/sequences";
import Landing from "@/pages/landing";
import Profile from "@/pages/profile";
import BottomNavigation from "@/components/ui/bottom-navigation";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/sequences" component={Sequences} />
          <Route path="/create-sequence" component={CreateSequence} />
          <Route path="/workout-selection" component={WorkoutSelection} />
          <Route path="/active-workout/:sequenceId" component={ActiveWorkout} />
          <Route path="/workout-summary/:workoutId" component={WorkoutSummary} />
          <Route path="/profile" component={Profile} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <TooltipProvider>
        <div className="min-h-screen bg-holdUp-surface">
          {/* App Header */}
          <header className="bg-white shadow-material sticky top-0 z-50">
            <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-holdUp-primary rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.57 14.86L22 13.43 20.57 12 17 15.57 8.43 7 12 3.43 10.57 2 9.14 3.43 7.71 2 5.57 4.14 4.14 2.71 2.71 4.14l1.43 1.43L2 7.71l1.43 1.43L2 10.57 3.43 12 7 8.43 15.57 17 12 20.57 13.43 22 14.86 20.57 16.29 22 18.43 19.86 19.86 21.29 21.29 19.86 19.86 18.43 22 16.29 20.57 14.86zM8 12l4 4 4-4-4-4-4 4z"/>
                  </svg>
                </div>
                <h1 className="text-xl font-medium text-holdUp-primary">HoldUp</h1>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="max-w-md mx-auto pb-20">
            <Router />
          </main>

          {/* Bottom Navigation - only show when authenticated */}
          {!isLoading && isAuthenticated && <BottomNavigation />}
        </div>
        <Toaster />
      </TooltipProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}

export default App;
