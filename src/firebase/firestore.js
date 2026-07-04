import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  writeBatch,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  increment,
  query,
  orderBy,
} from "firebase/firestore";
import { app } from "./config.js";
import { seedCategories, seedSkills } from "../data/seed.js";

const db = app ? getFirestore(app) : null;
const col = (uid, name) => collection(db, "users", uid, name);

export async function ensureSeed(uid) {
  const snap = await getDocs(col(uid, "categories"));
  if (!snap.empty) return;
  const batch = writeBatch(db);
  seedCategories.forEach((c) => batch.set(doc(col(uid, "categories"), c.id), c));
  seedSkills.forEach((s) => batch.set(doc(col(uid, "skills"), s.id), s));
  await batch.commit();
}

export function subscribeAll(uid, onChange) {
  const state = { categories: [], skills: [], activities: [] };
  const emit = () => onChange({ ...state });
  const subs = [
    onSnapshot(col(uid, "categories"), (s) => {
      state.categories = s.docs.map((d) => d.data());
      emit();
    }),
    onSnapshot(col(uid, "skills"), (s) => {
      state.skills = s.docs.map((d) => d.data());
      emit();
    }),
    onSnapshot(query(col(uid, "activities"), orderBy("date", "desc")), (s) => {
      state.activities = s.docs.map((d) => d.data());
      emit();
    }),
  ];
  return () => subs.forEach((unsub) => unsub());
}

export const addSkillDoc = (uid, skill) => setDoc(doc(col(uid, "skills"), skill.id), skill);
export const updateSkillDoc = (uid, id, patch) => updateDoc(doc(col(uid, "skills"), id), patch);
export const deleteSkillDoc = (uid, id) => deleteDoc(doc(col(uid, "skills"), id));
export const updateCategoryDoc = (uid, id, patch) => updateDoc(doc(col(uid, "categories"), id), patch);

export async function addActivityDoc(uid, activity) {
  const batch = writeBatch(db);
  batch.set(doc(col(uid, "activities"), activity.id), activity);
  activity.awards.forEach((a) => {
    batch.update(doc(col(uid, "skills"), a.skillId), { totalXp: increment(a.xp) });
  });
  await batch.commit();
}

export async function deleteActivityDoc(uid, activity) {
  const batch = writeBatch(db);
  batch.delete(doc(col(uid, "activities"), activity.id));
  activity.awards.forEach((a) => {
    batch.update(doc(col(uid, "skills"), a.skillId), { totalXp: increment(-a.xp) });
  });
  await batch.commit();
}
