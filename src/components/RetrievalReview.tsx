/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, Construction, AppError, OperationType } from '../types';
import { getDueCards, updateCard, getTodayISO } from '../utils/srs';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Clock, CheckCircle2, ChevronRight, BookOpen } from 'lucide-react';

interface RetrievalReviewProps {
  cards: Card[];
  constructions: Construction[];
  onReviewComplete: (reviewed: number, forgotten: number, updatedCards: Card[]) => void;
  onLogError: (error: AppError) => void;
}

export default function RetrievalReview({ cards, constructions, onReviewComplete, onLogError }: RetrievalReviewProps) {
  const dueQueue = useMemo(() => {
    const due = getDueCards(cards);
    // Interleaving: shuffle but try to avoid consecutive types
    // Simplified shuffle with sort
    return due.sort((a, b) => {
        const cA = constructions.find(cx => cx.id === a.constructionId);
        const cB = constructions.find(cx => cx.id === b.constructionId);
        if (a.lapses !== b.lapses) return b.lapses - a.lapses; // Lapses first
        return Math.random() - 0.5;
    });
  }, [cards, constructions]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [sessionResults, setSessionResults] = useState<{reviewed: number, forgotten: number, updated: Card[]}>({
    reviewed: 0,
    forgotten: 0,
    updated: []
  });
  const [showSummary, setShowSummary] = useState(false);
  const [timer, setTimer] = useState(10);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const currentCard = dueQueue[currentIndex];
  const currentConstruction = currentCard ? constructions.find(c => c.id === currentCard.constructionId) : null;

  // Time-pressure indicator logic (reps >= 3)
  useEffect(() => {
    if (showBack && currentCard && currentCard.reps >= 3 && !showSummary) {
      setTimer(10);
      timerIntervalRef.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) {
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            handleGrade(2); // Auto-grade as 2 (Hard) if time expires
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => { if (timerIntervalRef.current) clearInterval(timerIntervalRef.current); };
  }, [showBack, currentIndex, showSummary]);

  const handleGrade = (grade: number) => {
    if (!currentCard) return;
    
    const updated = updateCard(currentCard, grade);
    setSessionResults(prev => ({
      reviewed: prev.reviewed + 1,
      forgotten: prev.forgotten + (grade === 1 ? 1 : 0),
      updated: [...prev.updated, updated]
    }));

    if (grade === 1) {
       // Micro-prompt for error logging (simplified for now)
       const error: AppError = {
         id: crypto.randomUUID(),
         date: new Date().toISOString(),
         type: 'A',
         description: `SRS Lapse: ${currentConstruction?.construction}`,
         constructionId: currentCard.constructionId,
         context: 'Automated logging via Retrieval Review failure.',
         repairAction: 'Increase retrieval frequency. Review card daily.',
         resolved: false
       };
       onLogError(error);
    }

    if (currentIndex + 1 < dueQueue.length) {
      setCurrentIndex(currentIndex + 1);
      setShowBack(false);
    } else {
      setShowSummary(true);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (!showBack) {
        if (e.code === 'Space') {
          e.preventDefault();
          setShowBack(true);
        }
      } else {
        switch (e.key) {
          case '1': handleGrade(1); break;
          case '2': handleGrade(2); break;
          case '3': handleGrade(3); break;
          case '4': handleGrade(4); break;
          case ' ': e.preventDefault(); break;
        }
      }
    };
    
    if (!showSummary && dueQueue.length > 0) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showBack, showSummary, dueQueue.length, currentCard, currentIndex, currentConstruction]);

  const handleFinish = () => {
    onReviewComplete(sessionResults.reviewed, sessionResults.forgotten, sessionResults.updated);
  };

  if (dueQueue.length === 0 || showSummary) {
    return (
      <div className="max-w-xl mx-auto space-y-8 pt-12 pb-20">
        <div className="bg-white p-12 rounded-xl border border-border shadow-sm text-center">
          <div className="w-16 h-16 bg-accent/5 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 size={32} className="text-accent" />
          </div>
          <h2 className="text-2xl font-light text-accent uppercase tracking-[0.2em] mb-2">Cycle Consolidated</h2>
          <p className="text-muted text-sm mb-10">Long-term retrieval parameters updated in standard memory store.</p>
          
          <div className="grid grid-cols-2 gap-6 mb-12">
            <div className="bg-gray-50 border border-gray-100 p-6 rounded-lg">
              <div className="text-3xl font-light text-accent mb-1">{sessionResults.reviewed}</div>
              <div className="text-[10px] text-muted font-bold uppercase tracking-widest">Proceduralized</div>
            </div>
            <div className="bg-gray-50 border border-gray-100 p-6 rounded-lg">
              <div className="text-3xl font-light text-red-500 mb-1">{sessionResults.forgotten}</div>
              <div className="text-[10px] text-muted font-bold uppercase tracking-widest">Lapsed</div>
            </div>
          </div>

          {sessionResults.reviewed > 0 && sessionResults.forgotten / sessionResults.reviewed < 0.2 && (
             <motion.div 
               animate={{ opacity: [0.5, 1, 0.5] }}
               transition={{ duration: 3, repeat: Infinity }}
               className="p-4 bg-accent/5 border border-accent/10 rounded-md text-accent text-[10px] font-bold uppercase tracking-widest mb-10"
             >
               Efficiency Threshold Satisfied
             </motion.div>
          )}
          
          <button onClick={handleFinish} className="btn-primary w-full py-4 text-xs font-bold uppercase tracking-widest">Return to Dashboard</button>
        </div>
      </div>
    );
  }

  const promptSituation = () => {
    if (!currentConstruction) return "";
    return `${currentConstruction.function}. (Context: ${currentConstruction.example.split('.')[0]}...)`;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 flex flex-col min-h-[650px] pb-20">
      <div className="flex justify-between items-center bg-white px-6 py-4 rounded-lg border border-border shadow-sm">
        <div className="text-[10px] font-bold text-muted uppercase tracking-widest">
           Batch Progress: <span className="text-accent ml-1">{currentIndex + 1} / {dueQueue.length}</span>
        </div>
        <div className="text-[10px] font-bold text-accent uppercase tracking-widest px-2 py-1 bg-gray-100 rounded">
          {currentConstruction?.type}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div 
          key={currentIndex + (showBack ? 'back' : 'front')}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          className="flex-1 bg-white border border-border rounded-xl shadow-sm flex flex-col overflow-hidden relative"
        >
          {/* Front */}
          <div className="flex-1 p-12 flex flex-col justify-center text-center">
            {!showBack ? (
              <div className="space-y-10">
                <div className="text-[10px] uppercase font-bold tracking-[0.25em] text-muted border-b border-gray-50 pb-6">Semantic Trigger</div>
                <div className="text-3xl font-light text-accent leading-relaxed tracking-tight">
                  {promptSituation()}
                </div>
                {currentConstruction?.l1InterferenceFlag && (
                   <div className="max-w-xs mx-auto p-4 bg-red-50/50 border border-red-100 rounded text-red-600 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
                     <AlertTriangle size={12} className="inline mr-2 mb-0.5" />
                     Negative Transfer Constraint: {currentConstruction.morphCueHighlight}
                   </div>
                )}
                <div className="pt-10">
                  <button 
                     onClick={() => setShowBack(true)}
                     className="btn-primary px-16 py-5 text-xs font-bold tracking-[0.3em] uppercase transition-transform hover:scale-105 active:scale-95"
                  >Execute Retrieval</button>
                </div>
              </div>
            ) : (
              /* Back */
              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="text-[10px] uppercase font-bold tracking-[0.25em] text-muted border-b border-gray-50 pb-6">Grammatical Target</div>
                <div className="text-5xl font-light text-accent tracking-tighter">
                  {currentConstruction?.construction}
                </div>
                <div className="space-y-8 pt-6">
                  <div className="text-sm text-muted italic px-12 leading-relaxed">"{currentConstruction?.example}"</div>
                  <div className="space-y-3">
                    <div className="text-[9px] text-muted font-bold uppercase tracking-[0.2em]">Personalized Context</div>
                    <div className="text-lg text-accent leading-relaxed">"{currentConstruction?.personalSentence}"</div>
                  </div>
                </div>
                {currentConstruction?.gestureNote && (
                  <div className="text-[9px] uppercase font-bold text-muted bg-gray-50 px-4 py-2 rounded-full border border-gray-100">
                    Physical Anchor: {currentConstruction.gestureNote}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Time-Pressure Bar */}
          {showBack && currentCard.reps >= 3 && (
            <div className="h-1 bg-gray-50 w-full">
              <motion.div 
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{ duration: 10, ease: 'linear' }}
                className="h-full bg-accent/40"
              />
            </div>
          )}

          {/* Grading Buttons */}
          {showBack && (
            <div className="grid grid-cols-4 border-t border-border h-24">
              <GradeBtn onClick={() => handleGrade(1)} label="Lapse" color="hover:bg-red-50 text-red-500" sub="Retry" />
              <GradeBtn onClick={() => handleGrade(2)} label="Effort" color="hover:bg-amber-50 text-amber-600" sub="Strained" />
              <GradeBtn onClick={() => handleGrade(3)} label="Fluent" color="hover:bg-emerald-50 text-emerald-600" sub="Resolved" />
              <GradeBtn onClick={() => handleGrade(4)} label="Native" color="hover:bg-blue-50 text-blue-600" sub="Implicit" />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function GradeBtn({ onClick, label, color, sub }: { onClick: () => void, label: string, color: string, sub: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center justify-center border-r border-border last:border-r-0 transition-all group ${color}`}
    >
      <div className="font-bold text-sm uppercase tracking-widest mb-1">{label}</div>
      <div className="text-[8px] uppercase tracking-[0.2em] font-medium opacity-50 group-hover:opacity-100 transition-opacity">{sub}</div>
    </button>
  );
}
