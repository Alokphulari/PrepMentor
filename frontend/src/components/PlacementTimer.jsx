import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { formatPlacementTime } from "../utils/placementTiming";

export default function PlacementTimer({ minutes, startedAt, onExpired }) {
  const totalSeconds = Math.max(1, Math.round(minutes * 60));
  const [remaining, setRemaining] = useState(() => Math.max(0, totalSeconds - Math.floor((Date.now() - startedAt) / 1000)));

  useEffect(() => {
    const update = () => setRemaining(Math.max(0, totalSeconds - Math.floor((Date.now() - startedAt) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [startedAt, totalSeconds]);

  useEffect(() => {
    if (remaining === 0) onExpired?.();
  }, [onExpired, remaining]);

  const urgent = remaining <= 60;
  return <div role="timer" aria-label={`Time remaining: ${formatPlacementTime(remaining)}`} className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-sm font-black tabular-nums ${urgent ? "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-300" : "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-300"}`}><Timer size={17} className={urgent ? "text-rose-500" : "text-indigo-500"}/>{formatPlacementTime(remaining)}</div>;
}
