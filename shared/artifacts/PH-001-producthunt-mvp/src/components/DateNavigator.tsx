import { formatDate, isToday, shiftDate, getToday } from "@/lib/utils";

interface DateNavigatorProps {
  date: string;
  onDateChange: (date: string) => void;
}

export default function DateNavigator({ date, onDateChange }: DateNavigatorProps) {
  const today = getToday();
  const currentIsToday = isToday(date);

  return (
    <div className="flex items-center justify-between mb-6 animate-fade-in">
      <button
        onClick={() => onDateChange(shiftDate(date, -1))}
        className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-secondary transition-colors"
        aria-label="Previous day"
      >
        ← Previous
      </button>

      <div className="text-center">
        <h1 className="text-xl font-bold">
          {currentIsToday ? "Today" : formatDate(date)}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {formatDate(date)}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {!currentIsToday && (
          <button
            onClick={() => onDateChange(today)}
            className="inline-flex items-center rounded-lg border px-3 py-2 text-sm font-medium hover:bg-secondary transition-colors"
          >
            Today
          </button>
        )}
        <button
          onClick={() => onDateChange(shiftDate(date, 1))}
          className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-secondary transition-colors"
          aria-label="Next day"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
