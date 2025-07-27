import { useLocation } from "wouter";
import { Home, List, Play, Plus } from "lucide-react";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/sequences", icon: List, label: "Sequences" },
    { path: "/workout-selection", icon: Play, label: "Workout" },
    { path: "/create-sequence", icon: Plus, label: "Create" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
      <div className="grid grid-cols-4 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center justify-center space-y-1 ${
                isActive ? "text-holdUp-primary" : "text-holdUp-text-secondary hover:text-holdUp-primary"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
