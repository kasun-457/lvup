export const XP_PER_LEVEL = 100;
export const MAX_LEVEL = 1000;

export function levelFromXp(xp) {
  return Math.min(MAX_LEVEL, Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1);
}

export function progressInLevel(xp) {
  if (levelFromXp(xp) >= MAX_LEVEL) return 1;
  return (Math.max(0, xp) % XP_PER_LEVEL) / XP_PER_LEVEL;
}

export function avgLevel(skills) {
  if (!skills.length) return 1;
  const sum = skills.reduce((acc, s) => acc + levelFromXp(s.totalXp), 0);
  return Math.floor(sum / skills.length);
}
