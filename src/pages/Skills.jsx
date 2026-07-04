import { useState } from "react";
import { Link } from "react-router-dom";
import { useStats } from "../hooks/useStats.jsx";
import { levelFromXp } from "../utils/level.js";
import Card from "../components/Card.jsx";
import Modal from "../components/Modal.jsx";
import LevelBadge from "../components/LevelBadge.jsx";
import SkillFormModal from "../features/skills/SkillFormModal.jsx";

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

export default function Skills() {
  const { categories, skills, ready, addSkill, updateSkill, deleteSkill, updateCategory } = useStats();
  const [skillModal, setSkillModal] = useState(null);
  const [catModal, setCatModal] = useState(null);
  const [catName, setCatName] = useState("");
  const [catEmoji, setCatEmoji] = useState("");

  if (!ready) return <p className="font-game text-lg">불러오는 중...</p>;

  const openCatModal = (cat) => {
    setCatName(cat.name);
    setCatEmoji(cat.emoji);
    setCatModal(cat);
  };

  const saveCat = () => {
    if (catName.trim()) updateCategory(catModal.id, { name: catName.trim(), emoji: catEmoji.trim() || catModal.emoji });
    setCatModal(null);
  };

  const removeSkill = (skill) => {
    if (confirm(`'${skill.name}' 스탯을 삭제할까요? 지금까지 쌓은 ${skill.totalXp} XP도 사라져요.`)) {
      deleteSkill(skill.id);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="font-game text-2xl">🗂️ 스탯 관리</h1>

      {[...categories]
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map((cat) => {
          const catSkills = skills.filter((s) => s.categoryId === cat.id).sort(byOrder);
          return (
            <Card key={cat.id} title={`${cat.emoji} ${cat.name}`}>
              <div className="mb-2 flex items-center gap-2">
                <button onClick={() => openCatModal(cat)} className="btn-navy px-3 py-1 text-xs">
                  ✏️ 카테고리 수정
                </button>
                <button
                  onClick={() => setSkillModal({ categoryId: cat.id })}
                  className="btn-gold ml-auto px-3 py-1 text-xs"
                >
                  + 스탯 추가
                </button>
              </div>
              <ul className="space-y-1.5">
                {catSkills.map((skill) => (
                  <li
                    key={skill.id}
                    className="flex flex-wrap items-center gap-2 rounded-md border-2 border-inset-line bg-inset px-3 py-2"
                  >
                    <Link to={`/skills/${skill.id}`} className="pill transition hover:brightness-110">
                      {skill.name}
                    </Link>
                    <LevelBadge level={levelFromXp(skill.totalXp)} />
                    <span className="truncate text-xs text-ink-dim">{skill.description}</span>
                    <span className="ml-auto flex shrink-0 gap-2">
                      <button
                        onClick={() => setSkillModal({ skill })}
                        aria-label="스탯 수정"
                        className="cursor-pointer opacity-60 transition hover:opacity-100"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => removeSkill(skill)}
                        aria-label="스탯 삭제"
                        className="cursor-pointer opacity-60 transition hover:opacity-100"
                      >
                        🗑️
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}

      <SkillFormModal
        open={Boolean(skillModal)}
        onClose={() => setSkillModal(null)}
        categories={categories}
        initial={skillModal?.skill ?? null}
        defaultCategoryId={skillModal?.categoryId}
        onSubmit={(fields) => {
          if (skillModal?.skill) updateSkill(skillModal.skill.id, fields);
          else addSkill(fields.categoryId, fields.name, fields.description);
        }}
      />

      <Modal open={Boolean(catModal)} onClose={() => setCatModal(null)} title="CATEGORY EDIT">
        <div className="space-y-3">
          <div>
            <label className="mb-1 block font-game text-xs text-ink-dim">이름</label>
            <input value={catName} onChange={(e) => setCatName(e.target.value)} className="input-game" />
          </div>
          <div>
            <label className="mb-1 block font-game text-xs text-ink-dim">이모지</label>
            <input value={catEmoji} onChange={(e) => setCatEmoji(e.target.value)} className="input-game w-24" />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setCatModal(null)} className="btn-navy text-sm">취소</button>
            <button onClick={saveCat} className="btn-gold text-sm">저장</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
