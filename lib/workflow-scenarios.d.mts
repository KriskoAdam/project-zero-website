export type WorkflowOS = 'windows' | 'macos' | 'linux';
export type WorkflowAI = 'opencode' | 'claude' | 'codex';
export type WorkflowSource = 'own' | 'freellmapi';
export type WorkflowFreeMethod = 'desktop' | 'docker';
export type WorkflowRedRoute = 'native' | 'docker' | 'none';
export interface WorkflowScenarioInput { os?: string | null; variant?: string | null; ai?: string | null; source?: string | null; freeMethod?: string | null; redRoute?: string | null; }
export interface WorkflowStep { id: string; code: string; links: [string, string][]; advanced: string; }
export interface WorkflowScenario {
  os: WorkflowOS; variant: string; ai: WorkflowAI; source: WorkflowSource;
  freeMethod: WorkflowFreeMethod; redRoute: WorkflowRedRoute;
  port: number; base: string; terminal: string; aiName: string;
  needsDocker: boolean; needsNode: boolean; steps: WorkflowStep[]; summary: string[];
}
export interface NormalizedScenario { os: WorkflowOS; variant: string; ai: WorkflowAI; source: WorkflowSource; freeMethod: WorkflowFreeMethod; redRoute: WorkflowRedRoute; }
export function normalizeScenario(input?: WorkflowScenarioInput): NormalizedScenario;
export function scenarioFromSearch(search: string): NormalizedScenario;
export function scenarioSearch(s: WorkflowScenarioInput): string;
export function buildScenario(input?: WorkflowScenarioInput): WorkflowScenario;
