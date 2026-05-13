/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Card, Session } from '../types';

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function getDueCards(cards: Card[]): Card[] {
  const today = getTodayISO();
  return cards.filter(c => c.due <= today);
}

export function getVFP(sessions: Session[], days = 7): number {
  const cutoff = addDays(getTodayISO(), -days);
  const recent = sessions.filter(s => s.date >= cutoff);
  const reviewed = recent.reduce((a, s) => a + s.cardsReviewed, 0);
  const forgotten = recent.reduce((a, s) => a + s.cardsForgotten, 0);
  if (reviewed === 0) return 0;
  return Math.round((forgotten / reviewed) * 100);
}

export function generateUUID(): string {
  return crypto.randomUUID ? crypto.randomUUID() :
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
}

// SM-2 variant algorithm
export function updateCard(card: Card, grade: number): Card {
  const today = getTodayISO();
  const newCard = { ...card };

  if (grade === 1) { // Again
    newCard.lapses += 1;
    newCard.interval = 1;
    newCard.easeFactor = Math.max(1.3, newCard.easeFactor - 0.2);
    newCard.phase = "learning";
  } else if (grade === 2) { // Hard
    newCard.interval = Math.max(1, Math.ceil(newCard.interval * 1.2));
    newCard.easeFactor = Math.max(1.3, newCard.easeFactor - 0.15);
  } else if (grade === 3) { // Good
    if (newCard.reps === 0) newCard.interval = 1;
    else if (newCard.reps === 1) newCard.interval = 3;
    else newCard.interval = Math.ceil(newCard.interval * newCard.easeFactor);
    newCard.phase = "review";
  } else if (grade === 4) { // Easy
    if (newCard.reps === 0) newCard.interval = 3;
    else if (newCard.reps === 1) newCard.interval = 7;
    else newCard.interval = Math.ceil(newCard.interval * newCard.easeFactor * 1.3);
    newCard.easeFactor = Math.min(2.5, newCard.easeFactor + 0.1);
    newCard.phase = "review";
  }

  // Equal-interval spacing for mature cards (> 60 days)
  if (newCard.interval > 60 && (grade === 3 || grade === 4)) {
    // Randomize ±5 days between 60-90
    newCard.interval = 60 + Math.floor(Math.random() * 31);
  }

  newCard.reps += 1;
  newCard.lastGrade = grade;
  newCard.lastReviewed = today;
  newCard.due = addDays(today, newCard.interval);
  newCard.stabilityScore = Math.min(1.0, newCard.interval / 30);

  return newCard;
}
