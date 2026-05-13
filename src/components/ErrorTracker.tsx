/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppError, Construction, ErrorType, ERROR_TYPE_DEFINITIONS, ERROR_REPAIR_ACTIONS } from '../types';
import { Plus, Filter, CheckCircle2, History, AlertTriangle } from 'lucide-react';

interface ErrorTrackerProps {
  errors: AppError[];
  constructions: Construction[];
  onAddError: (err: AppError) => void;
  onUpdateError: (err: AppError) => void;
}

export default function ErrorTracker({ errors, constructions, onAddError, onUpdateError }: ErrorTrackerProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [filterType, setFilterType] = useState<string>('');

  const filtered = errors.filter(e => filterType === '' || e.type === filterType).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const stats = {
    A: errors.filter(e => e.type === 'A').length,
    B: errors.filter(e => e.type === 'B').length,
    C: errors.filter(e => e.type === 'C').length,
    D: errors.filter(e => e.type === 'D').length,
  };

  const maxStat = Math.max(...Object.values(stats), 1);

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-20">
      <div className="bg-white p-8 rounded-xl border border-border shadow-sm flex justify-between items-end">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">Acoustic Debugging</div>
          <h1 className="text-4xl font-light text-accent">Error Tracker</h1>
          <p className="text-muted text-sm mt-1">Systematic identification and repair of phonological and structural anomalies.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="btn-primary flex items-center gap-4 px-6 py-4 shadow-xl hover:scale-105 active:scale-95 transition-transform uppercase text-[10px] tracking-widest">
          <Plus size={18} /> Initialize Log
        </button>
      </div>

      {/* Analysis Panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {(Object.keys(stats) as ErrorType[]).map(key => (
          <div key={key} className="bg-white border border-border p-8 rounded-xl text-center space-y-6 hover:shadow-md transition-all">
            <div className="text-[10px] uppercase font-bold text-muted tracking-[0.2em]">Vector Type {key}</div>
            <div className="text-5xl font-light text-accent tabular-nums">{stats[key]}</div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${key === 'D' ? 'bg-red-500' : 'bg-accent'}`} 
                style={{ width: `${(stats[key] / maxStat) * 100}%` }}
              />
            </div>
            <div className="text-[9px] uppercase font-bold text-muted/60 leading-tight tracking-widest">
               {ERROR_TYPE_DEFINITIONS[key].split('(')[0]}
            </div>
          </div>
        ))}
      </div>

      {stats.D >= 3 && (
        <div className="p-6 bg-red-50 border border-red-100 rounded-xl flex items-center gap-6 animate-pulse">
           <AlertTriangle className="text-red-500 shrink-0" size={32} />
           <div>
              <div className="text-xs font-bold text-red-600 uppercase tracking-widest mb-1">Critical Fossilization Risk</div>
              <div className="text-xs text-red-700/70 font-medium leading-relaxed">Multiple Type D errors logged. The high frequency of systemic errors requires immediate constructional realignment and intensive retrieval drills.</div>
           </div>
        </div>
      )}

      {isAdding ? (
        <div className="bg-white p-10 rounded-xl border border-border shadow-2xl animate-in fade-in zoom-in duration-500 relative">
          <ErrorForm 
            constructions={constructions}
            onCancel={() => setIsAdding(false)}
            onSave={(err) => { onAddError(err); setIsAdding(false); }}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
             <h3 className="text-[10px] font-bold text-accent uppercase tracking-[0.3em] flex items-center gap-3">
               <History size={16} /> Linguistic Incident Archive
             </h3>
             <select className="input text-[10px] font-bold uppercase tracking-widest p-2 bg-gray-50 border-gray-100" value={filterType} onChange={e => setFilterType(e.target.value)}>
                <option value="">All Vectors</option>
                <option value="A">Type A</option>
                <option value="B">Type B</option>
                <option value="C">Type C</option>
                <option value="D">Type D</option>
             </select>
          </div>
          <div className="bg-white border border-border rounded-xl shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-[10px] uppercase font-bold text-muted tracking-widest border-b border-gray-100">
                <tr>
                  <th className="px-8 py-5">Temporal Mark</th>
                  <th className="px-8 py-5">Category</th>
                  <th className="px-8 py-5">Linguistic Description</th>
                  <th className="px-8 py-5">Repair Protocol</th>
                  <th className="px-8 py-5 text-center">Resolution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 italic md:not-italic">
                {filtered.map(err => (
                  <tr key={err.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="px-8 py-5 text-muted font-mono text-[10px]">{err.date.split('T')[0]}</td>
                    <td className="px-8 py-5">
                      <span className={`px-3 py-1 rounded text-[9px] font-bold tracking-widest border ${err.type === 'D' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-gray-100 border-gray-200 text-accent'}`}>
                        {err.type}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-sm font-medium text-accent">{err.description}</td>
                    <td className="px-8 py-5 text-muted text-xs font-mono tracking-tight">{err.repairAction}</td>
                    <td className="px-8 py-5 text-center">
                      <button 
                        onClick={() => onUpdateError({ ...err, resolved: !err.resolved })}
                        className={`transition-all hover:scale-110 ${err.resolved ? 'text-accent' : 'text-gray-200 hover:text-accent'}`}
                      >
                        <CheckCircle2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && <div className="p-20 text-center text-muted uppercase tracking-[0.3em] text-[10px] font-bold opacity-30">Null data — No system anomalies detected</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorForm({ onCancel, onSave, constructions }: { onCancel: () => void, onSave: (e: AppError) => void, constructions: Construction[] }) {
  const [form, setForm] = useState<Partial<AppError>>({
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    type: 'A',
    description: '',
    constructionId: '',
    context: '',
    repairAction: ERROR_REPAIR_ACTIONS['A'],
    resolved: false,
  });

  const handleTypeChange = (t: ErrorType) => {
    setForm({ ...form, type: t, repairAction: ERROR_REPAIR_ACTIONS[t] });
  };

  return (
    <div className="space-y-10">
      <div>
         <h2 className="text-2xl font-light text-accent tracking-tight">Register Incident</h2>
         <p className="text-muted text-xs mt-1 uppercase tracking-widest font-bold">Metadata entry for linguistic repair</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="space-y-4">
            <label className="label-form">Classification Vector</label>
            <div className="grid grid-cols-4 gap-3">
              {(['A', 'B', 'C', 'D'] as ErrorType[]).map(t => (
                <button 
                  key={t}
                  type="button"
                  onClick={() => handleTypeChange(t)}
                  className={`py-4 rounded-lg border-2 text-xs font-bold transition-all ${form.type === t ? 'border-accent bg-accent/5 text-accent shadow-inner' : 'border-gray-100 text-muted hover:border-gray-200'}`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="mt-3 text-[9px] text-muted font-bold uppercase tracking-[0.2em] bg-gray-50 p-4 rounded-xl border border-gray-100 leading-relaxed shadow-inner">
               Protocol: {ERROR_TYPE_DEFINITIONS[form.type as ErrorType]}
            </div>
          </div>
          <div className="space-y-4">
            <label className="label-form">Semantic Fault Description</label>
            <input 
              type="text" 
              className="input w-full py-4 px-6 text-sm" 
              value={form.description} 
              onChange={e => setForm({...form, description: e.target.value})} 
              placeholder="e.g. Phonological overlap in [ -ed ] / [ have -en ] frames"
            />
          </div>
          <div className="space-y-4">
            <label className="label-form">Relational Linkage (Optional)</label>
            <select className="input w-full p-4 h-14" value={form.constructionId} onChange={e => setForm({...form, constructionId: e.target.value})}>
               <option value="">-- No linked construction --</option>
               {constructions.map(c => <option key={c.id} value={c.id}>{c.construction}</option>)}
            </select>
          </div>
        </div>
        <div className="space-y-8">
          <div className="space-y-4">
            <label className="label-form">Production Context</label>
            <textarea 
              className="input w-full h-40 p-6 text-sm leading-relaxed" 
              value={form.context} 
              onChange={e => setForm({...form, context: e.target.value})}
              placeholder="Execute description of the specific linguistic environment where the fault occurred..."
            />
          </div>
          <div className="space-y-4">
            <label className="label-form">Specified Repair Action</label>
            <textarea 
              className="input w-full h-24 p-4 text-xs font-mono bg-gray-50 border-gray-100 scale-95 origin-top-left" 
              value={form.repairAction} 
              onChange={e => setForm({...form, repairAction: e.target.value})}
            />
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-4 pt-10 border-t border-gray-50">
         <button onClick={onCancel} className="text-muted hover:text-accent px-8 py-3 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors">Abort</button>
         <button onClick={() => onSave(form as AppError)} className="btn-primary px-12 py-4 shadow-xl hover:scale-[1.02] active:scale-[0.98]" disabled={!form.description}>Log Vector</button>
      </div>
    </div>
  );
}
