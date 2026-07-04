import { useAuth } from "../hooks/useAuth.jsx";
import { useStats } from "../hooks/useStats.jsx";
import { isFirebaseEnabled } from "../firebase/config.js";
import { logout } from "../firebase/auth.js";
import { hasGeminiKey } from "../ai/gemini.js";
import Card from "../components/Card.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

export default function Settings() {
  const { user } = useAuth();
  const { categories, skills, activities, cloud, resetData } = useStats();

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ categories, skills, activities }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `능력치-백업-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    if (confirm("모든 데이터를 지우고 처음 상태로 되돌릴까요? 되돌릴 수 없어요!")) {
      resetData();
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="font-game text-2xl">⚙️ 설정</h1>

      <Card title="ACCOUNT" className="space-y-2">
        {cloud ? (
          <>
            <p className="text-sm">
              {user?.displayName} ({user?.email}) — 클라우드에 저장 중 ☁️
            </p>
            <button onClick={() => logout()} className="btn-navy text-sm">로그아웃</button>
          </>
        ) : (
          <p className="text-sm text-ink-dim">
            게스트 모드 — 데이터가 이 브라우저에만 저장돼요. Firebase를 연결하면 어느 기기에서든
            같은 캐릭터를 볼 수 있어요. (<code>my-app/.env</code>에 Firebase 설정값을 넣으면 자동으로 켜져요)
          </p>
        )}
      </Card>

      <Card title="DISPLAY" className="flex items-center justify-between">
        <p className="text-sm text-ink-dim">낮/밤 모드를 바꿀 수 있어요.</p>
        <ThemeToggle />
      </Card>

      <Card title="AI ANALYSIS" className="space-y-2">
        {hasGeminiKey() ? (
          <p className="text-sm">API 키 연결됨 ✅ — 오늘 기록에서 AI 분석을 쓸 수 있어요.</p>
        ) : (
          <p className="text-sm text-ink-dim">
            API 키가 없어요.{" "}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-cyan-glow underline">
              Google AI Studio
            </a>
            에서 무료로 발급받아 <code>my-app/.env</code>의 <code>VITE_GEMINI_API_KEY</code>에 넣어주세요.
          </p>
        )}
      </Card>

      <Card title="DATA" className="space-y-2">
        <p className="text-sm text-ink-dim">
          스탯 {skills.length}개 · 기록 {activities.length}개
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportData} className="btn-navy text-sm">📤 JSON으로 내보내기</button>
          {!cloud && (
            <button onClick={reset} className="btn-navy text-sm text-[#ff8d84]">🧨 초기화</button>
          )}
        </div>
      </Card>

      {!isFirebaseEnabled && (
        <Card title="CLOUD" className="space-y-1">
          <p className="text-sm text-ink-dim">
            Firebase 콘솔에서 프로젝트를 만들고, Google 로그인과 Firestore를 활성화한 뒤 설정값을{" "}
            <code>my-app/.env</code>에 넣으면 클라우드 저장이 켜져요. 자세한 방법은 프로젝트의 README를 확인하세요.
          </p>
        </Card>
      )}
    </div>
  );
}
