import type { ResearchTask } from './tasks';

export const TASK_ICONS: string[];
export const TASK_STATUSES: string[];
export const TASK_PRIORITIES: string[];
export const MAX_TASKS: number;

export function validateTasks(
  input: unknown,
  options?: { locales?: readonly string[]; strict?: boolean },
): { tasks: ResearchTask[]; errors: string[] };
