export default function Card({ title, onClose, className = "", children }) {
  return (
    <div className="panel">
      {title && (
        <div className="panel-title">
          <span className="absolute left-2.5 top-1/2 flex -translate-y-1/2 gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-cyan-glow/80"></span>
            <span className="h-2 w-2 rounded-full bg-ink-dim/50"></span>
          </span>
          <span className="truncate">{title}</span>
          {onClose && (
            <button
              onClick={onClose}
              aria-label="닫기"
              className="absolute right-2 top-1/2 grid h-5 w-5 -translate-y-1/2 cursor-pointer place-items-center rounded border border-inset-line bg-inset text-[10px] text-ink-dim transition hover:text-ink"
            >
              ✕
            </button>
          )}
        </div>
      )}
      <div className={`panel-body ${className}`}>{children}</div>
    </div>
  );
}
