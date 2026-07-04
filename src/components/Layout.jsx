import { NavLink } from "react-router-dom";
import ThemeToggle from "./ThemeToggle.jsx";

const tabs = [
  { to: "/", label: "대시보드", emoji: "🏠" },
  { to: "/record", label: "오늘 기록", emoji: "✏️" },
  { to: "/skills", label: "스탯 관리", emoji: "🗂️" },
  { to: "/settings", label: "설정", emoji: "⚙️" },
];

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-sky-day pb-10 text-ground dark:bg-night dark:text-night-text">
      <header className="sticky top-0 z-10 border-b-4 border-panel-line bg-panel shadow-[0_4px_0_rgba(0,0,0,0.25)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-2.5">
          <NavLink to="/" className="mr-2 font-game text-xl text-gold">
            🍄 능력치
          </NavLink>
          <nav className="flex flex-1 flex-wrap gap-1.5">
            {tabs.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === "/"}
                className={({ isActive }) =>
                  isActive
                    ? "rounded-full border-b-2 border-gold-deep bg-gold px-3 py-1 font-game text-xs text-gold-ink"
                    : "rounded-full border-b-2 border-pill-line bg-pill px-3 py-1 font-game text-xs text-white opacity-90 transition hover:opacity-100"
                }
              >
                {tab.emoji} {tab.label}
              </NavLink>
            ))}
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
