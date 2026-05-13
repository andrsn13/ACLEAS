/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Profile } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface OnboardingProps {
  onComplete: (profile: Profile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [l1, setL1] = useState('Filipino');
  const [heritage, setHeritage] = useState('no');
  const [scores, setScores] = useState({
    associativeMemory: 0,
    soundDiscrimination: 0,
    soundSymbol: 0,
    analyticalAbility: 0,
  });

  const nextStep = () => setStep(step + 1);

  const finish = () => {
    const profile: Profile = {
      l1,
      learnerType: heritage === 'yes' ? 'heritage' : 'standard',
      onboardingComplete: true,
      aptitudeScores: scores,
      wmLoad: (scores.associativeMemory + scores.analyticalAbility) / 2 < 40 ? 'reduced' : 'normal',
      createdAt: new Date().toISOString(),
    };
    onComplete(profile);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="surface p-12 max-w-lg w-full text-center"
          >
            <div className="w-12 h-12 bg-accent rounded-sm mx-auto mb-8"></div>
            <h1 className="text-4xl font-light text-accent mb-4 tracking-tight">ACLEAS HUB</h1>
            <p className="text-muted mb-12 max-w-sm mx-auto leading-relaxed">
              An exhaustive English acquisition framework designed for high-intensity, structured procedural mastery.
            </p>
            <button onClick={nextStep} className="btn-primary w-full py-4 uppercase tracking-[0.2em] text-[10px] font-bold">Initialize System</button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="surface p-10 max-w-md w-full"
          >
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted mb-8 pb-4 border-b border-gray-50">Profile Parameters</h2>
            <div className="space-y-8">
              <div>
                <label className="label-form">Native Language Specification</label>
                <input 
                  type="text" 
                  value={l1} 
                  onChange={(e) => setL1(e.target.value)}
                  className="input w-full py-3"
                  placeholder="e.g. Filipino"
                />
              </div>
              <div>
                <label className="label-form">Acquisition Context</label>
                <p className="text-xs text-muted mb-4">Did you grow up hearing English regularly at home?</p>
                <div className="flex gap-8">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="radio" name="heritage" checked={heritage === 'yes'} onChange={() => setHeritage('yes')} className="accent-accent w-4 h-4" />
                    <span className="text-sm font-medium text-muted group-hover:text-accent">Yes</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input type="radio" name="heritage" checked={heritage === 'no'} onChange={() => setHeritage('no')} className="accent-accent w-4 h-4" />
                    <span className="text-sm font-medium text-muted group-hover:text-accent">No</span>
                  </label>
                </div>
              </div>
              <button onClick={nextStep} className="btn-primary w-full mt-6 py-4 uppercase tracking-[0.2em] text-[10px] font-bold">Proceed to Diagnostics</button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <AptitudeDiagnostic onNext={(s) => {
            setScores(s);
            nextStep();
          }} />
        )}

        {step === 4 && (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="surface p-8 max-w-md w-full"
          >
            <h2 className="text-xl font-mono font-bold text-accent mb-4">Your Profile</h2>
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Associative Memory:</span>
                <span>{scores.associativeMemory}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Sound Discrimination:</span>
                <span>{scores.soundDiscrimination}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/50">Analytical Ability:</span>
                <span>{scores.analyticalAbility}%</span>
              </div>
            </div>

            <div className="p-4 bg-accent/5 border border-accent/20 rounded-lg mb-8 text-sm text-white/80 space-y-3">
              {scores.analyticalAbility < 50 && (
                <p>💡 Your first sessions will include pattern-recognition warm-ups before grammar work.</p>
              )}
              {heritage === 'yes' && (
                <p>📦 Your track skips early phonics and focuses on explicit grammar and literacy reconstruction.</p>
              )}
              <p>🚀 Configuration complete. Ready for high-intensity acquisition.</p>
            </div>

            <button onClick={finish} className="btn-primary w-full">Start the System</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface TaskProps {
  onComplete: (score: number) => void;
}

function Task1({ onComplete }: TaskProps) {
  const pairs = [
    { w: 'BLIFTON', m: 'mountain' },
    { w: 'WRENKA', m: 'river' },
    { w: 'ZORP', m: 'fire' },
    { w: 'VLAN', m: 'tree' },
    { w: 'KRING', m: 'stone' },
    { w: 'GLOP', m: 'mud' },
  ];
  
  const [showing, setShowing] = useState(true);
  const [uAnswers, setUAnswers] = useState<string[]>(Array(6).fill(''));

  if (showing) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-white/50">Memorize these pairs (10s):</p>
        <div className="grid grid-cols-2 gap-4">
          {pairs.map(p => (
            <div key={p.w} className="p-2 border border-border rounded font-mono">
              {p.w} = {p.m}
            </div>
          ))}
        </div>
        <button onClick={() => setShowing(false)} className="btn-primary w-full mt-4">I'm Ready</button>
      </div>
    );
  }

  const check = () => {
    let correct = 0;
    uAnswers.forEach((a, i) => {
      if (a.toLowerCase().trim() === pairs[i].m) correct++;
    });
    onComplete(Math.round((correct / 6) * 100));
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-white/50">Type the meaning for each word:</p>
      {pairs.map((p, i) => (
        <div key={p.w} className="flex items-center gap-4">
          <span className="font-mono w-24">{p.w}</span>
          <input 
            type="text" 
            className="input flex-1" 
            value={uAnswers[i]} 
            onChange={(e) => {
              const na = [...uAnswers];
              na[i] = e.target.value;
              setUAnswers(na);
            }}
          />
        </div>
      ))}
      <button onClick={check} className="btn-primary w-full mt-4">Next Task</button>
    </div>
  );
}

function Task2({ onComplete }: TaskProps) {
  const pairs = [
    { a: '/ɪ/', b: '/iː/', s: false },
    { a: '/æ/', b: '/æ/', s: true },
    { a: '/ʌ/', b: '/æ/', s: false },
    { a: '/θ/', b: '/θ/', s: true },
    { a: '/v/', b: '/b/', s: false },
  ];
  const [uAnswers, setUAnswers] = useState<boolean[]>(Array(5).fill(false));

  const check = () => {
    let correct = 0;
    uAnswers.forEach((a, i) => {
      if (a === pairs[i].s) correct++;
    });
    onComplete(Math.round((correct / 5) * 100));
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-white/50">Are these sounds the same or different?</p>
      {pairs.map((p, i) => (
        <div key={i} className="flex items-center justify-between p-2 border border-border rounded">
          <span className="font-mono">{p.a} and {p.b}</span>
          <div className="flex gap-4">
            <button 
              onClick={() => { const na = [...uAnswers]; na[i] = true; setUAnswers(na); }}
              className={`px-3 py-1 rounded ${uAnswers[i] === true ? 'bg-accent text-background' : 'bg-white/5'}`}
            >Same</button>
            <button 
              onClick={() => { const na = [...uAnswers]; na[i] = false; setUAnswers(na); }}
              className={`px-3 py-1 rounded ${uAnswers[i] === false ? 'bg-accent text-background' : 'bg-white/5'}`}
            >Diff</button>
          </div>
        </div>
      ))}
      <button onClick={check} className="btn-primary w-full mt-4">Next Task</button>
    </div>
  );
}

function Task3({ onComplete }: TaskProps) {
  const pairs = [
    { p: '/k/', l: 'k' },
    { p: '/f/', l: 'ph' },
    { p: '/ʃ/', l: 'sh' },
    { p: '/tʃ/', l: 'ch' },
    { p: '/dʒ/', l: 'j' },
  ];
  const [uAnswers, setUAnswers] = useState<string[]>(Array(5).fill(''));

  const check = () => {
    let correct = 0;
    uAnswers.forEach((a, i) => {
      if (a.toLowerCase().trim() === pairs[i].l) correct++;
    });
    onComplete(Math.round((correct / 5) * 100));
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-white/50">Match the sound to its common letter/cluster:</p>
      {pairs.map((p, i) => (
        <div key={i} className="flex items-center gap-4">
          <span className="font-mono w-24">{p.p}</span>
          <input 
            type="text" 
            className="input flex-1" 
            value={uAnswers[i]} 
            onChange={(e) => {
              const na = [...uAnswers];
              na[i] = e.target.value;
              setUAnswers(na);
            }}
          />
        </div>
      ))}
      <button onClick={check} className="btn-primary w-full mt-4">Next Task</button>
    </div>
  );
}

function Task4({ onComplete }: TaskProps) {
  const [uAnswers, setUAnswers] = useState<string[]>(Array(3).fill(''));

  const check = () => {
    const correct = [uAnswers[0] === 'Mu go-na', uAnswers[1] === 'O see', uAnswers[2] === 'Mu see-na'];
    const score = Math.round((correct.filter(x=>x).length / 3) * 100);
    onComplete(score);
  };

  return (
    <div className="space-y-4">
      <div className="p-3 bg-white/5 rounded text-sm mb-4">
        <p className="font-bold mb-2">Pattern Examples:</p>
        <p>"O go" = I go</p>
        <p>"Mu go" = You go</p>
        <p>"O go-na" = I went</p>
      </div>
      <p className="text-xs text-white/50">Translate to the pattern language:</p>
      <div className="space-y-4">
        <div>
          <label className="text-xs">"You went"</label>
          <input type="text" className="input w-full" value={uAnswers[0]} onChange={e => { const na = [...uAnswers]; na[0] = e.target.value; setUAnswers(na); }} />
        </div>
        <div>
          <label className="text-xs">"I see" (if 'see' is 'see')</label>
          <input type="text" className="input w-full" value={uAnswers[1]} onChange={e => { const na = [...uAnswers]; na[1] = e.target.value; setUAnswers(na); }} />
        </div>
        <div>
          <label className="text-xs">"You saw"</label>
          <input type="text" className="input w-full" value={uAnswers[2]} onChange={e => { const na = [...uAnswers]; na[2] = e.target.value; setUAnswers(na); }} />
        </div>
      </div>
      <button onClick={check} className="btn-primary w-full mt-4">Complete Diagnostic</button>
    </div>
  );
}

function AptitudeDiagnostic({ onNext }: { onNext: (scores: any) => void }) {
  const [task, setTask] = useState(1);
  const [scores, setScores] = useState({
    associativeMemory: 0,
    soundDiscrimination: 0,
    soundSymbol: 0,
    analyticalAbility: 0,
  });

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="surface p-10 max-w-md w-full"
    >
      <div className="flex justify-between items-center mb-8 border-b border-gray-50 pb-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-accent">Cognitive Diagnostic</h2>
        <span className="text-[10px] font-mono text-muted bg-gray-100 px-2 py-0.5 rounded">TASKS_REMAIN: 0{4-task+1}</span>
      </div>
      
      <div className="min-h-[300px]">
        {task === 1 && <Task1 onComplete={(s) => { setScores({ ...scores, associativeMemory: s }); setTask(2); }} />}
        {task === 2 && <Task2 onComplete={(s) => { setScores({ ...scores, soundDiscrimination: s }); setTask(3); }} />}
        {task === 3 && <Task3 onComplete={(s) => { setScores({ ...scores, soundSymbol: s }); setTask(4); }} />}
        {task === 4 && <Task4 onComplete={(s) => { 
          const finalScores = { ...scores, analyticalAbility: s };
          onNext(finalScores);
        }} />}
      </div>
    </motion.div>
  );
}
