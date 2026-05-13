/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Play, Square, Check, Headphones, AlertTriangle, BookOpen } from 'lucide-react';

const MINIMAL_PAIRS = [
  ['ship', 'sheep'], ['live', 'leave'], ['it', 'eat'], ['full', 'fool'], ['pull', 'pool'],
  ['bed', 'bad'], ['man', 'men'], ['sat', 'set'], ['cup', 'cap'], ['fun', 'fan'],
  ['thin', 'tin'], ['then', 'den'], ['van', 'ban'], ['rice', 'lice'], ['right', 'write'],
  ['hear', 'hair'], ['caught', 'cut'], ['bought', 'boat'], ['would', 'wood'], ['could', 'cold']
];

const REDUCTIONS = [
  { f: 'gonna', full: 'going to' },
  { f: 'wanna', full: 'want to' },
  { f: 'gotta', full: 'got to / have got to' },
  { f: 'hafta', full: 'have to' },
  { f: 'kinda', full: 'kind of' },
  { f: 'sorta', full: 'sort of' },
  { f: 'dunno', full: "don't know" },
  { f: 'coulda', full: 'could have' },
  { f: 'woulda', full: 'would have' },
  { f: 'shoulda', full: 'should have' },
  { f: 'lotta', full: 'a lot of' },
  { f: 'betcha', full: 'bet you' },
  { f: 'watcha', full: 'what are you' }
];

interface PronunciationProps {
  onLogShadowing: (mins: number) => void;
}

export default function Pronunciation({ onLogShadowing }: PronunciationProps) {
  const [tab, setTab] = useState<'shadow' | 'pairs' | 'reductions'>('shadow');

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="bg-white p-8 rounded-xl border border-border shadow-sm flex justify-between items-end">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">Phonetic Module</div>
          <h1 className="text-4xl font-light text-accent">Pronunciation</h1>
          <p className="text-muted text-sm mt-1">Auditory discrimination and prosodic mimicking for native-level authenticity.</p>
        </div>
        <div className="text-[10px] text-muted font-bold uppercase tracking-[0.2em] font-mono">Layer 03 Analysis</div>
      </div>

      <div className="flex bg-white p-1 rounded-xl border border-border overflow-hidden shadow-sm">
        <button onClick={() => setTab('shadow')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-[0.25em] rounded-lg transition-all ${tab === 'shadow' ? 'bg-accent text-white shadow-lg' : 'text-muted hover:text-accent hover:bg-gray-50'}`}>Shadowing</button>
        <button onClick={() => setTab('pairs')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-[0.25em] rounded-lg transition-all ${tab === 'pairs' ? 'bg-accent text-white shadow-lg' : 'text-muted hover:text-accent hover:bg-gray-50'}`}>Minimal Pairs</button>
        <button onClick={() => setTab('reductions')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-[0.25em] rounded-lg transition-all ${tab === 'reductions' ? 'bg-accent text-white shadow-lg' : 'text-muted hover:text-accent hover:bg-gray-50'}`}>Reductions</button>
      </div>

      <div className="bg-white p-10 rounded-xl border border-border shadow-sm min-h-[500px]">
        {tab === 'shadow' && <Shadowing onLog={onLogShadowing} />}
        {tab === 'pairs' && <MinimalPairs />}
        {tab === 'reductions' && <Reductions />}
      </div>
    </div>
  );
}

function Shadowing({ onLog }: { onLog: (m: number) => void }) {
  const [seconds, setSeconds] = useState(0);
  const [target, setTarget] = useState(15);
  const [isRunning, setIsRunning] = useState(false);
  const [title, setTitle] = useState('');

  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => setSeconds(s => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <div className="max-w-lg mx-auto text-center space-y-12">
      <div className="p-6 bg-gray-50 border border-gray-100 rounded-xl text-xs leading-relaxed text-muted italic flex gap-4 items-start">
         <Headphones className="text-accent shrink-0" size={18} />
         <p>"Identify a standard audio source. Mimic the speaker simultaneously or with a minimal temporal shift. Focus on prosodic contours and muscle memory."</p>
      </div>
      
      <div className="space-y-6">
        <label className="text-[10px] uppercase font-bold text-muted tracking-[0.3em]">Temporal Threshold (mins)</label>
        <div className="flex justify-center gap-6">
          {[10, 15, 30].map(m => (
            <button key={m} onClick={() => setTarget(m)} className={`w-14 h-14 rounded-full border-2 flex items-center justify-center transition-all text-xs font-bold ${target === m ? 'border-accent text-accent bg-accent/5' : 'border-gray-100 text-muted hover:border-gray-200'}`}>{m}</button>
          ))}
        </div>
      </div>

      <div className="text-7xl font-light text-accent tracking-tighter py-6 tabular-nums">
        {Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, '0')}
      </div>

      <div className="pt-4">
        {!isRunning ? (
          <button onClick={() => setIsRunning(true)} className="btn-primary px-16 py-6 text-xs font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-4 mx-auto shadow-xl hover:scale-105 active:scale-95 transition-transform">
            <Play size={18} fill="currentColor" /> Initialize Shadow Session
          </button>
        ) : (
          <div className="space-y-10">
            <button onClick={() => { setIsRunning(false); onLog(Math.ceil(seconds / 60)); }} className="bg-red-500 text-white rounded-full px-16 py-6 text-xs font-bold uppercase tracking-[0.3em] flex items-center justify-center gap-4 mx-auto shadow-xl hover:bg-red-600 transition-colors">
              <Square size={18} fill="currentColor" /> Terminate Session
            </button>
            <div className="max-w-xs mx-auto animate-in fade-in slide-in-from-bottom-2">
               <input 
                 type="text" 
                 className="input w-full text-center py-4 border-b-2 border-t-0 border-x-0 rounded-none focus:border-accent" 
                 placeholder="Input Source: e.g. TED-01"
                 value={title}
                 onChange={e => setTitle(e.target.value)}
               />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MinimalPairs() {
  const [results, setResults] = useState<Record<number, string>>({});

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {MINIMAL_PAIRS.map((pair, i) => (
          <div key={i} className="bg-white border border-border p-6 rounded-xl hover:shadow-md transition-all text-center space-y-6">
            <div className="text-xl font-light tracking-tight flex flex-col gap-1">
              <span className="text-accent">{pair[0]}</span>
              <span className="text-[9px] uppercase font-bold text-gray-200 tracking-[0.3em]">vs</span>
              <span className="text-accent">{pair[1]}</span>
            </div>
            <div className="flex justify-center flex-wrap gap-2">
               {['Yes', 'No', 'Some'].map(v => (
                 <button 
                  key={v}
                  onClick={() => setResults({...results, [i]: v})}
                  className={`px-3 py-1.5 text-[9px] uppercase font-bold rounded-md border transition-all ${results[i] === v ? 'border-accent bg-accent text-white' : 'border-gray-100 text-muted hover:bg-gray-50'}`}
                 >{v}</button>
               ))}
            </div>
          </div>
        ))}
      </div>
      
      <div className="border-t border-gray-50 pt-10">
        <h3 className="font-bold text-accent mb-6 uppercase tracking-[0.2em] text-[10px]">Phonetic Constraints Log</h3>
        <div className="flex flex-wrap gap-3">
           {Object.entries(results).filter(([_, v]) => v !== 'Yes').map(([idx, _]) => (
             <div key={idx} className="px-4 py-2 bg-red-50 border border-red-100 rounded-lg text-xs text-red-600 font-medium flex items-center gap-2">
               <AlertTriangle size={14} />
               {MINIMAL_PAIRS[parseInt(idx)].join(' / ')}
             </div>
           ))}
           {Object.keys(results).filter(idx => results[parseInt(idx)] !== 'Yes').length === 0 && <span className="text-xs text-muted italic">No phonetic deviation detected in minimal pair analysis.</span>}
        </div>
      </div>
    </div>
  );
}

function Reductions() {
  const [checks, setChecks] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-10">
      <div className="p-6 bg-gray-50 border border-gray-100 rounded-xl text-xs leading-relaxed text-muted italic">
         "Natural discourse utilizes phonological reduction mechanisms. Master these constructs for high-speed comprehension and structural authenticity."
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {REDUCTIONS.map((r, i) => (
          <div key={i} className="bg-white border border-border p-6 rounded-xl flex items-center justify-between group hover:shadow-sm transition-all">
            <div>
              <div className="text-2xl font-light text-accent tracking-tighter">{r.f}</div>
              <div className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">Formal: {r.full}</div>
            </div>
            <label className="cursor-pointer p-2">
              <input 
                type="checkbox" 
                checked={!!checks[i]}
                onChange={e => setChecks({...checks, [i]: e.target.checked})}
                className="hidden"
              />
              <div className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center transition-all ${checks[i] ? 'bg-accent border-accent text-white shadow-md' : 'border-gray-100 text-gray-100 group-hover:border-gray-200'}`}>
                <Check size={20} strokeWidth={3} />
              </div>
            </label>
          </div>
        ))}
      </div>

      <div className="pt-10 border-t border-gray-50">
         <h3 className="font-bold text-accent mb-6 text-[10px] uppercase tracking-[0.2em] flex items-center gap-3">
            <BookOpen size={16} fill="none" /> Liaison & Linking Benchmarks
         </h3>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 text-center hover:bg-white transition-colors">
               <span className="font-mono text-sm tracking-[0.2em] text-accent">turn_on</span>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 text-center hover:bg-white transition-colors">
               <span className="font-mono text-sm tracking-[0.2em] text-accent">pick_it_up</span>
            </div>
            <div className="p-6 bg-gray-50 rounded-xl border border-gray-100 text-center hover:bg-white transition-colors">
               <span className="font-mono text-sm tracking-[0.2em] text-accent">an_apple</span>
            </div>
         </div>
      </div>
    </div>
  );
}
