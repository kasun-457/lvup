import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useStats } from "../hooks/useStats.jsx";
import { analyzeJournal, hasGeminiKey } from "../ai/gemini.js";
import { toDateStr } from "../utils/date.js";
import Card from "../components/Card.jsx";
import AwardEditor from "../features/activities/AwardEditor.jsx";

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

export default function Record() {
  const { skills, categories, addActivity, ready } = useStats();
  const navigate = useNavigate();
  const [date, setDate] = useState(toDateStr());
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [awards, setAwards] = useState([]);
  const [analyzed, setAnalyzed] = useState(false);

  if (!ready) return <p className="font-game text-lg">불러오는 중...</p>;

  const sortedSkills = [...skills].sort(byOrder);

  async function analyze() {
    if (!text.trim()) {
      setError("오늘 한 일을 먼저 적어주세요!");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await analyzeJournal({ text, date, skills: sortedSkills, categories });
      setSummary(result.summary);
      setAwards(result.awards);
      setAnalyzed(true);
      if (result.awards.length === 0) setError("AI가 성장한 스탯을 찾지 못했어요. 직접 추가해도 좋아요.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  function apply() {
    const clean = awards
      .map((a) => ({ ...a, xp: Number(a.xp) || 0 }))
      .filter((a) => a.xp !== 0);
    if (clean.length === 0) {
      setError("적용할 경험치가 없어요.");
      return;
    }
    addActivity({ date, text, summary, awards: clean, type: analyzed ? "ai" : "manual" });
    navigate("/");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="font-game text-2xl">✏️ 오늘의 모험 기록</h1>

      <Card title="DAILY RECORD" className="space-y-3">
        <div>
          <label className="mb-1 block font-game text-xs text-ink-dim">날짜</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-game w-auto" />
        </div>
        <div>
          <label className="mb-1 block font-game text-xs text-ink-dim">오늘 뭘 했나요?</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            placeholder={"예) 아침에 30분 달리기를 했다.\n영어 단어 50개를 외웠고, 저녁에는 친구를 만나 고민 상담을 해줬다."}
            className="input-game resize-y"
          />
        </div>
        {!hasGeminiKey() && (
          <div className="rounded-md border-2 border-gold-deep/70 bg-inset p-3 text-sm">
            <p className="font-game text-gold">🔑 Gemini API 키가 아직 없어요</p>
            <p className="mt-1 text-ink-dim">
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-glow underline"
              >
                Google AI Studio
              </a>
              에서 무료 키를 발급받아 <code>my-app/.env</code>의 <code>VITE_GEMINI_API_KEY</code>에
              넣으면 AI 분석을 쓸 수 있어요. 지금은 아래에서 직접 경험치를 추가할 수 있습니다.
            </p>
          </div>
        )}
        <button onClick={analyze} disabled={busy || !hasGeminiKey()} className="btn-gold w-full">
          {busy ? "🔮 분석 중..." : "🔮 AI에게 경험치 받기"}
        </button>
        {error && <p className="text-sm text-[#ff8d84]">{error}</p>}
      </Card>

      <Card title="REWARD" className="space-y-3">
        {summary && <p className="inset p-3 text-sm">💬 {summary}</p>}
        <AwardEditor awards={awards} onChange={setAwards} skills={sortedSkills} categories={categories} />
        <button onClick={apply} className="btn-gold w-full" disabled={awards.length === 0}>
          ✅ 적용하고 레벨업!
        </button>
      </Card>
    </div>
  );
}
