export default function LevelBadge({ level, size = "sm" }) {
  const sizeCls = size === "lg" ? "px-3 py-1 text-lg" : "px-2 py-0.5 text-xs";
  return (
    <span className={`shrink-0 rounded-full border-b-2 border-gold-deep bg-gold font-game text-gold-ink ${sizeCls}`}>
      Lv.{level}
    </span>
  );
}
