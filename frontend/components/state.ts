// Lightweight in-memory store for the descent flow answers.
// (Persistence not required for MVP; module-level singleton survives navigation.)

import type { ClusterId } from "./questions";

export type Answer = {
  qid: string;
  value: string;          // raw value (text, option id, slider value as string)
  cluster?: ClusterId;    // for choice questions
};

let _state: { answers: Record<string, Answer>; xp: number } = {
  answers: {},
  xp: 0,
};

export function setAnswer(a: Answer) {
  _state.answers[a.qid] = a;
}

export function getAnswer(qid: string): Answer | undefined {
  return _state.answers[qid];
}

export function getAllAnswers(): Answer[] {
  return Object.values(_state.answers);
}

export function addXP(n: number) {
  _state.xp += n;
}

export function getXP(): number {
  return _state.xp;
}

export function resetState() {
  _state = { answers: {}, xp: 0 };
}
