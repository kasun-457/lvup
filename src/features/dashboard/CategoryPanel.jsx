import { Link } from "react-router-dom";
import Card from "../../components/Card.jsx";
import LevelBadge from "../../components/LevelBadge.jsx";
import XpBar from "../../components/XpBar.jsx";
import { levelFromXp, avgLevel } from "../../utils/level.js";

export default function CategoryPanel({ category, skills }) {
  return (
    <Card title={`${category.emoji} ${category.name}`}>
      <div className="band mb-2">평균 Lv.{avgLevel(skills)}</div>
      <ul className="space-y-1.5">
        {skills.map((skill) => (
          <li key={skill.id}>
            <Link to={`/skills/${skill.id}`} className="group flex items-center gap-2">
              <span className="pill w-24 shrink-0 truncate transition group-hover:brightness-110">
                {skill.name}
              </span>
              <div className="min-w-0 flex-1">
                <XpBar xp={skill.totalXp} color={category.color} />
              </div>
              <LevelBadge level={levelFromXp(skill.totalXp)} />
            </Link>
          </li>
        ))}
        {skills.length === 0 && (
          <li className="py-1 text-sm text-ink-dim">아직 스탯이 없어요. 스탯 관리에서 추가해보세요!</li>
        )}
      </ul>
    </Card>
  );
}
