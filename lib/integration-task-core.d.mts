import type { ResearchTask } from './tasks';

export function secureTokenEqual(candidate: string, expected: string): boolean;
export function createTaskCandidate(
  input: unknown,
  currentCount: number,
):
  | { ok: true; task: unknown }
  | { ok: false; status: number; code: string };
export function appendTask(
  tasks: ResearchTask[],
  candidate: ResearchTask,
):
  | { ok: true; tasks: ResearchTask[] }
  | { ok: false; status: number; code: string };
export function removeTask(
  tasks: ResearchTask[],
  id: string,
  claim: unknown,
  submission: unknown,
):
  | { ok: true; tasks: ResearchTask[] }
  | { ok: false; status: number; code: string };
