/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Session, WeeklyReview } from '../types';
import { getTodayISO, addDays, getVFP } from '../utils/srs';
import { Calendar, ChevronDown, CheckCircle2, LayoutPanelLeft } from 'lucide-react';

interface WeeklyReviewModuleProps {
  sessions: Session[];
  reviews: WeeklyReview[];
  onAddReview: (r: WeeklyReview) => void;
}

export default function WeeklyReviewModule({ sessions, reviews, onAddReview }: WeeklyReviewModuleProps) {
  const [form, setForm] = useState<Partial<WeeklyReview>>({
    weekOf: '',
    recurringErrors: '',
    hesitationPatterns: '',
    comprehensionBottlenecks: '',
    emotionalResistance: '',
    weakConstructions: '',
    priorities: '',
    deepSessionCompleted: false,
    deepSessionMinutes: 0
  });

  const [activeTab, setActiveTab] = useState<'form' | 'history'>('form');

  const currentStats = useMemo(() => {
    const last7 = sessions.slice(-7);
    return {
      inputMins: last7.reduce((a, b) => a + b.inputMinutes, 0),
      speakingMins: last7.reduce((a, b) => a + b.speakingMinutes, 0),
      cardsRev: last7.reduce((a, b) => a + b.cardsReviewed, 0),
      vfp: getVFP(sessions, 7),
      activeDays: last7.filter(s => s.pipelineStagesCompleted.length > 0).length
    };
  }, [sessions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const weekOf = getWeekOf();
    const newReview: WeeklyReview = {
      ...(form as WeeklyReview),
      weekOf
    };
    onAddReview(newReview);
    alert('Weekly Review Saved.');
  };

  const getWeekOf = () => {
    const now = new Date();
    const day = now.getDay() || 7;
    if (day !== 1) now.setHours(-24 * (day - 1));
    return now.toISOString().split('T')[0];
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="surface p-6 border-l-4 border-l-accent flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-mono font-bold text-accent">WEEKLY REVIEW</h1>
           <p className="text-white/50 text-sm">Targeted reflection on bottlenecks and cognitive priorities.</p>
        </div>
        <div className="flex gap-2">
           <button onClick={() => setActiveTab('form')} className={`px-4 py-2 rounded text-xs font-bold uppercase transition-all ${activeTab === 'form' ? 'bg-accent text-background' : 'text-white/30'}`}>Now</button>
           <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded text-xs font-bold uppercase transition-all ${activeTab === 'history' ? 'bg-accent text-background' : 'text-white/30'}`}>History</button>
        </div>
      </div>

      {activeTab === 'form' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleSubmit} className="lg:col-span-2 surface p-8 space-y-8">
            <h2 className="text-lg font-mono font-bold text-accent border-b border-border pb-4">Weekly Reflection</h2>
            
            <div className="space-y-6">
              <ReflectionField 
                label="Recurring Errors" 
                desc="What grammar errors kept appearing this week?"
                value={form.recurringErrors}
                onChange={v => setForm({...form, recurringErrors: v})}
              />
              <ReflectionField 
                label="Hesitation Patterns" 
                desc="Where did you hesitate most in speech?"
                value={form.hesitationPatterns}
                onChange={v => setForm({...form, hesitationPatterns: v})}
              />
              <ReflectionField 
                label="Comprehension Bottlenecks" 
                desc="What was hardest to understand?"
                value={form.comprehensionBottlenecks}
                onChange={v => setForm({...form, comprehensionBottlenecks: v})}
              />
              <ReflectionField 
                label="Emotional Resistance" 
                desc="What parts of practice felt like avoidance?"
                value={form.emotionalResistance}
                onChange={v => setForm({...form, emotionalResistance: v})}
              />
              <ReflectionField 
                label="Next Week Priorities" 
                desc="What will you focus on next week?"
                value={form.priorities}
                onChange={v => setForm({...form, priorities: v})}
              />
            </div>

            <div className="pt-8 border-t border-border flex items-center justify-between">
               <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    checked={form.deepSessionCompleted}
                    onChange={e => setForm({...form, deepSessionCompleted: e.target.checked})}
                    className="w-5 h-5 accent-accent"
                  />
                  <span className="text-sm font-bold text-white/80">Completed weekly deep session (2-4 hours)?</span>
               </div>
               <button type="submit" className="btn-primary px-12 py-3">Save Review</button>
            </div>
          </form>

          <aside className="space-y-6">
            <div className="surface p-6">
               <h3 className="text-xs font-mono font-bold text-white/30 uppercase tracking-widest mb-6">Last 7 Days Meta-Data</h3>
               <div className="space-y-6">
                  <StatRow label="Input Mins" value={currentStats.inputMins} />
                  <StatRow label="Speaking Mins" value={currentStats.speakingMins} />
                  <StatRow label="Cards Reviewed" value={currentStats.cardsRev} />
                  <StatRow label="VFP Rate" value={`${currentStats.vfp}%`} />
                  <StatRow label="Active Days" value={currentStats.activeDays} />
               </div>
            </div>

            <div className="surface p-6 bg-accent/5 border-accent/20">
               <h3 className="text-xs font-mono font-bold text-accent uppercase tracking-widest mb-4">Deep Session Checklist</h3>
               <ul className="space-y-3">
                  {['Long conversation', 'Extended writing', 'Pronunciation analysis', 'Intensive listening'].map(item => (
                    <li key={item} className="flex items-center gap-2 text-xs text-white/70">
                       <CheckCircle2 size={14} className="text-accent/30" /> {item}
                    </li>
                  ))}
               </ul>
            </div>
          </aside>
        </div>
      ) : (
        <div className="space-y-4">
           {reviews.map((r, i) => (
             <details key={i} className="surface p-4 group cursor-pointer">
                <summary className="flex items-center justify-between text-sm font-mono">
                   <div className="flex items-center gap-3">
                      <Calendar size={16} className="text-accent" />
                      <span className="font-bold">Week of {r.weekOf}</span>
                   </div>
                   <ChevronDown size={16} className="group-open:rotate-180 transition-transform" />
                </summary>
                <div className="mt-4 pt-4 border-t border-border space-y-4 text-xs text-white/70">
                   <div><span className="font-bold text-accent block uppercase mb-1">Priorities:</span> {r.priorities}</div>
                   <div><span className="font-bold text-accent block uppercase mb-1">Errors:</span> {r.recurringErrors}</div>
                   <div><span className="font-bold text-accent block uppercase mb-1">Resistance:</span> {r.emotionalResistance}</div>
                   <div className="flex items-center gap-2 mt-4 text-white/40">
                      {r.deepSessionCompleted ? <CheckCircle2 size={12} className="text-green-500" /> : <div className="w-3 h-3 rounded-full border border-white/20" />}
                      <span>Deep Session {r.deepSessionCompleted ? 'Completed' : 'Skipped'}</span>
                   </div>
                </div>
             </details>
           ))}
           {reviews.length === 0 && <div className="surface p-12 text-center text-white/20 italic">No historical reviews stored.</div>}
        </div>
      )}
    </div>
  );
}

function ReflectionField({ label, desc, value, onChange }: { label: string, desc: string, value: string | undefined, onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-bold text-white/80">{label}</label>
      <p className="text-[10px] text-white/40 italic">{desc}</p>
      <textarea 
        className="input w-full h-24 text-sm" 
        value={value} 
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
}

function StatRow({ label, value }: { label: string, value: any }) {
  return (
    <div className="flex justify-between items-center border-b border-white/5 pb-2">
      <span className="text-xs text-white/50">{label}</span>
      <span className="font-mono font-bold text-sm text-white">{value}</span>
    </div>
  );
}
