import { Routes, Route, Navigate } from "react-router-dom";
import { StatsProvider } from "./hooks/useStats.jsx";
import { useAuth } from "./hooks/useAuth.jsx";
import { isFirebaseEnabled } from "./firebase/config.js";
import Layout from "./components/Layout.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Record from "./pages/Record.jsx";
import Skills from "./pages/Skills.jsx";
import SkillDetail from "./pages/SkillDetail.jsx";
import Settings from "./pages/Settings.jsx";
import Login from "./pages/Login.jsx";

export default function App() {
  const { user, loading } = useAuth();

  if (isFirebaseEnabled) {
    if (loading) {
      return (
        <div className="grid min-h-screen place-items-center bg-sky-day font-game text-xl text-ground dark:bg-night dark:text-night-text">
          불러오는 중...
        </div>
      );
    }
    if (!user) return <Login />;
  }

  return (
    <StatsProvider user={user}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/record" element={<Record />} />
          <Route path="/skills" element={<Skills />} />
          <Route path="/skills/:skillId" element={<SkillDetail />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </StatsProvider>
  );
}
