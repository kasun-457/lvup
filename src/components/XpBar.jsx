import { levelFromXp, progressInLevel, XP_PER_LEVEL, MAX_LEVEL } from "../utils/level.js";

export default function XpBar({ xp = 0, percent, color = "#8fdc4a", label }) {
  const level = levelFromXp(xp);
  const pct = percent ?? Math.round(progressInLevel(xp) * 100);
  const text =
    label ?? (level >= MAX_LEVEL ? "MAX" : `${Math.max(0, xp) % XP_PER_LEVEL} / ${XP_PER_LEVEL}`);
  return (
    <div className="relative h-4 w-full overflow-hidden rounded-full border-2 border-inset-line bg-inset">
      <div
        className="h-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
      <span
        className="absolute inset-0 grid place-items-center font-game text-[10px] leading-none text-white"
        style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}
      >
        {text}
      </span>
    </div>
  );
}
