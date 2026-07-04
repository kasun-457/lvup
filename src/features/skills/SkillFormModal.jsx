import { useEffect, useState } from "react";
import Modal from "../../components/Modal.jsx";

export default function SkillFormModal({ open, onClose, onSubmit, categories, initial, defaultCategoryId }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(defaultCategoryId ?? categories[0]?.id ?? "");

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setDescription(initial?.description ?? "");
    setCategoryId(initial?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? "");
  }, [open, initial, defaultCategoryId, categories]);

  const submit = () => {
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), description: description.trim(), categoryId });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={initial ? "STAT EDIT" : "NEW STAT"}>
      <div className="space-y-3">
        <div>
          <label className="mb-1 block font-game text-xs text-ink-dim">이름</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="예: 일본어" className="input-game" autoFocus />
        </div>
        <div>
          <label className="mb-1 block font-game text-xs text-ink-dim">설명 (AI가 채점할 때 참고해요)</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="예: 일본어 회화, JLPT 공부"
            className="input-game"
          />
        </div>
        <div>
          <label className="mb-1 block font-game text-xs text-ink-dim">카테고리</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-game">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onClose} className="btn-navy text-sm">취소</button>
          <button onClick={submit} className="btn-gold text-sm">저장</button>
        </div>
      </div>
    </Modal>
  );
}
