/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Session } from '../types';
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react';

interface DailyPipelineProps {
  session: Session | null;
  onUpdateSession: (session: Session) => void;
}

const STAGES = [
  { id: 1, name: 'Input Immersion', min: '60 min', desc: 'Active listening to podcasts/videos.' },
  { id: 2, name: 'Construction Capture', min: '5 items', desc: 'Noticing and adding multi-word frames.' },
  { id: 3, name: 'Retrieval Review', min: 'All due', desc: 'SRS session for long-term retention.' },
  { id: 4, name: 'Pushed Output', min: '20 min', desc: 'Speaking or writing practice.' },
  { id: 5, name: 'Repair & Feedback', min: '1 session', desc: 'AI conversation or error analysis.' },
  { id: 6, name: 'Passive Saturation', min: 'Optional', desc: 'Background audio exposure.' },
  { id: 7, name: 'Sleep Consolidation', min: '7.5-9 hrs', desc: 'Logging sleep hours for memory.' },
];

export default function DailyPipeline({ session, onUpdateSession }: DailyPipelineProps) {
  if (!session) return <div className="text-white/50">Initializing today's session...</div>;

  const toggleStage = (id: number) => {
    const completed = session.pipelineStagesCompleted.includes(id)
      ? session.pipelineStagesCompleted.filter(s => s !== id)
      : [...session.pipelineStagesCompleted, id].sort((a, b) => a - b);
    
    // Check order (1 -> 7) constraint - SRS says "Stages must be completed in order (1 -> 7)"
    // but also "Stage 4 is soft-gated... allow override".
    // I'll implement soft warning for order.
    const maxComplete = session.pipelineStagesCompleted.length > 0 ? Math.max(...session.pipelineStagesCompleted) : 0;
    if (id > maxComplete + 1 && !session.pipelineStagesCompleted.includes(id)) {
      if (!confirm(`Stages should generally be completed in order. Continue marking Stage ${id}?`)) return;
    }

    onUpdateSession({ ...session, pipelineStagesCompleted: completed });
  };

  const isComplete = (id: number) => session.pipelineStagesCompleted.includes(id);

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="bg-white p-8 rounded-xl border border-border shadow-sm flex justify-between items-end">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">Daily Protocol</div>
          <h1 className="text-4xl font-light text-accent">Acquisition Pipeline</h1>
          <p className="text-muted text-sm mt-1">Sequential methodology for optimal lexical and structural proceduralization.</p>
        </div>
        <div className="text-[10px] text-muted font-bold uppercase tracking-[0.2em]">07 Stage Lifecycle</div>
      </div>

      <div className="space-y-4">
        {STAGES.map((stage) => (
          <div 
            key={stage.id} 
            className={`surface p-6 flex items-start gap-6 transition-all duration-300 ${
              isComplete(stage.id) ? 'bg-gray-50/50 border-accent/20' : 'bg-white border-border'
            }`}
          >
            <button 
              onClick={() => toggleStage(stage.id)}
              className={`mt-1 shrink-0 transition-colors ${isComplete(stage.id) ? 'text-accent' : 'text-gray-200 hover:text-gray-400'}`}
            >
              {isComplete(stage.id) ? <CheckCircle2 size={28} strokeWidth={1.5} /> : <Circle size={28} strokeWidth={1.5} />}
            </button>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-2">
                <h3 className={`text-xl font-light ${isComplete(stage.id) ? 'text-accent font-medium' : 'text-accent/60'}`}>
                  {stage.id < 10 ? `0${stage.id}` : stage.id}. {stage.name}
                </h3>
                <span className="text-[10px] uppercase font-bold text-muted tracking-widest bg-gray-100 px-3 py-1 rounded-full">{stage.min}</span>
              </div>
              <p className="text-sm text-muted leading-relaxed max-w-xl">{stage.desc}</p>
              
              {/* Soft Gates / Checks */}
              {stage.id === 4 && session.speakingMinutes < 20 && !isComplete(4) && (
                 <div className="flex items-center gap-2 text-[10px] text-amber-600 font-bold mt-4 uppercase tracking-wider">
                    <AlertCircle size={14} />
                    <span>Threshold Deviation: Only {session.speakingMinutes} mins recorded</span>
                 </div>
              )}

              {isComplete(stage.id) && (
                <div className="mt-4 flex items-center gap-2">
                  <div className="h-[1px] flex-1 bg-accent/10"></div>
                  <span className="text-[10px] text-accent font-bold uppercase tracking-[0.2em]">Validated</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {session.pipelineStagesCompleted.length === 7 && (
        <div className="surface p-12 text-center bg-accent/5 border-dashed flex flex-col items-center">
           <Zap className="text-accent mb-6" size={48} strokeWidth={1} />
           <h2 className="text-2xl font-light text-accent uppercase tracking-widest">Protocol Harmonized</h2>
           <p className="text-sm text-muted mt-4 max-w-sm mx-auto leading-relaxed">All daily acquisition parameters have been satisfied. Memory consolidation cycle prioritized for deep-sleep phase.</p>
        </div>
      )}

      <div className="space-y-6 pt-10 border-t border-gray-100">
        <div>
          <label className="label-form">Logitudinal Observations</label>
          <textarea 
            className="input w-full h-40 text-sm leading-relaxed p-6"
            placeholder="Document qualitative insights, resistive patterns, or lexical bottlenecks..."
            value={session.sessionNotes}
            onChange={(e) => onUpdateSession({ ...session, sessionNotes: e.target.value })}
          />
        </div>
        
        {session.pipelineStagesCompleted.includes(7) && (
           <div className="flex flex-col md:flex-row items-end gap-10 bg-white p-8 rounded-xl border border-border shadow-sm">
              <div className="flex-1 w-full md:w-auto">
                <label className="label-form">Consolidation Duration (Hours)</label>
                <div className="flex items-center gap-4">
                  <input 
                    type="number" 
                    step="0.5"
                    className="input flex-1 py-4 text-xl font-light h-16"
                    value={session.sleepHours || ''}
                    onChange={(e) => onUpdateSession({ ...session, sleepHours: parseFloat(e.target.value) })}
                    placeholder="7.5 - 9.0"
                  />
                  <span className="text-muted text-sm font-medium">HRS</span>
                </div>
              </div>
              <button 
                onClick={() => alert('Day concluded. Rest well for consolidation.')}
                className="btn-primary py-5 px-12 text-xs font-bold uppercase tracking-[0.2em] whitespace-nowrap"
              >Archive Session</button>
           </div>
        )}
      </div>
    </div>
  );
}

import { Zap } from 'lucide-react';
