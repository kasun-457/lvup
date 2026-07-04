import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isFirebaseEnabled } from "../firebase/config.js";
import * as fs from "../firebase/firestore.js";
import { loadLocal, saveLocal, resetLocal } from "../data/localStore.js";

const StatsContext = createContext(null);

const newId = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function StatsProvider({ user, children }) {
  const [data, setData] = useState({ categories: [], skills: [], activities: [] });
  const [ready, setReady] = useState(false);
  const uid = user?.uid;
  const cloud = isFirebaseEnabled && Boolean(uid) && uid !== "local";

  useEffect(() => {
    if (!uid) return;
    if (cloud) {
      let unsub = () => {};
      fs.ensureSeed(uid).then(() => {
        unsub = fs.subscribeAll(uid, (next) => {
          setData(next);
          setReady(true);
        });
      });
      return () => unsub();
    }
    setData(loadLocal());
    setReady(true);
  }, [uid, cloud]);

  const mutateLocal = useCallback((fn) => {
    setData((prev) => {
      const next = fn(structuredClone(prev));
      saveLocal(next);
      return next;
    });
  }, []);

  const actions = useMemo(
    () => ({
      addSkill(categoryId, name, description = "") {
        const skill = { id: newId("skill"), categoryId, name, description, totalXp: 0, order: Date.now() };
        if (cloud) return fs.addSkillDoc(uid, skill);
        mutateLocal((d) => {
          d.skills.push(skill);
          return d;
        });
      },
      updateSkill(id, patch) {
        if (cloud) return fs.updateSkillDoc(uid, id, patch);
        mutateLocal((d) => {
          const target = d.skills.find((s) => s.id === id);
          if (target) Object.assign(target, patch);
          return d;
        });
      },
      deleteSkill(id) {
        if (cloud) return fs.deleteSkillDoc(uid, id);
        mutateLocal((d) => {
          d.skills = d.skills.filter((s) => s.id !== id);
          return d;
        });
      },
      updateCategory(id, patch) {
        if (cloud) return fs.updateCategoryDoc(uid, id, patch);
        mutateLocal((d) => {
          const target = d.categories.find((c) => c.id === id);
          if (target) Object.assign(target, patch);
          return d;
        });
      },
      addActivity({ date, text, summary, awards, type }) {
        const activity = { id: newId("act"), date, text, summary, awards, type, createdAt: Date.now() };
        if (cloud) return fs.addActivityDoc(uid, activity);
        mutateLocal((d) => {
          d.activities.unshift(activity);
          awards.forEach((a) => {
            const target = d.skills.find((s) => s.id === a.skillId);
            if (target) target.totalXp = Math.max(0, target.totalXp + a.xp);
          });
          return d;
        });
      },
      deleteActivity(activity) {
        if (cloud) return fs.deleteActivityDoc(uid, activity);
        mutateLocal((d) => {
          d.activities = d.activities.filter((a) => a.id !== activity.id);
          activity.awards.forEach((a) => {
            const target = d.skills.find((s) => s.id === a.skillId);
            if (target) target.totalXp = Math.max(0, target.totalXp - a.xp);
          });
          return d;
        });
      },
      resetData() {
        if (cloud) return;
        setData(resetLocal());
      },
    }),
    [cloud, uid, mutateLocal]
  );

  const value = useMemo(() => ({ ...data, ready, cloud, ...actions }), [data, ready, cloud, actions]);

  return <StatsContext.Provider value={value}>{children}</StatsContext.Provider>;
}

export function useStats() {
  return useContext(StatsContext);
}
