/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Construction } from '../types';
import { Plus, Search, Edit2, Trash2, X, Info, ExternalLink, AlertCircle } from 'lucide-react';

interface ConstructionJournalProps {
  constructions: Construction[];
  onAdd: (c: Construction) => void;
  onUpdate: (c: Construction) => void;
  onDelete: (id: string) => void;
}

const TYPES = ['grammar', 'discourse', 'vocabulary', 'pronunciation'];

export default function ConstructionJournal({ constructions, onAdd, onUpdate, onDelete }: ConstructionJournalProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const filtered = constructions.filter(c => {
    const matchesSearch = c.construction.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.function.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === '' || c.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const todayCount = constructions.filter(c => c.addedAt && c.addedAt.startsWith(new Date().toISOString().split('T')[0])).length;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-end bg-white p-8 rounded-xl border border-border shadow-sm">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">Lexical Archive</div>
          <h1 className="text-4xl font-light text-accent">Construction Journal</h1>
          <p className="text-muted text-sm mt-1">Multi-word semantic frames indexed for proceduralization.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)} 
          className="btn-primary flex items-center gap-2 py-3 px-6"
        >
          <Plus size={18} /> Add Entry
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
          <input 
            type="text" 
            placeholder="Query constructions or functions..." 
            className="input w-full pl-12 py-3"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="input h-[46px] w-full md:w-48"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
        <div className="bg-white border border-border px-6 py-3 rounded-md flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted">
          <span>Inflow Rate:</span>
          <span className={`font-mono text-xs ${todayCount > 15 ? 'text-danger' : 'text-accent'}`}>{todayCount}/15</span>
        </div>
      </div>

      {isAdding || editingId ? (
        <ConstructionForm 
          initial={constructions.find(c => c.id === editingId)}
          onCancel={() => { setIsAdding(false); setEditingId(null); }}
          onSave={(c) => {
            if (editingId) onUpdate(c);
            else onAdd(c);
            setIsAdding(false);
            setEditingId(null);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.length === 0 ? (
            <div className="col-span-full bg-white border border-border border-dashed p-16 rounded-xl text-center text-muted italic">
              No matching semantic frames found in archive.
            </div>
          ) : (
            filtered.map(c => (
              <div key={c.id} className="surface p-6 hover:shadow-md transition-all group flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded bg-gray-50 border border-gray-100 ${
                    c.type === 'grammar' ? 'text-blue-600' :
                    c.type === 'discourse' ? 'text-purple-600' :
                    c.type === 'vocabulary' ? 'text-emerald-600' :
                    'text-amber-600'
                  }`}>
                    {c.type}
                  </span>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setEditingId(c.id)} className="p-1 hover:text-accent transition-colors"><Edit2 size={14} /></button>
                    <button onClick={() => confirm('Delete this construction and linked card?') && onDelete(c.id)} className="p-1 hover:text-danger transition-colors"><Trash2 size={14} /></button>
                  </div>
                </div>
                <h3 className="text-xl font-medium text-accent mb-2">{c.construction}</h3>
                <p className="text-sm text-gray-500 mb-6 flex-1">{c.function}</p>
                <div className="space-y-3 pt-4 border-t border-gray-50">
                  <div className="text-xs italic text-muted leading-relaxed">"{c.example}"</div>
                  <div className="text-xs text-accent font-medium bg-gray-50 p-2 rounded leading-relaxed border-l-2 border-accent">Mine: "{c.personalSentence}"</div>
                </div>
                {c.l1InterferenceFlag && (
                   <div className="mt-4 pt-4 border-t border-gray-50 text-[10px] font-bold text-danger flex items-center gap-1 uppercase tracking-widest">
                     <AlertCircle size={10} /> L1 Interference Constraint
                   </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function ConstructionForm({ initial, onSave, onCancel }: { initial?: Construction, onSave: (c: Construction) => void, onCancel: () => void }) {
  const [form, setForm] = useState<Construction>(initial || {
    id: crypto.randomUUID(),
    construction: '',
    function: '',
    example: '',
    variation: '',
    personalSentence: '',
    l1Translation: '',
    gestureNote: '',
    imageUrl: '',
    l1InterferenceFlag: false,
    explicitRule: '',
    morphCueHighlight: '',
    type: 'grammar',
    addedAt: new Date().toISOString(),
    source: ''
  });

  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.construction.trim()) return setError('Construction text is required');
    if (!form.personalSentence.trim()) return setError('Personal sentence is mandatory for encoding');
    
    // Check for single word (reject as per spec)
    if (!form.construction.trim().includes(' ') && form.type !== 'vocabulary') {
        setError('Single words are not constructions. Add context (e.g., "despite the fact that...").');
        return;
    }

    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="surface p-8 space-y-6">
      <div className="flex justify-between items-center border-b border-border pb-4 mb-4">
        <h2 className="text-xl font-mono font-bold text-accent">{initial ? 'Edit Construction' : 'Add Construction'}</h2>
        <button type="button" onClick={onCancel} className="p-2 hover:bg-white/5 rounded-full"><X size={20} /></button>
      </div>

      {error && (
        <div className="p-3 bg-danger/10 border border-danger/20 text-danger text-sm rounded flex items-center gap-2">
           <AlertCircle size={16} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="label-form">Construction (Frame, not single word)</label>
            <input 
              type="text" 
              className="input w-full" 
              value={form.construction} 
              onChange={e => setForm({...form, construction: e.target.value})}
              placeholder="e.g. I should've..."
            />
          </div>
          <div>
            <label className="label-form">Function/Meaning</label>
            <input 
              type="text" 
              className="input w-full" 
              value={form.function} 
              onChange={e => setForm({...form, function: e.target.value})}
              placeholder="e.g. Expressing regret"
            />
          </div>
          <div>
            <label className="label-form">Example Sentence (from source)</label>
            <textarea 
              className="input w-full h-20 text-sm" 
              value={form.example} 
              onChange={e => setForm({...form, example: e.target.value})}
              placeholder="I should've called earlier."
            />
          </div>
          <div>
            <label className="label-form">Variation</label>
            <textarea 
              className="input w-full h-20 text-sm" 
              value={form.variation} 
              onChange={e => setForm({...form, variation: e.target.value})}
              placeholder="She should've waited."
            />
          </div>
          <div>
             <label className="label-form">Personal Sentence (Mandatory)</label>
             <textarea 
               className="input w-full h-20 text-sm border-accent/20" 
               value={form.personalSentence} 
               onChange={e => setForm({...form, personalSentence: e.target.value})}
               placeholder="I should've studied more last night."
             />
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-form">Type</label>
              <select className="input w-full" value={form.type} onChange={e => setForm({...form, type: e.target.value as any})}>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label-form">Source</label>
              <input type="text" className="input w-full" value={form.source} onChange={e => setForm({...form, source: e.target.value})} placeholder="e.g. Podcast" />
            </div>
          </div>
          <div>
            <label className="label-form">Morphological Cue to Highlight</label>
            <input type="text" className="input w-full" value={form.morphCueHighlight} onChange={e => setForm({...form, morphCueHighlight: e.target.value})} placeholder="e.g. -ed, have been" />
          </div>
          <div>
            <label className="label-form">L1 Translation (Optional Scaffold)</label>
            <input type="text" className="input w-full" value={form.l1Translation} onChange={e => setForm({...form, l1Translation: e.target.value})} />
          </div>
          <div>
             <label className="label-form">Image URL (Optional Visual)</label>
             <input type="text" className="input w-full" value={form.imageUrl} onChange={e => setForm({...form, imageUrl: e.target.value})} />
          </div>
          <div>
             <label className="label-form">Gesture Note (Physical Memory)</label>
             <input type="text" className="input w-full" value={form.gestureNote} onChange={e => setForm({...form, gestureNote: e.target.value})} />
          </div>
          <div className="pt-2">
             <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.l1InterferenceFlag} onChange={e => setForm({...form, l1InterferenceFlag: e.target.checked})} className="accent-danger" />
                <span className="text-xs font-bold text-danger uppercase tracking-wider">My L1 blocks this feature</span>
             </label>
          </div>
        </div>
      </div>

      <div className="pt-6 border-t border-border flex justify-end gap-4">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" className="btn-primary">Save Construction</button>
      </div>
    </form>
  );
}

import { AlertCircle as AlertCircleIcon } from 'lucide-react';
