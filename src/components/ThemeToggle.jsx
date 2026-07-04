import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("statapp:theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <button
      onClick={() => setDark(!dark)}
      aria-label="다크 모드 전환"
      className="cursor-pointer rounded-full border-2 border-inset-line bg-inset px-3 py-1 font-game text-xs text-ink transition hover:bg-panel-light"
    >
      {dark ? "🌙 밤" : "☀️ 낮"}
    </button>
  );
}
