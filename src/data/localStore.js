import { seedCategories, seedSkills } from "./seed.js";

const KEY = "statapp:v1";

function freshData() {
  return {
    categories: structuredClone(seedCategories),
    skills: structuredClone(seedSkills),
    activities: [],
  };
}

export function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // 손상된 데이터는 새로 시작
  }
  const data = freshData();
  localStorage.setItem(KEY, JSON.stringify(data));
  return data;
}

export function saveLocal(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function resetLocal() {
  localStorage.removeItem(KEY);
  return loadLocal();
}
