/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Construction, AppError } from '../types';
import { Play, Square, CheckCircle2, ChevronRight, LayoutGrid, Mic, PenTool, Hash, AlertTriangle } from 'lucide-react';

interface OutputTrainerProps {
  constructions: Construction[];
  errors: AppError[];
  onLogActivity: (minutes: number, type: 'speaking' | 'writing') => void;
}

export default function OutputTrainer({ constructions, errors, onLogActivity }: OutputTrainerProps) {
  const [activeTab, setActiveTab] = useState<'A' | 'B' | 'C' | 'D'>('A');

  const recentErrors = errors
    .filter(e => !e.resolved)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const errorConstraints = recentErrors.length > 0 
    ? `Targeted Correction Focus:\n${recentErrors.map(e => `• ${e.description} (${e.repairAction})`).join('\n')}`
    : "No outstanding error corrections prioritized.";

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="bg-white p-8 rounded-xl border border-border shadow-sm flex flex-col gap-6 md:flex-row md:justify-between md:items-end">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">Pushed Production</div>
          <h1 className="text-4xl font-light text-accent">Output Trainer</h1>
          <p className="text-muted text-sm mt-1">Forcing lexical retrieval through active reconstruction and constrained production.</p>
        </div>
        <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg md:max-w-xs shrink-0 self-stretch flex flex-col justify-center">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-amber-800 mb-2 flex items-center gap-2"><AlertTriangle size={14}/> Error Tracker Injection</h3>
          <p className="text-xs text-amber-700/80 whitespace-pre-wrap leading-relaxed">{errorConstraints}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-xl border border-border overflow-hidden shadow-sm">
        <Tab icon={<Mic size={18}/>} label="Monologue" active={activeTab === 'A'} onClick={() => setActiveTab('A')} />
        <Tab icon={<LayoutGrid size={18}/>} label="Retelling" active={activeTab === 'B'} onClick={() => setActiveTab('B')} />
        <Tab icon={<Hash size={18}/>} label="Transform" active={activeTab === 'C'} onClick={() => setActiveTab('C')} />
        <Tab icon={<PenTool size={18}/>} label="Constraint" active={activeTab === 'D'} onClick={() => setActiveTab('D')} />
      </div>

      <div className="bg-white p-10 rounded-xl border border-border shadow-sm min-h-[500px]">
        {activeTab === 'A' && <Monologue onLog={(m) => onLogActivity(m, 'speaking')} />}
        {activeTab === 'B' && <Retelling onLog={(m) => onLogActivity(m, 'speaking')} />}
        {activeTab === 'C' && <Transformation constructions={constructions} onLog={(m) => onLogActivity(m, 'writing')} />}
        {activeTab === 'D' && <Constraint onLog={(m) => onLogActivity(m, 'speaking')} recentErrors={recentErrors} />}
      </div>
    </div>
  );
}

function Tab({ icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 py-5 flex flex-col items-center justify-center gap-3 transition-all rounded-lg ${
        active ? 'bg-accent text-white shadow-lg' : 'text-muted hover:text-accent hover:bg-gray-50'
      }`}
    >
      <div className="opacity-80">{icon}</div>
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] hidden md:block">{label}</span>
    </button>
  );
}

function Monologue({ onLog }: { onLog: (m: number) => void }) {
  const [target, setTarget] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <div className="max-w-lg mx-auto text-center space-y-12">
      <div className="space-y-6">
        <div className="p-6 bg-gray-50 border border-gray-100 rounded-xl text-xs leading-relaxed text-muted italic text-center">
          "Perform a continuous monologue on a self-selected subject. Maintain prosodic flow. No external references or written scripts permitted."
        </div>
        <div className="flex justify-center gap-6 pt-4">
          {[3, 5, 10].map(m => (
            <button key={m} onClick={() => setTarget(m)} className={`w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all text-xs font-bold ${target === m ? 'border-accent text-accent bg-accent/5' : 'border-gray-100 text-muted hover:border-gray-200'}`}>{m}</button>
          ))}
        </div>
      </div>

      <div className="text-8xl font-light text-accent tracking-tighter tabular-nums py-4">
        {Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}
      </div>

      <div className="pt-4">
        {!isRunning ? (
          <button onClick={() => { setIsRunning(true); setDone(false); }} className="btn-primary px-16 py-6 text-xs font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-4 mx-auto shadow-xl hover:scale-105 active:scale-95 transition-transform">
            <Play size={18} fill="currentColor" /> Initiate Production
          </button>
        ) : (
          <button onClick={() => { setIsRunning(false); setDone(true); onLog(Math.ceil(seconds / 60)); }} className="bg-red-500 text-white rounded-full px-16 py-6 text-xs font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-4 mx-auto shadow-xl hover:bg-red-600 transition-colors">
            <Square size={18} fill="currentColor" /> Terminate Stream
          </button>
        )}
      </div>

      {done && (
         <div className="p-6 bg-accent/5 border border-accent/10 rounded-xl text-[10px] font-bold text-accent uppercase tracking-[0.2em] animate-in fade-in slide-in-from-bottom-2">
            Protocol execution complete. Retrieval parameters updated.
         </div>
      )}
    </div>
  );
}

function Retelling({ onLog }: { onLog: (m: number) => void }) {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <div className="max-w-lg mx-auto text-center space-y-12">
      <div className="p-6 bg-gray-50 border border-gray-100 rounded-xl text-xs leading-relaxed text-muted italic">
        "Summarize today's primary auditory intake session as a continuous discourse. Reconstruct narrative arcs or logical hierarchies without orthographic support."
      </div>
      
      <div className="text-8xl font-light text-accent tracking-tighter tabular-nums">
        {Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}
      </div>

      {!isRunning ? (
        <button onClick={() => setIsRunning(true)} className="btn-primary px-16 py-6 text-xs font-bold uppercase tracking-[0.3em] shadow-xl hover:scale-105 transition-all">Initialize Retelling</button>
      ) : (
        <button onClick={() => { setIsRunning(false); onLog(Math.ceil(seconds / 60)); }} className="bg-red-500 text-white rounded-full px-16 py-6 text-xs font-bold uppercase tracking-[0.3em] shadow-xl hover:bg-red-600 transition-all">Archive Metadata</button>
      )}
    </div>
  );
}

function Transformation({ constructions, onLog }: { constructions: Construction[], onLog: (m: number) => void }) {
  const [selectedId, setSelectedId] = useState('');
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<string[]>(Array(5).fill(''));
  
  const cx = constructions.find(c => c.id === selectedId);
  const prompts = [
    'Subjective Shift (I → She → They → We)',
    'Temporal Realignment (Tense Shift)',
    'Negation Layer Transformation',
    'Interrogative Conversion',
    'Contextual Displacement'
  ];

  if (!selectedId) {
    return (
      <div className="max-w-md mx-auto space-y-10 py-10">
        <div className="text-center space-y-4">
           <h3 className="text-sm font-bold text-accent uppercase tracking-[0.3em]">Structural Morphing</h3>
           <p className="text-muted text-xs">Select a semantic frame for intensive morpho-syntactic manipulation.</p>
        </div>
        <div className="space-y-4 pt-6 pb-20">
          <label className="label-form">Construction Vector</label>
          <select className="input w-full p-4 h-14" value={selectedId} onChange={e => setSelectedId(e.target.value)}>
            <option value="">-- Specify Entity --</option>
            {constructions.map(c => <option key={c.id} value={c.id}>{c.construction}</option>)}
          </select>
        </div>
      </div>
    );
  }

  if (step === 5) {
    return (
      <div className="max-w-xl mx-auto space-y-10">
        <div className="flex justify-between items-center border-b border-gray-50 pb-6">
           <h3 className="text-sm font-bold text-accent uppercase tracking-[0.2em]">Validation Review</h3>
           <div className="text-[10px] text-muted font-bold">ARC_COMPLETE</div>
        </div>
        <div className="space-y-6">
           <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
             <span className="text-[9px] text-muted font-bold uppercase tracking-[0.3em]">Origin Frame</span>
             <p className="text-accent text-xl font-light mt-1">{cx?.construction}</p>
           </div>
           {prompts.map((p, i) => (
             <div key={i} className="bg-white p-6 rounded-xl border border-border shadow-sm">
                <span className="text-[9px] text-accent uppercase font-bold tracking-[0.2em]">{p}</span>
                <p className="text-sm mt-3 text-muted leading-relaxed italic">"{ans[i]}"</p>
             </div>
           ))}
        </div>
        <button onClick={() => { setSelectedId(''); setStep(0); onLog(10); }} className="btn-primary w-full py-5 text-xs font-bold uppercase tracking-[0.3em]">Synchronize to Journal</button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-10">
      <div className="flex justify-between items-center border-b border-gray-50 pb-6">
        <h3 className="text-sm font-bold text-accent uppercase tracking-[0.2em]">{cx?.construction}</h3>
        <span className="text-[10px] font-mono text-muted bg-gray-100 px-3 py-1 rounded-full uppercase">Step 0{step + 1} / 05</span>
      </div>
      <div className="text-2xl font-light text-accent tracking-tighter">{prompts[step]}</div>
      <textarea 
        className="input w-full h-48 p-8 text-sm leading-relaxed" 
        value={ans[step]} 
        onChange={e => { const na = [...ans]; na[step] = e.target.value; setAns(na); }}
        placeholder="Transform document according to protocol..."
      />
      <button onClick={() => setStep(step + 1)} className="btn-primary w-full py-5 text-xs font-bold uppercase tracking-[0.3em] transition-transform hover:scale-101 active:scale-99 shadow-xl">Commit Vector</button>
    </div>
  );
}

function Constraint({ onLog, recentErrors }: { onLog: (m: number) => void, recentErrors?: AppError[] }) {
  const [constraints, setConstraints] = useState<string[]>([]);
  
  // Mix standard options with recent errors
  const standardOptions = ['Past temporal only', 'Conditional frames', 'Persuasive protocol', 'Interrogative only', 'Technical register', 'Informal register'];
  const errorOptions = (recentErrors || []).map(e => `Avoid ${e.type}: ${e.description}`);
  const options = [...errorOptions, ...standardOptions].slice(0, 8); // Keep UI clean

  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  // Pre-select error constraints
  useEffect(() => {
    if (errorOptions.length > 0 && constraints.length === 0) {
      setConstraints(errorOptions);
    }
  }, [errorOptions.length]);

  return (
    <div className="max-w-lg mx-auto space-y-12">
      <div className="text-center space-y-4">
         <h3 className="text-sm font-bold text-accent uppercase tracking-[0.3em]">Constrained Extraction</h3>
         <p className="text-muted text-xs">Execute output under specific structural or stylistic protocols.</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {options.map(o => (
          <button 
            key={o} 
            onClick={() => setConstraints(prev => prev.includes(o) ? prev.filter(x => x !== o) : [...prev, o])}
            className={`px-4 py-3 text-[10px] uppercase font-bold tracking-widest rounded-lg border-2 transition-all ${constraints.includes(o) ? 'bg-accent border-accent text-white shadow-md' : 'bg-gray-50 border-gray-100 text-muted hover:border-gray-200'} ${o.startsWith('Avoid') ? 'border-amber-200' : ''}`}
          >{o}</button>
        ))}
      </div>

      <div className="text-7xl font-light text-accent text-center tabular-nums">{Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}</div>

      <div className="pt-4">
        {!isRunning ? (
          <button onClick={() => setIsRunning(true)} className="btn-primary w-full py-6 text-xs font-bold uppercase tracking-[0.3em] shadow-xl hover:scale-105 transition-all">Start Constrained Feed</button>
        ) : (
          <button onClick={() => { setIsRunning(false); onLog(Math.ceil(seconds / 60)); }} className="bg-red-500 text-white rounded-full w-full py-6 text-xs font-bold uppercase tracking-[0.3em] shadow-xl hover:bg-red-600 transition-all">Archive Activity</button>
        )}
      </div>
    </div>
  );
}
