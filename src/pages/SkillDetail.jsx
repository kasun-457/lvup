import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStats } from "../hooks/useStats.jsx";
import { levelFromXp, MAX_LEVEL, XP_PER_LEVEL } from "../utils/level.js";
import { toDateStr, lastNDays } from "../utils/date.js";
import Card from "../components/Card.jsx";
import Modal from "../components/Modal.jsx";
import LevelBadge from "../components/LevelBadge.jsx";
import XpBar from "../components/XpBar.jsx";

export default function SkillDetail() {
  const { skillId } = useParams();
  const { categories, skills, activities, ready, addActivity, deleteActivity } = useStats();
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [adjustXp, setAdjustXp] = useState(10);
  const [adjustReason, setAdjustReason] = useState("");

  if (!ready) return <p className="font-game text-lg">불러오는 중...</p>;

  const skill = skills.find((s) => s.id === skillId);
  if (!skill) {
    return (
      <div className="space-y-3">
        <p className="font-game text-lg">존재하지 않는 스탯이에요.</p>
        <Link to="/" className="btn-navy text-sm">🏠 대시보드로</Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === skill.categoryId);
  const level = levelFromXp(skill.totalXp);
  const history = activities
    .map((act) => {
      const award = act.awards.find((a) => a.skillId === skill.id);
      return award ? { act, award } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.act.date.localeCompare(a.act.date) || (b.act.createdAt ?? 0) - (a.act.createdAt ?? 0));

  const days = lastNDays(14);
  const xpByDay = days.map((d) =>
    history.filter((h) => h.act.date === d).reduce((sum, h) => sum + h.award.xp, 0)
  );
  const maxDay = Math.max(...xpByDay, 1);

  const applyAdjust = () => {
    const xp = Number(adjustXp) || 0;
    if (xp === 0) return;
    addActivity({
      date: toDateStr(),
      text: "",
      summary: adjustReason.trim() || "수동 보정",
      awards: [{ skillId: skill.id, xp, reason: adjustReason.trim() || "수동 보정" }],
      type: "manual",
    });
    setAdjustOpen(false);
    setAdjustReason("");
    setAdjustXp(10);
  };

  const removeActivity = (act) => {
    if (confirm("이 기록을 삭제하면 함께 오른 다른 스탯의 XP도 취소돼요. 삭제할까요?")) {
      deleteActivity(act);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link to="/" className="font-game text-sm hover:underline">
        ← 대시보드
      </Link>

      <Card title="STAT DETAIL" className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-4xl">{category?.emoji ?? "⭐"}</span>
          <div>
            <p className="font-game text-xs text-ink-dim">{category?.name}</p>
            <h1 className="font-game text-2xl">{skill.name}</h1>
          </div>
          <LevelBadge level={level} size="lg" />
          <button onClick={() => setAdjustOpen(true)} className="btn-navy ml-auto text-sm">
            🔧 수동 보정
          </button>
        </div>
        {skill.description && <p className="text-sm text-ink-dim">{skill.description}</p>}
        <XpBar xp={skill.totalXp} color={category?.color} />
        <p className="text-sm">
          누적 <span className="font-game text-gold">{skill.totalXp.toLocaleString()} XP</span>
          {level < MAX_LEVEL && (
            <span className="text-ink-dim">
              {" "}· 다음 레벨까지 {XP_PER_LEVEL - (skill.totalXp % XP_PER_LEVEL)} XP
            </span>
          )}
        </p>
      </Card>

      <Card title="GROWTH CHART">
        <div className="inset p-2">
          <div className="flex h-24 items-end gap-1">
            {xpByDay.map((xp, i) => (
              <div key={days[i]} className="flex-1">
                <div
                  className="mx-auto w-full rounded-t-sm transition-all"
                  style={{
                    height: `${Math.max(xp > 0 ? 8 : 2, (xp / maxDay) * 88)}px`,
                    backgroundColor: xp > 0 ? category?.color ?? "#8fdc4a" : "rgba(255,255,255,0.08)",
                  }}
                  title={`${days[i]} · +${xp} XP`}
                />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-ink-dim">
            <span>{days[0].slice(5)}</span>
            <span>오늘</span>
          </div>
        </div>
      </Card>

      <Card title="GROWTH LOG">
        {history.length === 0 ? (
          <p className="text-sm text-ink-dim">
            아직 기록이 없어요. 오늘 기록에서 첫 경험치를 획득해보세요!
          </p>
        ) : (
          <ul className="space-y-1.5">
            {history.map(({ act, award }) => (
              <li key={act.id} className="flex items-center gap-2 text-sm">
                <span className="shrink-0 font-game text-ink-dim">{act.date}</span>
                <span className="truncate">{award.reason || act.summary || "기록"}</span>
                <span className={`ml-auto shrink-0 font-game ${award.xp >= 0 ? "text-lime" : "text-[#ff8d84]"}`}>
                  {award.xp >= 0 ? "+" : ""}{award.xp} XP
                </span>
                <button
                  onClick={() => removeActivity(act)}
                  aria-label="기록 삭제"
                  className="shrink-0 cursor-pointer opacity-40 transition hover:opacity-100"
                >
                  🗑️
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title="ABILITY POINT">
        <div className="space-y-3">
          <div className="band">{skill.name} 수동 보정</div>
          <div>
            <label className="mb-1 block font-game text-xs text-ink-dim">XP (음수로 낮출 수도 있어요)</label>
            <input
              type="number"
              value={adjustXp}
              min={-100}
              max={100}
              onChange={(e) => setAdjustXp(e.target.value)}
              className="input-game w-28"
            />
          </div>
          <div>
            <label className="mb-1 block font-game text-xs text-ink-dim">이유</label>
            <input
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              placeholder="예: 자격증 취득 보너스"
              className="input-game"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setAdjustOpen(false)} className="btn-navy text-sm">취소</button>
            <button onClick={applyAdjust} className="btn-gold text-sm">적용</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
