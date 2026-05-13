/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from 'react';
import { Card, Session, AIConversationLog, WeeklyReview, Profile } from '../types';
import { getVFP } from '../utils/srs';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Award, Target, Rocket, ShieldCheck, Zap } from 'lucide-react';

interface ProgressStageProps {
  profile: Profile;
  cards: Card[];
  sessions: Session[];
  aiConversations: AIConversationLog[];
  weeklyReviews: WeeklyReview[];
}

const STAGES_DEF = [
  { id: 1, name: 'Declarative Familiarity', desc: 'Starting out, building the initial database of schemas.', icon: Target },
  { id: 2, name: 'Controlled Production', desc: 'Producing output with conscious monitoring and effort.', icon: Zap },
  { id: 3, name: 'Procedural Emergence', desc: 'Spontaneous retrieval begins to occur under low pressure.', icon: Rocket },
  { id: 4, name: 'Autonomous Fluency', desc: 'English becomes a tool for thought, not just an object of study.', icon: ShieldCheck },
  { id: 5, name: 'Adaptive Mastery', desc: 'System reflects native-like nuances, register shifts, and speed.', icon: Award },
];

export default function ProgressStage({ profile, cards, sessions, aiConversations, weeklyReviews }: ProgressStageProps) {
  const vfp = getVFP(sessions, 30);
  const totalCards = cards.length;
  const avgInterval = cards.length > 0 ? cards.reduce((a, b) => a + b.interval, 0) / cards.length : 0;
  const aiCount = aiConversations.length;
  const deepCount = weeklyReviews.filter(r => r.deepSessionCompleted).length;

  const currentStage = useMemo(() => {
    if (totalCards >= 400 && avgInterval >= 45 && vfp <= 10 && deepCount >= 12) return 5;
    if (totalCards >= 200 && avgInterval >= 21 && vfp <= 20 && aiCount >= 20 && deepCount >= 4) return 4;
    if (totalCards >= 100 && avgInterval >= 10 && vfp <= 35 && aiCount >= 5) return 3;
    if (totalCards >= 50 && avgInterval >= 5) return 2;
    return 1;
  }, [totalCards, avgInterval, vfp, aiCount, deepCount]);

  const chartData = useMemo(() => {
    return sessions.slice(-30).map(s => ({
      name: s.date.slice(8),
      input: s.inputMinutes,
      review: s.cardsReviewed
    }));
  }, [sessions]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="surface p-6 border-l-4 border-l-accent">
         <h1 className="text-2xl font-mono font-bold text-accent">PROGRESS & STAGE</h1>
         <p className="text-white/50 text-sm">Quantifying the shift from declarative knowledge to procedural automation.</p>
      </div>

      {/* Stage Flow */}
      <div className="space-y-4">
        {STAGES_DEF.map((stage) => (
          <div 
            key={stage.id} 
            className={`surface p-6 flex gap-6 items-center transition-all ${
              currentStage === stage.id ? 'border-accent ring-1 ring-accent/20 bg-accent/5' : 'opacity-40 grayscale-[0.5]'
            }`}
          >
            <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center shrink-0 ${
              currentStage === stage.id ? 'border-accent text-accent' : 'border-white/10 text-white/20'
            }`}>
              <stage.icon size={32} />
            </div>
            <div className="flex-1">
               <div className="flex justify-between items-center mb-1">
                  <h3 className={`text-lg font-bold font-mono ${currentStage === stage.id ? 'text-accent' : 'text-white/50'}`}>
                    STAGE {stage.id}: {stage.name}
                  </h3>
                  {currentStage === stage.id && (
                    <span className="px-3 py-1 bg-accent text-background text-[10px] font-bold uppercase rounded-full">ACTIVE STAGE</span>
                  )}
               </div>
               <p className="text-sm text-white/70 max-w-2xl">{stage.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Chart */}
        <div className="surface p-6">
          <h3 className="text-xs font-bold uppercase text-white/30 tracking-widest mb-6">Input Mins (Last 30 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#21262d" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff33" fontSize={10} />
                <YAxis stroke="#ffffff33" fontSize={10} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#161b22', border: '1px solid #21262d' }} 
                   itemStyle={{ color: '#e6a817' }} 
                />
                <Bar dataKey="input" fill="#e6a817" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Reviews Chart */}
        <div className="surface p-6">
          <h3 className="text-xs font-bold uppercase text-white/30 tracking-widest mb-6">Cards Reviewed (Last 30 Days)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#21262d" vertical={false} />
                <XAxis dataKey="name" stroke="#ffffff33" fontSize={10} />
                <YAxis stroke="#ffffff33" fontSize={10} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#161b22', border: '1px solid #21262d' }} 
                   itemStyle={{ color: '#e6a817' }} 
                />
                <Bar dataKey="review" fill="#3b82f6" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mastery Definition Checklists (Reference) */}
      <div className="surface p-8">
        <h2 className="text-xl font-mono font-bold text-accent mb-6 border-b border-border pb-4 uppercase tracking-widest">Mastery Definitions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           <Category title="Comprehension" points={['Automatic word recognition', 'Native speed processing', 'Zero translation lag']} />
           <Category title="Production" points={['Register flexibility', 'Precision of construction', 'Natural phrasal reduction']} />
           <Category title="Proceduralization" points={['Low monitor dependency', 'Real-time repair', 'Sub-conscious retrieval']} />
        </div>
      </div>

      {/* Forbidden Practices */}
      <div className="surface p-8 border border-danger/20 bg-danger/5">
        <h2 className="text-lg font-mono font-bold text-danger mb-4 uppercase tracking-widest">Self-Audit: Forbidden Practices</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-white/50">
           {['Passive binge watching without retrieval', 'Isolated vocabulary memorization', 'Grammar study without communication', 'Translation dependency during input', 'Comfort-zone repetition only', 'Excessive beginner content'].map(item => (
             <div key={item} className="flex gap-2 items-start">
                <span className="text-danger flex-shrink-0">✗</span>
                <span>{item}</span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}

function Category({ title, points }: { title: string, points: string[] }) {
  return (
    <div className="space-y-4">
      <h4 className="text-sm font-bold text-white uppercase tracking-wider border-l-2 border-accent pl-3">{title}</h4>
      <ul className="space-y-2">
         {points.map(p => (
           <li key={p} className="text-xs text-white/50 flex gap-2">
              <span className="text-accent/30">•</span> {p}
           </li>
         ))}
      </ul>
    </div>
  );
}
