import { useState } from "react";
import { signInWithGoogle } from "../firebase/auth.js";
import Card from "../components/Card.jsx";

export default function Login() {
  const [error, setError] = useState("");

  const login = async () => {
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(`로그인에 실패했어요: ${e.message}`);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-sky-day p-4 dark:bg-night">
      <div className="w-full max-w-sm">
        <Card title="CHARACTER LOGIN" className="space-y-4 text-center">
          <p className="text-5xl">🍄</p>
          <h1 className="font-game text-3xl text-gold">능력치</h1>
          <p className="text-sm text-ink-dim">하루하루를 기록하면 AI가 캐릭터를 성장시켜줘요.</p>
          <button onClick={login} className="btn-gold w-full">
            Google로 시작하기
          </button>
          {error && <p className="text-sm text-[#ff8d84]">{error}</p>}
        </Card>
      </div>
    </div>
  );
}
