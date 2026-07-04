import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.jsx";
import { useStats } from "../hooks/useStats.jsx";
import { avgLevel, MAX_LEVEL } from "../utils/level.js";
import { toDateStr } from "../utils/date.js";
import Card from "../components/Card.jsx";
import XpBar from "../components/XpBar.jsx";
import CategoryPanel from "../features/dashboard/CategoryPanel.jsx";

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

function StatRow({ label, children }) {
  return (
    <div className="flex items-center gap-2">
      <span className="pill w-20 shrink-0">{label}</span>
      <span className="inset min-w-0 flex-1 truncate text-right font-game text-sm">{children}</span>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { categories, skills, activities, ready } = useStats();

  if (!ready) return <p className="font-game text-lg">캐릭터를 불러오는 중...</p>;

  const totalLevel = avgLevel(skills);
  const totalXp = skills.reduce((sum, s) => sum + s.totalXp, 0);
  const today = toDateStr();
  const todayXp = activities
    .filter((a) => a.date === today)
    .flatMap((a) => a.awards)
    .reduce((sum, a) => sum + a.xp, 0);
  const recent = [...activities]
    .sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? 0) - (a.createdAt ?? 0))
    .slice(0, 5);

  return (
    <div className="space-y-4">
      <Card title="CHARACTER STAT" className="space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-5xl">🧙‍♂️</span>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-1.5 sm:grid-cols-2">
            <StatRow label="이름">{user?.displayName ?? "게스트"}</StatRow>
            <StatRow label="종합 레벨">
              <span className="text-gold">Lv.{totalLevel}</span>
            </StatRow>
            <StatRow label="누적 XP">
              <span className="text-gold">{totalXp.toLocaleString()}</span>
            </StatRow>
            <StatRow label="오늘">
              <span className="text-lime">+{todayXp} XP</span>
            </StatRow>
          </div>
        </div>
        <XpBar
          percent={Math.max(1, Math.round((totalLevel / MAX_LEVEL) * 100))}
          color="#a44df0"
          label={`${totalLevel} / ${MAX_LEVEL}`}
        />
        <Link to="/record" className="btn-gold w-full">
          ✏️ 오늘 기록하기
        </Link>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        {[...categories]
          .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          .map((cat) => (
            <CategoryPanel
              key={cat.id}
              category={cat}
              skills={skills.filter((s) => s.categoryId === cat.id).sort(byOrder)}
            />
          ))}
      </div>

      <Card title="RECENT LOG">
        {recent.length === 0 ? (
          <p className="text-sm text-ink-dim">아직 기록이 없어요. 첫 모험을 기록해보세요!</p>
        ) : (
          <ul className="space-y-1.5">
            {recent.map((act) => (
              <li key={act.id} className="flex items-center gap-2 text-sm">
                <span className="shrink-0 font-game text-ink-dim">{act.date}</span>
                <span className="truncate">{act.summary || act.text || "수동 보정"}</span>
                <span className="ml-auto shrink-0 font-game text-lime">
                  +{act.awards.reduce((s, a) => s + a.xp, 0)} XP
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
