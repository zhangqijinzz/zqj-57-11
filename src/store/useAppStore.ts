import { create } from 'zustand';
import type { NightShiftStage, Achievement } from '@/types';
import { achievements as initialAchievements } from '@/data/achievements';
import Taro from '@tarojs/taro';

interface UnlockedNotification {
  achievement: Achievement;
  timestamp: number;
}

interface AppState {
  currentStage: NightShiftStage;
  stageLabels: Record<NightShiftStage, string>;
  workStartTime: string;
  workEndTime: string;
  achievements: Achievement[];
  unlockedNotifications: UnlockedNotification[];
  setCurrentStage: (stage: NightShiftStage) => void;
  setWorkTime: (start: string, end: string) => void;
  updateAchievementProgress: (category: Achievement['category'], delta: number) => void;
  updateAchievementProgressById: (id: string, delta: number) => void;
  setAchievementProgressById: (id: string, value: number) => void;
  dismissUnlockNotification: (timestamp: number) => void;
  clearUnlockNotifications: () => void;
}

const showUnlockToast = (achievement: Achievement) => {
  Taro.showToast({
    title: `🏆 解锁成就: ${achievement.name}`,
    icon: 'none',
    duration: 3000,
  });
};

export const useAppStore = create<AppState>((set, get) => ({
  currentStage: 'mid',
  stageLabels: {
    early: '夜班初期',
    mid: '夜班中期',
    late: '夜班后期',
    pre_sleep: '睡前',
  },
  workStartTime: '22:00',
  workEndTime: '08:00',
  achievements: initialAchievements.map((a) => ({ ...a })),
  unlockedNotifications: [],

  setCurrentStage: (stage) => set({ currentStage: stage }),
  setWorkTime: (start, end) => set({ workStartTime: start, workEndTime: end }),

  updateAchievementProgress: (category, delta) => {
    const { achievements: current } = get();
    const now = new Date().toISOString().split('T')[0];
    const newlyUnlocked: Achievement[] = [];

    const updated = current.map((a) => {
      if (a.category !== category || a.isUnlocked) return a;
      const newProgress = Math.min(a.progress + delta, a.target);
      if (newProgress >= a.target && !a.isUnlocked) {
        const unlocked = {
          ...a,
          progress: newProgress,
          isUnlocked: true,
          unlockedDate: now,
        };
        newlyUnlocked.push(unlocked);
        return unlocked;
      }
      return { ...a, progress: newProgress };
    });

    const notifications = newlyUnlocked.map((a) => ({
      achievement: a,
      timestamp: Date.now() + Math.random(),
    }));

    newlyUnlocked.forEach((a) => showUnlockToast(a));

    set({
      achievements: updated,
      unlockedNotifications: [...get().unlockedNotifications, ...notifications],
    });
  },

  updateAchievementProgressById: (id, delta) => {
    const { achievements: current } = get();
    const now = new Date().toISOString().split('T')[0];
    const newlyUnlocked: Achievement[] = [];

    const updated = current.map((a) => {
      if (a.id !== id || a.isUnlocked) return a;
      const newProgress = Math.min(a.progress + delta, a.target);
      if (newProgress >= a.target && !a.isUnlocked) {
        const unlocked = {
          ...a,
          progress: newProgress,
          isUnlocked: true,
          unlockedDate: now,
        };
        newlyUnlocked.push(unlocked);
        return unlocked;
      }
      return { ...a, progress: newProgress };
    });

    const notifications = newlyUnlocked.map((a) => ({
      achievement: a,
      timestamp: Date.now() + Math.random(),
    }));

    newlyUnlocked.forEach((a) => showUnlockToast(a));

    set({
      achievements: updated,
      unlockedNotifications: [...get().unlockedNotifications, ...notifications],
    });
  },

  setAchievementProgressById: (id, value) => {
    const { achievements: current } = get();
    const now = new Date().toISOString().split('T')[0];
    const newlyUnlocked: Achievement[] = [];

    const updated = current.map((a) => {
      if (a.id !== id || a.isUnlocked) return a;
      const newProgress = Math.min(Math.max(a.progress, value), a.target);
      if (newProgress >= a.target && !a.isUnlocked) {
        const unlocked = {
          ...a,
          progress: newProgress,
          isUnlocked: true,
          unlockedDate: now,
        };
        newlyUnlocked.push(unlocked);
        return unlocked;
      }
      return { ...a, progress: newProgress };
    });

    const notifications = newlyUnlocked.map((a) => ({
      achievement: a,
      timestamp: Date.now() + Math.random(),
    }));

    newlyUnlocked.forEach((a) => showUnlockToast(a));

    set({
      achievements: updated,
      unlockedNotifications: [...get().unlockedNotifications, ...notifications],
    });
  },

  dismissUnlockNotification: (timestamp) =>
    set({
      unlockedNotifications: get().unlockedNotifications.filter(
        (n) => n.timestamp !== timestamp
      ),
    }),

  clearUnlockNotifications: () => set({ unlockedNotifications: [] }),
}));
