/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Profile, AppError, AIConversationLog, AIConversationMode } from '../types';
import { callGeminiStream, callGeminiStructured } from '../lib/gemini';
import { Type } from '@google/genai';
import { Send, Square, MessageSquare, Microscope, Info, AlertTriangle, Star, CheckCircle, Zap } from 'lucide-react';

interface AIConversationProps {
  profile: Profile;
  errors: AppError[];
  onLogConversation: (log: AIConversationLog) => void;
}

export default function AIConversation({ profile, errors, onLogConversation }: AIConversationProps) {
  const [apiKey, setApiKey] = useState(localStorage.getItem('acleas_apikey') || '');
  const [mode, setMode] = useState<AIConversationMode>('conversation');
  const [topic, setTopic] = useState('Daily Life');
  const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<any>(null);
  const [startTime, setStartTime] = useState<number | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const startConversation = async () => {
    setMessages([]);
    setFeedback(null);
    setStartTime(Date.now());
    
    let systemPrompt = '';
    if (mode === 'drill') {
       const topErrors = errors.slice(-5).map(e => e.description).join(', ');
       systemPrompt = `You are an English language drill instructor. The user is a ${profile.l1} speaker learning English. Your role: present grammar and construction drills. After each user response, immediately provide corrective feedback if there is any error. Be concise, precise, and direct. Focus on: ${topErrors || 'General fluency and common frames'}. Keep corrections brief (one sentence). Then present the next drill prompt. Start by presenting a drill.`;
    } else {
       systemPrompt = `You are a natural English conversation partner. The user is a ${profile.l1} speaker practicing English. Your role: have a genuine, flowing conversation on the chosen topic. Topic: ${topic}. RULES: 1. Do NOT correct grammar errors mid-conversation. Maintain conversational flow. 2. When the user's meaning is unclear, respond with a natural clarification request. Do NOT say "That was grammatically incorrect." 3. Maintain native speed and natural phrasing. Do not oversimplify. 4. If user pauses, ask a follow-up. 5. After conversation ends, you will provide a feedback summary NOT during conversation.`;
    }

    setLoading(true);
    try {
      setMessages([{ role: 'model', text: '' }]);
      const stream = await callGeminiStream(systemPrompt, [{ role: 'user', text: "Hello, let's start." }], apiKey);
      for await (const chunk of stream) {
        setMessages(prev => {
          const m = [...prev];
          m[0].text += chunk.text || '';
          return m;
        });
      }
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : 'Error calling AI');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const newMessages = [...messages, { role: 'user' as const, text: input }];
    setMessages([...newMessages, { role: 'model', text: '' }]);
    setInput('');
    setLoading(true);
    
    let systemPrompt = '';
    if (mode === 'drill') {
       systemPrompt = `You are an English language drill instructor. Focus on corrective feedback and immediate drills.`;
    } else {
       systemPrompt = `Natural English conversation about ${topic}. No mid-convo corrections.`;
    }

    try {
      const stream = await callGeminiStream(systemPrompt, newMessages, apiKey);
      for await (const chunk of stream) {
        setMessages(prev => {
          const m = [...prev];
          m[m.length - 1].text += chunk.text || '';
          return m;
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const endConversation = async () => {
    if (!startTime) return;
    const duration = Math.ceil((Date.now() - startTime) / 60000);
    
    if (mode === 'conversation' && messages.length > 2) {
       setLoading(true);
       const transcript = messages.map(m => `${m.role}: ${m.text}`).join('\n');
       const feedbackPrompt = `Analyze this transcript:\nTranscript:\n${transcript}`;
       
       const schema = {
         type: Type.OBJECT,
         properties: {
           strengths: {
             type: Type.ARRAY,
             items: { type: Type.STRING },
             description: "1-2 sentences highlighting what the user did well."
           },
           errors: {
             type: Type.ARRAY,
             items: { type: Type.STRING },
             description: "Identify the top 1-3 grammatical or phrasing errors made by the user."
           },
           flashcardSuggestions: {
             type: Type.ARRAY,
             items: { type: Type.STRING },
             description: "Suggest 1-2 native phrasing examples they should add to their flashcards."
           }
         },
         required: ["strengths", "errors", "flashcardSuggestions"]
       };

       try {
         const fbRaw = await callGeminiStructured("Summarize language feedback in JSON format.", [{ role: 'user', text: feedbackPrompt }], apiKey, schema);
         const fb = JSON.parse(fbRaw || '{}');
         setFeedback(fb);
         const log: AIConversationLog = {
           id: crypto.randomUUID(),
           date: new Date().toISOString(),
           mode,
           topic,
           transcript: messages,
           durationMinutes: duration,
           delayedFeedback: fbRaw
         };
         onLogConversation(log);
       } catch (e) {
         console.error(e);
       } finally {
         setLoading(false);
       }
    } else if (messages.length > 0) {
      const log: AIConversationLog = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        mode,
        topic,
        transcript: messages,
        durationMinutes: duration,
        delayedFeedback: ''
      };
      onLogConversation(log);
    }
    
    setStartTime(null);
  };


  if (!apiKey) {
    return (
      <div className="surface p-12 text-center max-w-md mx-auto space-y-4">
        <AlertTriangle className="text-amber-500 mx-auto" size={48} />
        <h2 className="text-xl font-bold">API Key Required</h2>
        <p className="text-white/50 text-sm">To use the AI Conversation partner, you must provide a Gemini API key in Settings.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-160px)] flex flex-col gap-6 pb-20">
      {/* Configuration Header */}
      {!startTime ? (
        <div className="bg-white p-10 rounded-xl border border-border shadow-sm space-y-10">
          <div className="flex justify-between items-end">
             <div>
               <div className="inline-block px-2 py-1 bg-gray-100 text-accent text-[10px] font-bold uppercase rounded mb-3 tracking-wide">AI Interaction</div>
               <h1 className="text-4xl font-light text-accent">Linguistic Uplink</h1>
               <p className="text-muted text-sm mt-1">High-frequency natural language processing and repair analysis.</p>
             </div>
             <div className="text-[10px] text-muted font-bold uppercase tracking-[0.2em] font-mono">Neural Nexus 2.0</div>
          </div>

          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1 space-y-4">
              <label className="label-form">Interaction Protocol</label>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setMode('conversation')} className={`flex items-center justify-center gap-2 py-4 rounded-lg border-2 transition-all text-xs font-bold uppercase tracking-widest ${mode === 'conversation' ? 'border-accent text-accent bg-accent/5 shadow-inner' : 'border-gray-100 text-muted hover:border-gray-200'}`}>
                  <MessageSquare size={16} /> Conversation
                </button>
                <button onClick={() => setMode('drill')} className={`flex items-center justify-center gap-2 py-4 rounded-lg border-2 transition-all text-xs font-bold uppercase tracking-widest ${mode === 'drill' ? 'border-accent text-accent bg-accent/5 shadow-inner' : 'border-gray-100 text-muted hover:border-gray-200'}`}>
                  <Microscope size={16} /> Repair Drill
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-4">
              <label className="label-form">Subject Matter Selection</label>
              <select className="input w-full p-4 h-[52px]" value={topic} onChange={e => setTopic(e.target.value)}>
                <option>Daily Life & Routine</option>
                <option>Global Affairs</option>
                <option>Analytical Argumentation</option>
                <option>Narrative Arcs</option>
                <option>Technical Exposition</option>
                <option>Dialectical Debate</option>
              </select>
            </div>
          </div>
          <button onClick={startConversation} className="btn-primary w-full py-5 text-xs font-bold uppercase tracking-[0.3em] shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-transform">Initialize Neural Exchange</button>
        </div>
      ) : (
        /* Active Chat Header */
        <div className="bg-white p-6 rounded-xl border border-border shadow-md flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
             <div className="relative">
                <div className="w-3 h-3 bg-accent rounded-full animate-pulse" />
                <div className="absolute inset-0 bg-accent rounded-full animate-ping opacity-25" />
             </div>
             <span className="font-bold text-[10px] text-accent uppercase tracking-[0.2em]">{mode} Active — {topic}</span>
          </div>
          <button onClick={endConversation} className="bg-red-50 text-red-600 border border-red-100 hover:bg-red-100 px-6 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors flex items-center gap-2">
            <Square size={12} fill="currentColor" /> Terminate Stream
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 bg-white border border-border rounded-xl p-8 overflow-y-auto space-y-8 scrollbar-hide shadow-inner">
        {messages.length === 0 && !feedback && (
          <div className="h-full flex flex-col items-center justify-center text-muted text-center space-y-6 opacity-30">
             <MessageSquare size={64} strokeWidth={1} />
             <p className="max-w-xs text-xs font-bold uppercase tracking-[0.2em]">Ready for Synchronous Output</p>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] p-5 rounded-2xl text-sm leading-relaxed ${
              m.role === 'user' ? 'bg-accent text-white shadow-lg rounded-tr-none' : 'bg-gray-100 text-accent rounded-tl-none border border-gray-200'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-50 border border-gray-100 p-4 rounded-full flex items-center gap-3 px-6 shadow-sm">
              <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                <div className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-1.5 h-1.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
              <span className="text-[8px] font-bold uppercase tracking-widest text-muted">Processing</span>
            </div>
          </div>
        )}

        {feedback && (
           <div className="mt-12 border-t border-gray-50 pt-10 animate-in slide-in-from-bottom-4 duration-1000 space-y-4">
              <div className="flex items-center gap-3 text-accent font-bold text-[10px] uppercase tracking-[0.3em] mb-6">
                <Info size={16} /> Analysis Report
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {/* Strengths */}
                 <div className="bg-green-50 border border-green-100 p-6 rounded-xl shadow-sm">
                    <h3 className="text-green-800 font-bold text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2"><CheckCircle size={14} /> Strengths</h3>
                    <ul className="list-disc pl-4 space-y-2 text-sm text-green-700/80">
                      {feedback.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                 </div>
                 {/* Errors */}
                 <div className="bg-red-50 border border-red-100 p-6 rounded-xl shadow-sm">
                    <h3 className="text-red-800 font-bold text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2"><AlertTriangle size={14} /> Errors to Fix</h3>
                    <ul className="list-disc pl-4 space-y-2 text-sm text-red-700/80">
                      {feedback.errors?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                 </div>
                 {/* Flashcards */}
                 <div className="bg-blue-50 border border-blue-100 p-6 rounded-xl shadow-sm">
                    <h3 className="text-blue-800 font-bold text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2"><Star size={14} /> Flashcard Ideas</h3>
                    <ul className="list-disc pl-4 space-y-2 text-sm text-blue-700/80">
                      {feedback.flashcardSuggestions?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                    </ul>
                 </div>
              </div>
           </div>
        )}
      </div>

      {/* Input Area */}
      {startTime && (
        <div className="shrink-0 flex gap-4 animate-in slide-in-from-bottom-2">
          <input 
            className="input flex-1 p-5 text-sm shadow-lg border-gray-100 focus:border-accent" 
            value={input} 
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Construct your response..."
            disabled={loading}
          />
          <button 
            disabled={loading || !input.trim()}
            onClick={handleSend}
            className="btn-primary w-20 flex items-center justify-center p-0 shadow-lg hover:scale-105 active:scale-95 transition-transform"
          >
            <Send size={20} />
          </button>
        </div>
      )}
    </div>
  );
}
