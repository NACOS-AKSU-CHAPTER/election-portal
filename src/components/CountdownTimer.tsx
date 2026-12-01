import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  endsAt: string;
  compact?: boolean;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ endsAt, compact = false }) => {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, new Date(endsAt).getTime() - Date.now())
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(Math.max(0, new Date(endsAt).getTime() - Date.now()));
    }, 1000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const totalSec = Math.floor(remaining / 1000);
  const hours = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const seconds = String(totalSec % 60).padStart(2, "0");

  if (totalSec <= 0) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-muted-foreground">
        <Clock className="h-3 w-3" /> Poll Ended
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-bold ${
        compact
          ? "text-[11px] text-primary bg-secondary px-2 py-0.5 rounded-full"
          : "text-xs text-primary bg-white border border-primary/20 px-3 py-1.5 rounded-full shadow-sm"
      }`}
    >
      <Clock className="h-3.5 w-3.5 animate-pulse" />
      <span>
        {hours}h : {minutes}m : {seconds}s left
      </span>
    </span>
  );
};
