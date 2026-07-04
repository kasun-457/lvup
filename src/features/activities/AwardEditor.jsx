import { useState } from "react";

export default function AwardEditor({ awards, onChange, skills, categories }) {
  const [pick, setPick] = useState("");
  const catName = Object.fromEntries(categories.map((c) => [c.id, c.name]));
  const skillName = (id) => skills.find((s) => s.id === id)?.name ?? "삭제된 스탯";

  const setAward = (index, patch) =>
    onChange(awards.map((a, i) => (i === index ? { ...a, ...patch } : a)));

  const addRow = () => {
    const skillId = pick || skills[0]?.id;
    if (!skillId) return;
    onChange([...awards, { skillId, xp: 10, reason: "" }]);
  };

  const total = awards.reduce((sum, a) => sum + (Number(a.xp) || 0), 0);

  return (
    <div className="space-y-2">
      {awards.map((award, i) => (
        <div
          key={i}
          className="flex flex-wrap items-center gap-2 rounded-md border-2 border-inset-line bg-panel-light/40 p-2"
        >
          <span className="pill min-w-20">{skillName(award.skillId)}</span>
          <input
            type="number"
            value={award.xp}
            min={-100}
            max={100}
            onChange={(e) => setAward(i, { xp: Number(e.target.value) })}
            className="input-game w-20 shrink-0"
          />
          <input
            value={award.reason}
            onChange={(e) => setAward(i, { reason: e.target.value })}
            placeholder="이유"
            className="input-game min-w-32 flex-1"
          />
          <button
            onClick={() => onChange(awards.filter((_, j) => j !== i))}
            aria-label="이 스탯 제외"
            className="cursor-pointer text-lg transition hover:scale-110"
          >
            🗑️
          </button>
        </div>
      ))}
      {awards.length === 0 && (
        <p className="text-sm text-ink-dim">
          아직 획득한 경험치가 없어요. 아래에서 직접 추가할 수도 있어요.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <select value={pick} onChange={(e) => setPick(e.target.value)} className="input-game w-auto flex-1">
          {skills.map((s) => (
            <option key={s.id} value={s.id}>
              {catName[s.categoryId] ?? ""} · {s.name}
            </option>
          ))}
        </select>
        <button onClick={addRow} className="btn-navy text-sm">
          + 스탯 추가
        </button>
      </div>
      <p className="text-right font-game text-sm">
        합계 <span className="text-gold">{total} XP</span>
      </p>
    </div>
  );
}
