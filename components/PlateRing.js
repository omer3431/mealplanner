// A circular progress ring styled like a plate, used to show calories
// consumed against the daily goal. Segments can layer macro breakdowns
// as colored arcs around the same ring.

export default function PlateRing({ consumed, goal, protein, carbs, fat }) {
  const radius = 85;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(consumed / goal, 1);
  const overGoal = consumed > goal;

  return (
    <div className="relative w-56 h-56 shrink-0">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="#E7EEE5"
          strokeWidth="14"
        />
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke={overGoal ? "#B5495B" : "#4A7856"}
          strokeWidth="14"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct)}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono text-3xl text-ink">
          {Math.round(consumed)}
        </span>
        <span className="text-sm text-ink/60">of {goal} kcal</span>
        {(protein || carbs || fat) && (
          <div className="flex gap-3 mt-3 text-xs font-mono">
            <span className="text-sage-dark">P {Math.round(protein || 0)}g</span>
            <span className="text-mango-dark">C {Math.round(carbs || 0)}g</span>
            <span className="text-berry">F {Math.round(fat || 0)}g</span>
          </div>
        )}
      </div>
    </div>
  );
}
