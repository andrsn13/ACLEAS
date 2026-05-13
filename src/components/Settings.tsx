/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Profile, WMInLoad, LearnerType } from '../types';
import { Download, Upload, Trash2, Key, Info, RefreshCw } from 'lucide-react';

interface SettingsProps {
  profile: Profile;
  onUpdateProfile: (p: Profile) => void;
  onReset: () => void;
}

export default function Settings({ profile, onUpdateProfile, onReset }: SettingsProps) {
  const [apiKey, setApiKey] = useState(localStorage.getItem('acleas_apikey') || '');
  const [showKey, setShowKey] = useState(false);

  const saveKey = () => {
    localStorage.setItem('acleas_apikey', apiKey);
    alert('API Key Saved.');
  };

  const exportData = () => {
    const data: Record<string, any> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('acleas_')) {
        data[key] = JSON.parse(localStorage.getItem(key) || '');
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `acleas_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        Object.entries(data).forEach(([k, v]) => {
          localStorage.setItem(k, JSON.stringify(v));
        });
        window.location.reload();
      } catch (err) {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="bg-white p-8 rounded-xl border border-border shadow-sm flex justify-between items-end">
        <div>
          <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">System Control</div>
          <h1 className="text-4xl font-light text-accent">Configuration</h1>
          <p className="text-muted text-sm mt-1">Environment variables and local data persistence metrics.</p>
        </div>
        <div className="text-[10px] text-muted font-bold uppercase tracking-[0.2em]">v1.0.0 Stable</div>
      </div>

      {/* AI Key */}
      <section className="surface p-8 space-y-6">
        <div className="flex items-center gap-2 text-accent font-bold uppercase tracking-widest text-[10px]">
          <Key size={14} className="text-muted" /> Gemini API Integration
        </div>
        <div className="space-y-4">
           <div className="relative">
              <input 
                type={showKey ? 'text' : 'password'}
                className="input w-full p-4 font-mono text-sm pr-12 h-14"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="USER_API_KEY"
              />
              <button 
                onClick={() => setShowKey(!showKey)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-accent transition-colors"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
           </div>
           <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg text-xs text-muted leading-relaxed border border-gray-100">
              <Info className="flex-shrink-0 text-accent" size={14} />
              <span>Provision a standard Gemini API key via <strong>aistudio.google.com</strong>. ACLEAS utilizes the 2.0 Flash model. Cryptographic storage is limited to local browser context.</span>
           </div>
           <button onClick={saveKey} className="btn-primary w-full py-4 text-xs font-bold uppercase tracking-widest">Register Access Key</button>
        </div>
      </section>

      {/* Learner Profile */}
      <section className="surface p-8 space-y-8">
         <h2 className="text-sm font-bold text-accent uppercase tracking-widest border-b border-gray-50 pb-4">Behavioral Protocol</h2>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-6">
               <div>
                  <label className="label-form">Native Language (L1)</label>
                  <input 
                    type="text" 
                    className="input w-full py-3"
                    value={profile.l1}
                    onChange={e => onUpdateProfile({...profile, l1: e.target.value})}
                  />
               </div>
               <div>
                  <label className="label-form">Learner Track</label>
                  <div className="flex gap-6 mt-3">
                    {(['standard', 'heritage'] as LearnerType[]).map(t => (
                       <label key={t} className="flex items-center gap-3 cursor-pointer group">
                          <input type="radio" name="track" checked={profile.learnerType === t} onChange={() => onUpdateProfile({...profile, learnerType: t})} className="accent-accent w-4 h-4" />
                          <span className="text-sm font-medium text-muted group-hover:text-accent capitalize">{t}</span>
                       </label>
                    ))}
                  </div>
               </div>
            </div>
            <div className="space-y-6">
               <div>
                  <label className="label-form">Cognitive Load Strategy</label>
                  <div className="flex flex-col gap-4 mt-3">
                    {(['normal', 'reduced'] as WMInLoad[]).map(t => (
                       <label key={t} className="flex items-start gap-3 cursor-pointer group">
                          <input type="radio" name="wm" checked={profile.wmLoad === t} onChange={() => onUpdateProfile({...profile, wmLoad: t})} className="accent-accent w-4 h-4 mt-0.5" />
                          <div className="flex flex-col">
                             <span className="text-sm font-bold text-accent capitalize">{t} Mode</span>
                             <span className="text-[10px] text-muted tracking-tight leading-tight">{t === 'reduced' ? 'Caps SRS sessions at 20 cards per cycle.' : 'Unrestricted batch processing.'}</span>
                          </div>
                       </label>
                    ))}
                  </div>
               </div>
            </div>
         </div>
      </section>

      {/* Data Management */}
      <section className="surface p-8 space-y-8">
         <h2 className="text-sm font-bold text-accent uppercase tracking-widest border-b border-gray-50 pb-4">Recovery & Archival</h2>
         <div className="flex flex-col md:flex-row gap-6">
            <button onClick={exportData} className="btn-secondary flex-1 flex items-center justify-center gap-3 py-4 text-[10px] font-bold uppercase tracking-widest">
               <Download size={16} /> Generate Backup
            </button>
            <div className="flex-1 relative">
               <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={importData} accept=".json" />
               <button className="btn-secondary w-full flex items-center justify-center gap-3 py-4 text-[10px] font-bold uppercase tracking-widest">
                  <Upload size={16} /> Restore from Archive
               </button>
            </div>
         </div>

         <div className="pt-8 border-t border-gray-50 flex flex-col md:flex-row gap-6">
            <button onClick={() => confirm('Clear all data and restart onboarding?') && onReset()} className="btn-secondary text-red-600 border-red-100 hover:bg-red-50 flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-bold uppercase tracking-widest">
               <RefreshCw size={14} /> Soft Reset
            </button>
            <button 
               onClick={() => {
                 if (prompt('Type DELETE to confirm complete data destruction') === 'DELETE') {
                   localStorage.clear();
                   window.location.reload();
                 }
               }} 
               className="btn-danger flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-bold uppercase tracking-widest"
            >
               <Trash2 size={14} /> Wipe Infrastructure
            </button>
         </div>
      </section>

      <div className="text-center text-[9px] text-muted font-mono tracking-[0.3em] uppercase">
         ACLEAS Core Layer // End-to-End Encryption Placeholder // Local Persistent
      </div>
    </div>
  );
}
