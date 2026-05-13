/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Profile, Session, Construction, Card, Streak } from '../types';
import { getTodayISO, getDueCards, getVFP } from '../utils/srs';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { ArrowRight, AlertTriangle, TrendingUp, Zap, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';

interface DashboardProps {
  profile: Profile;
  sessions: Session[];
  constructions: Construction[];
  cards: Card[];
  streak: Streak;
  onNavigate: (moduleId: any) => void;
}

export default function Dashboard({ profile, sessions, constructions, cards, streak, onNavigate }: DashboardProps) {
  const today = getTodayISO();
  const todaySession = sessions.find(s => s.date === today);
  const dueCount = getDueCards(cards).length;
  const vfp = getVFP(sessions);

  const vfpColor = vfp < 20 ? '#10b981' : vfp < 40 ? '#f59e0b' : '#ef4444';

  const pipelineStages = [1, 2, 3, 4, 5, 6, 7];
  const completedStages = todaySession?.pipelineStagesCompleted || [];

  const stageInfo = useMemo(() => {
    const total = cards.length;
    const avgInterval = cards.length > 0 ? cards.reduce((a, b) => a + b.interval, 0) / cards.length : 0;
    
    if (total >= 400 && avgInterval >= 45 && vfp <= 10) return { n: 5, name: 'Adaptive Mastery' };
    if (total >= 200 && avgInterval >= 21 && vfp <= 20) return { n: 4, name: 'Autonomous Fluency' };
    if (total >= 100 && avgInterval >= 10 && vfp <= 35) return { n: 3, name: 'Procedural Emergence' };
    if (total >= 50 && avgInterval >= 5) return { n: 2, name: 'Controlled Production' };
    return { n: 1, name: 'Declarative Familiarity' };
  }, [cards, vfp]);

  const recentStats = useMemo(() => {
    return sessions.slice(-7).map(s => ({
      date: s.date.slice(5),
      mins: s.inputMinutes
    }));
  }, [sessions]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-4 tracking-wide">System Analysis Active</div>
          <h2 className="text-4xl font-light text-accent leading-tight">Mastery Architecture</h2>
          <p className="text-muted leading-relaxed text-sm mt-2">Personalized lexical acquisition and structural repair metrics.</p>
        </div>
        <div className="flex flex-col items-end">
           <div className="text-5xl font-light text-accent">{streak.currentStreak}</div>
           <div className="text-[10px] font-bold uppercase tracking-widest text-muted">Daily Persistence Index</div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        
        {/* Pipeline Bar */}
        <div className="surface p-8 col-span-12 md:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted">Current Session Pipeline</h4>
              <span className="text-[10px] font-mono bg-gray-100 px-2 py-1 rounded text-accent">{completedStages.length}/7 MODULES COMPLETE</span>
            </div>
            <div className="flex gap-2 h-3">
              {pipelineStages.map(s => (
                <div 
                  key={s} 
                  className={`flex-1 rounded-sm transition-all duration-300 ${
                    completedStages.includes(s) ? 'bg-accent' : 'bg-gray-100'
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-gray-50">
             <p className="text-xs text-muted">Incremental progress tracked across lexical axes.</p>
             <button 
               onClick={() => onNavigate('pipeline')}
               className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent hover:underline"
             >
               Access Pipeline <ArrowRight size={14} />
             </button>
          </div>
        </div>

        {/* VFP Widget */}
        <div className="surface p-8 col-span-12 md:col-span-4 flex flex-col items-center justify-center text-center">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted mb-6">Forgetting Rate (7d)</h4>
            <div className="text-6xl font-light mb-4" style={{ color: vfpColor }}>{vfp}%</div>
            <div className="text-[11px] font-medium text-muted uppercase tracking-wider">
              {vfp < 20 ? 'Structural Integrity High' : vfp < 40 ? 'Review Intensity Required' : 'Critical Retention Gap'}
            </div>
        </div>

        {/* Stats Panel */}
        <div className="surface flex flex-col col-span-12 md:col-span-4 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50">
             <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted">Today's Data Points</h4>
          </div>
          <div className="p-8 grid grid-cols-2 gap-y-8 gap-x-4 flex-1">
            <StatSmall label="Input (Mins)" value={todaySession?.inputMinutes || 0} />
            <StatSmall label="Cards Rev" value={todaySession?.cardsReviewed || 0} />
            <StatSmall label="Lexicon Exp" value={todaySession?.constructionsCaptured || 0} />
            <StatSmall label="AI Dialogue" value={todaySession?.aiConversationMinutes || 0} />
          </div>
        </div>

        {/* Due Cards */}
        <div className="surface p-8 col-span-12 md:col-span-4 flex flex-col justify-between">
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted mb-6">Retrieval Requirement</h4>
            <div className="text-5xl font-light">{dueCount}</div>
            <p className="text-xs text-muted mt-2">Active cards requiring immediate reinforcement.</p>
          </div>
          <button 
            onClick={() => onNavigate('review')}
            className="btn-primary w-full mt-8 py-3 flex items-center justify-center gap-2 group"
            disabled={dueCount === 0}
          >
            <RotateCcw size={16} className="group-hover:-rotate-90 transition-transform" /> Start Review
          </button>
        </div>

        {/* Stage Indicator */}
        <div className="surface p-8 col-span-12 md:col-span-4 border-l-4 border-l-accent flex items-center gap-6">
          <div className="w-16 h-16 rounded-full border border-border flex items-center justify-center text-2xl font-light text-accent shrink-0">
            {stageInfo.n}
          </div>
          <div>
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">Lexical Proficiency</h4>
            <div className="text-xl font-medium text-accent leading-tight">{stageInfo.name}</div>
          </div>
        </div>

        {/* Alerts & Quick Actions */}
        <div className="col-span-12 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-8 space-y-4">
             {todaySession && todaySession.inputMinutes < (profile.wmLoad === 'reduced' ? 40 : 60) && (
               <div className="p-6 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center shrink-0">
                    <AlertTriangle className="text-amber-600" size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-amber-900 uppercase tracking-wide">Input Deficit Detected</div>
                    <div className="text-sm text-amber-800/70 mt-1">Acquisition requires high-volume target language data interaction. Targets: 60 min.</div>
                  </div>
               </div>
             )}
             {todaySession && todaySession.speakingMinutes < 20 && (
               <div className="p-6 bg-red-50 border border-red-100 rounded-xl flex items-start gap-4">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                    <Zap className="text-red-600" size={20} />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-red-900 uppercase tracking-wide">Output Criticality</div>
                    <div className="text-sm text-red-800/70 mt-1">Forced production is necessary to solidify grammatical structures.</div>
                  </div>
               </div>
             )}
          </div>
          
          <div className="md:col-span-4 grid grid-cols-2 gap-4">
            <QuickAction onClick={() => onNavigate('input')} icon={<TrendingUp size={20}/>} label="Log Input"/>
            <QuickAction onClick={() => onNavigate('ai')} icon={<Zap size={20}/>} label="AI Session"/>
          </div>
        </div>

      </div>
    </div>
  );
}

function StatSmall({ label, value }: { label: string, value: number }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-muted mb-1">{label}</div>
      <div className="text-2xl font-light text-accent">{value}</div>
    </div>
  );
}

function QuickAction({ onClick, icon, label }: { onClick: () => void, icon: any, label: string }) {
  return (
    <button 
      onClick={onClick}
      className="surface p-6 flex flex-col items-center justify-center gap-4 hover:border-accent hover:shadow-md transition-all group"
    >
      <div className="text-accent group-hover:scale-110 transition-transform bg-gray-50 p-2 rounded-lg">{icon}</div>
      <div className="text-[10px] font-bold uppercase tracking-widest text-muted group-hover:text-accent">{label}</div>
    </button>
  );
}

