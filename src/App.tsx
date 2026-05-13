/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import localforage from 'localforage';
import { 
  LayoutDashboard, 
  ClipboardList, 
  Mic2, 
  BookOpen, 
  RotateCcw, 
  MessageSquare, 
  AlertCircle, 
  Settings as SettingsIcon, 
  LineChart, 
  Search,
  Calendar,
  Volume2,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { useAppData } from './hooks/useIndexedDB';
import { 
  Profile, 
  Construction, 
  Card, 
  Session, 
  AppError, 
  WeeklyReview, 
  Streak, 
  AIConversationLog 
} from './types';
import { getTodayISO, addDays } from './utils/srs';

// Modules (Lazy loaded)
import Onboarding from './components/Onboarding';
const Dashboard = lazy(() => import('./components/Dashboard'));
const DailyPipeline = lazy(() => import('./components/DailyPipeline'));
const InputSession = lazy(() => import('./components/InputSession'));
const ConstructionJournal = lazy(() => import('./components/ConstructionJournal'));
const RetrievalReview = lazy(() => import('./components/RetrievalReview'));
const OutputTrainer = lazy(() => import('./components/OutputTrainer'));
const AIConversation = lazy(() => import('./components/AIConversation'));
const ErrorTracker = lazy(() => import('./components/ErrorTracker'));
const Pronunciation = lazy(() => import('./components/Pronunciation'));
const WeeklyReviewModule = lazy(() => import('./components/WeeklyReview'));
const ProgressStage = lazy(() => import('./components/ProgressStage'));
const Settings = lazy(() => import('./components/Settings'));

type ModuleId = 
  | 'dashboard' | 'pipeline' | 'input' | 'journal' | 'review' 
  | 'output' | 'ai' | 'errors' | 'pronunciation' | 'weekly' 
  | 'progress' | 'settings';

export default function App() {
  const { data, updateData, isReady } = useAppData();

  // Extract from data
  const { profile, constructions, cards, sessions, errors, weeklyReviews, streak, aiConversations, activeModule } = data;

  // Today's session state
  const today = getTodayISO();
  const currentSession = useMemo(() => {
    return sessions.find(s => s.date === today) || null;
  }, [sessions, today]);

  // Initial session setup
  useEffect(() => {
    if (isReady && !currentSession && profile?.onboardingComplete) {
      const newSession: Session = {
        id: crypto.randomUUID(),
        date: today,
        inputMinutes: 0,
        inputComprehension: 0,
        speakingMinutes: 0,
        writingMinutes: 0,
        shadowingMinutes: 0,
        passiveMinutes: 0,
        constructionsCaptured: 0,
        cardsReviewed: 0,
        cardsForgotten: 0,
        aiConversationMinutes: 0,
        pipelineStagesCompleted: [],
        sessionNotes: '',
        sleepHours: 0
      };
      updateData({ sessions: [...sessions, newSession] });
    }
  }, [isReady, currentSession, today, profile, sessions, updateData]);

  // Streak logic
  useEffect(() => {
    if (isReady && profile?.onboardingComplete && currentSession && currentSession.pipelineStagesCompleted.length > 0) {
      const yesterday = addDays(today, -1);
      if (streak.lastActiveDate !== today) {
        let newStreak = streak.currentStreak;
        if (streak.lastActiveDate === yesterday) {
          newStreak += 1;
        } else if (streak.lastActiveDate !== today) {
          newStreak = 1;
        }
        updateData({
          streak: {
            ...streak,
            currentStreak: newStreak,
            lastActiveDate: today,
            totalDaysActive: streak.totalDaysActive + 1,
            longestStreak: Math.max(streak.longestStreak, newStreak)
          }
        });
      }
    }
  }, [isReady, currentSession, profile, today, streak.lastActiveDate]); // Omitted updateData and streak to avoid loop

  if (!isReady) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-accent" size={32} />
      </div>
    );
  }

  if (profile === null || !profile.onboardingComplete) {
    return <Onboarding onComplete={(p) => updateData({ profile: p })} />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pipeline', label: 'Daily Pipeline', icon: ClipboardList },
    { id: 'input', label: 'Input Session', icon: Search },
    { id: 'journal', label: 'Construction Journal', icon: BookOpen },
    { id: 'review', label: 'Retrieval Review', icon: RotateCcw },
    { id: 'output', label: 'Output Trainer', icon: Mic2 },
    { id: 'ai', label: 'AI Conversation', icon: MessageSquare },
    { id: 'errors', label: 'Error Tracker', icon: AlertCircle },
    { id: 'pronunciation', label: 'Pronunciation', icon: Volume2 },
    { id: 'weekly', label: 'Weekly Review', icon: Calendar },
    { id: 'progress', label: 'Progress & Stage', icon: LineChart },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden text-accent">
      {/* Sidebar */}
      <nav className="w-16 md:w-64 bg-white border-r border-border flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 gap-3 border-b border-border">
          <div className="w-6 h-6 bg-accent rounded-sm shrink-0"></div>
          <span className="font-bold tracking-tight uppercase text-sm hidden md:block">ACLEAS HUB</span>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 space-y-8 custom-scrollbar">
          <div className="px-4">
             <h3 className="text-[10px] font-bold text-muted uppercase tracking-widest mb-4 px-2 hidden md:block">Navigation</h3>
             <div className="space-y-1">
                {navItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => updateData({ activeModule: item.id as ModuleId })}
                    className={`w-full flex items-center p-2 gap-3 transition-all rounded-md text-sm ${
                      activeModule === item.id 
                        ? 'bg-gray-50 font-semibold text-accent border-l-2 border-accent' 
                        : 'text-muted hover:bg-gray-50'
                    }`}
                  >
                    <item.icon size={18} strokeWidth={activeModule === item.id ? 2.5 : 2} className="shrink-0" />
                    <span className="hidden md:block truncate">{item.label}</span>
                  </button>
                ))}
             </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 mt-auto">
           <div className="bg-background p-4 rounded-lg hidden md:block">
              <p className="text-[10px] text-muted uppercase font-bold mb-1">Session Progress</p>
              <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-accent transition-all duration-500" 
                   style={{ width: `${(currentSession?.pipelineStagesCompleted.length || 0) / 7 * 100}%` }}
                 ></div>
              </div>
              <p className="text-[10px] text-muted mt-2">{currentSession?.pipelineStagesCompleted.length || 0}/7 Stages Complete</p>
           </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-border flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
               <Calendar size={16} className="text-muted" />
               <span className="font-medium text-muted text-sm">{today}</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-gray-50 rounded text-xs font-mono text-muted uppercase">
              <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
              <span>System Stable</span>
            </div>
            <div className="flex items-center gap-2 text-accent font-semibold text-sm">
              <span className="text-lg">🔥</span>
              <span>{streak.currentStreak} Day Streak</span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin text-accent" size={32}/></div>}>
            {activeModule === 'dashboard' && (
            <Dashboard 
              profile={profile}
              sessions={sessions}
              constructions={constructions}
              cards={cards}
              streak={streak}
              onNavigate={(mdl) => updateData({ activeModule: mdl })}
            />
          )}
          {activeModule === 'pipeline' && (
            <DailyPipeline 
              session={currentSession}
              onUpdateSession={(updated) => updateData({ sessions: sessions.map(s => s.date === today ? updated : s) })}
            />
          )}
          {activeModule === 'input' && (
            <InputSession 
              onLogInput={(mins, comp) => {
                if (currentSession) {
                  updateData({ sessions: sessions.map(s => s.date === today ? {
                    ...s,
                    inputMinutes: s.inputMinutes + mins,
                    inputComprehension: comp
                  } : s) });
                }
              }}
            />
          )}
          {activeModule === 'journal' && (
            <ConstructionJournal 
              constructions={constructions}
              onAdd={(c) => {
                const newCard: Card = {
                  id: crypto.randomUUID(),
                  constructionId: c.id,
                  due: today,
                  interval: 1,
                  easeFactor: 2.5,
                  reps: 0,
                  lapses: 0,
                  phase: 'learning',
                  lastReviewed: '',
                  lastGrade: 0,
                  stabilityScore: 1.0
                };
                
                const newSessions = currentSession ? sessions.map(s => s.date === today ? { ...s, constructionsCaptured: s.constructionsCaptured + 1 } : s) : sessions;
                
                updateData({
                  constructions: [...constructions, c],
                  cards: [...cards, newCard],
                  sessions: newSessions
                });
              }}
              onUpdate={(updated) => updateData({ constructions: constructions.map(c => c.id === updated.id ? updated : c) })}
              onDelete={(id) => {
                updateData({
                  constructions: constructions.filter(c => c.id !== id),
                  cards: cards.filter(c => c.constructionId !== id)
                });
              }}
            />
          )}
          {activeModule === 'review' && (
            <RetrievalReview 
              cards={cards}
              constructions={constructions}
              onReviewComplete={(reviewedCount, forgottenCount, updatedCards) => {
                const updatedIds = updatedCards.map(c => c.id);
                const newCards = [...cards.filter(c => !updatedIds.includes(c.id)), ...updatedCards];
                
                const newSessions = currentSession ? sessions.map(s => s.date === today ? {
                  ...s,
                  cardsReviewed: s.cardsReviewed + reviewedCount,
                  cardsForgotten: s.cardsForgotten + forgottenCount
                } : s) : sessions;

                updateData({
                  cards: newCards,
                  sessions: newSessions
                });
              }}
              onLogError={(err) => updateData({ errors: [...errors, err] })}
            />
          )}
          {activeModule === 'output' && (
            <OutputTrainer 
              constructions={constructions}
              errors={errors}
              onLogActivity={(mins, type) => {
                if (currentSession) {
                  updateData({ sessions: sessions.map(s => s.date === today ? {
                    ...s,
                    [type === 'speaking' ? 'speakingMinutes' : 'writingMinutes']: (s[type === 'speaking' ? 'speakingMinutes' : 'writingMinutes'] as number) + mins
                  } : s) });
                }
              }}
            />
          )}
          {activeModule === 'ai' && (
            <AIConversation 
              profile={profile}
              errors={errors}
              onLogConversation={(log) => {
                const newAiLog = [...aiConversations, log];
                const newSessions = currentSession ? sessions.map(s => s.date === today ? {
                  ...s,
                  aiConversationMinutes: s.aiConversationMinutes + log.durationMinutes
                } : s) : sessions;
                updateData({
                  aiConversations: newAiLog,
                  sessions: newSessions
                });
              }}
            />
          )}
          {activeModule === 'errors' && (
            <ErrorTracker 
              errors={errors}
              constructions={constructions}
              onAddError={(err) => updateData({ errors: [...errors, err] })}
              onUpdateError={(updated) => updateData({ errors: errors.map(e => e.id === updated.id ? updated : e) })}
            />
          )}
          {activeModule === 'pronunciation' && (
            <Pronunciation 
              onLogShadowing={(mins) => {
                if (currentSession) {
                  updateData({ sessions: sessions.map(s => s.date === today ? {
                    ...s,
                    shadowingMinutes: s.shadowingMinutes + mins
                  } : s) });
                }
              }}
            />
          )}
          {activeModule === 'weekly' && (
            <WeeklyReviewModule 
              sessions={sessions}
              reviews={weeklyReviews}
              onAddReview={(rev) => updateData({ weeklyReviews: [...weeklyReviews, rev] })}
            />
          )}
          {activeModule === 'progress' && (
            <ProgressStage 
              profile={profile}
              cards={cards}
              sessions={sessions}
              aiConversations={aiConversations}
              weeklyReviews={weeklyReviews}
            />
          )}
          {activeModule === 'settings' && (
            <Settings 
              profile={profile}
              onUpdateProfile={(p) => updateData({ profile: p })}
              onReset={() => {
                localforage.clear().then(() => {
                  window.localStorage.clear();
                  window.location.reload();
                });
              }}
            />
          )}
          </Suspense>
        </div>
      </div>
    </main>
  </div>
);
}

