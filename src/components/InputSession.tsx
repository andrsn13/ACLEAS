/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, Info, ChevronDown } from 'lucide-react';

interface InputSessionProps {
  onLogInput: (minutes: number, comprehension: number) => void;
}

const SOURCES = ['Podcast', 'YouTube Interview', 'Sitcom', 'Audiobook', 'Documentary', 'News', 'Conversation', 'Lecture', 'Other'];

export default function InputSession({ onLogInput }: InputSessionProps) {
  const [source, setSource] = useState(SOURCES[0]);
  const [title, setTitle] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(85);
  const [predictionMode, setPredictionMode] = useState(false);
  const [showPredictionPrompt, setShowPredictionPrompt] = useState(false);
  const [notes, setNotes] = useState('');
  const [speed, setSpeed] = useState('1.0');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRunning]);

  // Prediction Mode Logic: every 5 mins (300s)
  useEffect(() => {
    if (predictionMode && seconds > 0 && seconds % 300 === 0) {
      setIsRunning(false);
      setShowPredictionPrompt(true);
    }
  }, [seconds, predictionMode]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStop = () => {
    setIsRunning(false);
    setShowRating(true);
  };

  const handleLog = () => {
    const mins = Math.ceil(seconds / 60);
    if (mins > 0) {
      onLogInput(mins, rating);
    }
    setSeconds(0);
    setShowRating(false);
  };

  const getRatingLabel = (v: number) => {
    if (v < 70) return { text: "Too difficult — find easier input", color: "text-danger" };
    if (v <= 95) return { text: "✓ Comprehensible zone (target)", color: "text-accent" };
    return { text: "Too easy — increase difficulty", color: "text-blue-400" };
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="bg-white p-8 rounded-xl border border-border shadow-sm flex justify-between items-end">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">Input Layer</div>
          <h1 className="text-4xl font-light text-accent">Immersion Session</h1>
          <p className="text-muted text-sm mt-1">High-volume auditory intake with predictive encoding and prosodic mapping.</p>
        </div>
        <div className="text-[10px] text-muted font-bold uppercase tracking-[0.2em] font-mono">Stream Analysis</div>
      </div>

      <div className="bg-white p-10 rounded-xl border border-border shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="label-form">Acoustic Source</label>
                <select 
                  className="input w-full py-3"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                >
                  {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="space-y-4">
                <label className="label-form">Playback Velocity</label>
                <input 
                  type="text"
                  className="input w-full py-3"
                  value={speed}
                  onChange={(e) => setSpeed(e.target.value)}
                  placeholder="e.g. 1.0x"
                />
              </div>
            </div>
            <div className="space-y-4">
              <label className="label-form">Content Specification</label>
              <input 
                type="text"
                className="input w-full py-3"
                placeholder="e.g. Scientific Exposition #01"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div className="flex items-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox"
                  id="predict-mode"
                  checked={predictionMode}
                  onChange={(e) => setPredictionMode(e.target.checked)}
                  className="accent-accent w-5 h-5"
                />
                <label htmlFor="predict-mode" className="text-xs font-bold text-muted group-hover:text-accent uppercase tracking-widest cursor-pointer">Synchronous Prediction Mode</label>
              </div>
              <Info size={14} className="text-muted ml-auto" />
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl flex flex-col items-center justify-center p-12 border border-gray-100 shadow-inner relative overflow-hidden">
            <div className={`text-8xl font-light tracking-tighter mb-10 transition-colors duration-500 tabular-nums ${isRunning ? 'text-accent' : 'text-gray-300'}`}>
              {formatTime(seconds)}
            </div>
            <div className="flex gap-6 z-10">
              {!isRunning ? (
                <button onClick={() => setIsRunning(true)} className="btn-primary w-28 h-28 rounded-full flex flex-col items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-transform">
                  <Play size={24} fill="currentColor" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Run</span>
                </button>
              ) : (
                <button onClick={() => setIsRunning(false)} className="bg-white border-2 border-accent text-accent w-28 h-28 rounded-full flex flex-col items-center justify-center gap-2 shadow-xl hover:scale-105 active:scale-95 transition-transform">
                  <Pause size={24} fill="currentColor" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-accent">Pause</span>
                </button>
              )}
              <button 
                onClick={handleStop} 
                className="bg-red-50 text-red-500 border-2 border-red-100 w-28 h-28 rounded-full flex flex-col items-center justify-center gap-2 shadow-md hover:bg-red-100 transition-colors disabled:opacity-30"
                disabled={seconds === 0}
              >
                <Square size={24} fill="currentColor" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Stop</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {showPredictionPrompt && (
        <div className="bg-accent/5 p-8 rounded-xl border-2 border-accent/20 text-center space-y-6 animate-in zoom-in duration-500">
          <h2 className="text-sm font-bold text-accent uppercase tracking-[0.3em]">Predictive Stop Triggered</h2>
          <p className="text-muted text-sm leading-relaxed max-w-md mx-auto">Analyze current lexical trajectory. Predict subsequent phonemes and structural formations before proceeding.</p>
          <button 
            onClick={() => { setShowPredictionPrompt(false); setIsRunning(true); }}
            className="btn-primary px-10 py-3 text-[10px] font-bold uppercase tracking-widest"
          >Resume Stream</button>
        </div>
      )}

      {showRating && (
         <div className="bg-white p-10 rounded-xl border border-border shadow-lg space-y-10">
            <div className="flex justify-between items-center border-b border-gray-50 pb-6">
              <h2 className="text-sm font-bold text-accent uppercase tracking-[0.2em]">Comprehension Assessment</h2>
              <div className="text-4xl font-light text-accent tabular-nums">{rating}%</div>
            </div>
            <div className="space-y-8">
              <input 
                type="range" 
                min="0" max="100" 
                value={rating} 
                onChange={(e) => setRating(parseInt(e.target.value))}
                className="w-full accent-accent h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer"
              />
              <div className="p-4 bg-gray-50 rounded-lg text-center">
                <span className={`text-xs font-bold uppercase tracking-widest ${getRatingLabel(rating).color}`}>{getRatingLabel(rating).text}</span>
              </div>
              <button onClick={handleLog} className="btn-primary w-full py-5 text-xs font-bold uppercase tracking-[0.2em]">Archive Metadata</button>
            </div>
         </div>
      )}

      <div className="bg-white rounded-xl border border-border shadow-sm p-10 space-y-6">
        <label className="label-form">Subconscious Observations</label>
        <textarea 
          className="input w-full h-48 p-6 text-sm leading-relaxed"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Capture phonological anomalies, interesting lexical frames, or structural nuances noticed during high-volume intake..."
        />
      </div>

      <details className="bg-gray-50 rounded-xl p-6 border border-gray-100 group cursor-pointer transition-colors hover:bg-gray-100/50">
        <summary className="flex items-center justify-between font-bold text-[10px] uppercase tracking-[0.3em] text-muted">
          <div className="flex items-center gap-3">
            <Info size={16} className="text-accent" /> Acquisition Protocol
          </div>
          <ChevronDown size={16} className="group-open:rotate-180 transition-transform" />
        </summary>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 text-[11px] text-muted leading-relaxed uppercase tracking-widest font-medium">
           <div className="space-y-2 border-l-2 border-accent/20 pl-4">01 Elimination of translation mechanisms during input stream.</div>
           <div className="space-y-2 border-l-2 border-accent/20 pl-4">02 Prioritize auditory markers over visual orthography.</div>
           <div className="space-y-2 border-l-2 border-accent/20 pl-4">03 Maintain 75%+ comprehension threshold for effective encoding.</div>
           <div className="space-y-2 border-l-2 border-accent/20 pl-4">04 Reiterate complex semantic sections 3-5 times.</div>
        </div>
      </details>
    </div>
  );
}
