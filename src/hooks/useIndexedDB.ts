import { useState, useEffect } from 'react';
import localforage from 'localforage';
import { Profile, Construction, Card, Session, AppError, WeeklyReview, Streak, AIConversationLog } from '../types';

export interface AppData {
  profile: Profile | null;
  constructions: Construction[];
  cards: Card[];
  sessions: Session[];
  errors: AppError[];
  weeklyReviews: WeeklyReview[];
  streak: Streak;
  aiConversations: AIConversationLog[];
  activeModule: string;
}

const defaultData: AppData = {
  profile: null,
  constructions: [],
  cards: [],
  sessions: [],
  errors: [],
  weeklyReviews: [],
  streak: { currentStreak: 0, longestStreak: 0, lastActiveDate: null, totalDaysActive: 0 },
  aiConversations: [],
  activeModule: 'dashboard'
};

export function useAppData() {
  const [data, setData] = useState<AppData>(defaultData);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const stored = await localforage.getItem<AppData>('acleas_data');
        if (stored) {
          setData({ ...defaultData, ...stored });
        } else {
          // Migration from localStorage
          const profileStr = window.localStorage.getItem('acleas_profile');
          if (profileStr) {
            const migrated: AppData = {
              profile: JSON.parse(profileStr),
              constructions: JSON.parse(window.localStorage.getItem('acleas_constructions') || '[]'),
              cards: JSON.parse(window.localStorage.getItem('acleas_cards') || '[]'),
              sessions: JSON.parse(window.localStorage.getItem('acleas_sessions') || '[]'),
              errors: JSON.parse(window.localStorage.getItem('acleas_errors') || '[]'),
              weeklyReviews: JSON.parse(window.localStorage.getItem('acleas_weekly') || '[]'),
              streak: JSON.parse(window.localStorage.getItem('acleas_streak') || JSON.stringify(defaultData.streak)),
              aiConversations: JSON.parse(window.localStorage.getItem('acleas_ai_conversations') || '[]'),
              activeModule: JSON.parse(window.localStorage.getItem('acleas_activeModule') || '"dashboard"')
            };
            setData(migrated);
            await localforage.setItem('acleas_data', migrated);
          }
        }
      } catch (err) {
        console.error("Failed to load IndexedDB", err);
      }
      setIsReady(true);
    }
    load();
  }, []);

  const updateData = (partial: Partial<AppData> | ((prev: AppData) => AppData)) => {
    setData(prev => {
      let nextData = typeof partial === 'function' ? partial(prev) : { ...prev, ...partial };
      // Save async outside of setState
      localforage.setItem('acleas_data', nextData).catch(console.error);
      return nextData;
    });
  };

  return { data, updateData, isReady };
}
