import { useState, useEffect } from "react";
import { Timer } from "lucide-react";

interface WorkoutTimerProps {
  startTime: Date;
  isActive: boolean;
}

export default function WorkoutTimer({ startTime, isActive }: WorkoutTimerProps) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      const now = new Date();
      const diff = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      setElapsed(diff);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, isActive]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex items-center space-x-1">
      <Timer className="w-4 h-4" />
      <span>{formatTime(elapsed)}</span>
    </div>
  );
}
