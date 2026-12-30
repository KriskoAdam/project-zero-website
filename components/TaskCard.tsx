'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  FileText,
  Flame,
  Languages,
  Layers,
  Lock,
  Network,
  Nfc,
  Square,
} from 'lucide-react';
import { CopyPromptButton } from '@/components/CopyPromptButton';
import { TaskClaim } from '@/components/TaskClaim';
import { TaskUpload, type TaskSubmission } from '@/components/TaskUpload';
import type { Locale } from '@/lib/content';
import type { ResearchTask, TaskIcon, TasksUi } from '@/lib/tasks';

const icons: Record<TaskIcon, typeof Network> = {
  network: Network,
  lock: Lock,
  certificate: FileCheck2,
  layers: Layers,
  ipc: ArrowLeftRight,
  nfc: Nfc,
  i18n: Languages,
};

interface Props {
  task: ResearchTask;
  locale: Locale;
  ui: TasksUi;
}

/**
 * One research task card. A task counts as done when it is marked
 * done in lib/tasks.ts OR a report was uploaded for it (shared
 * submission state from /api/tasks/upload, visible to everyone).
 */
export function TaskCard({ task, locale, ui }: Props) {
  const [submission, setSubmission] = useState<TaskSubmission | null>(null);
  const Icon = icons[task.icon] ?? Network;
  const text = task.text[locale]??task.text?.en??{description:'',checklist:[]};
  const done = task.status === 'done' || submission !== null;

  useEffect(() => {
    fetch('/api/tasks/upload')
      .then((r) => r.json())
      .then((data: { submissions?: Record<string, TaskSubmission> }) => {
        if (data.submissions?.[task.id]) {
          setSubmission(data.submissions[task.id]);
        }
      })
      .catch(() => undefined);
  }, [task.id]);

  return (
    <article
      className={`task-card${done ? ' is-done' : ''}`}
      style={{ '--task-color': task.color } as CSSProperties}
    >
      <div className="task-card-top">
        <span className="task-badge">
          {ui.task} {task.number}
        </span>
        {task.reviewed ? (
          <span className="task-priority" style={{ color: '#22c55e', fontWeight: 800 }}>
            ✓ {ui.reviewed}
          </span>
        ) : (
          <span className="task-priority">
            {task.priority === 'high' ? (
              <Flame size={14} />
            ) : (
              <BarChart3 size={14} />
            )}
            {ui.priority}: {ui[task.priority] ?? task.priority}
          </span>
        )}
      </div>
      <div className="task-head">
        <span className="task-icon">
          <Icon size={30} strokeWidth={1.7} />
        </span>
        <div>
          <h2>{task.title}</h2>
          <p>{text.description}</p>
        </div>
      </div>
      <span className={`task-status status-${done ? 'done' : task.status}`}>
        {done ? (
          <CheckCircle2 size={13} />
        ) : (
          <span className="task-status-dot" />
        )}
        {done ? ui.status.done : (ui.status[task.status] ?? task.status)}
        {submission && (
          <span className="task-status-by">
            · {submission.by}
            {submission.at
              ? ` · ${new Date(submission.at).toLocaleDateString(locale)}`
              : ''}
          </span>
        )}
      </span>
      <ul className="task-checklist">
        {(text.checklist ?? []).map((item) => (
          <li key={item}>
            {done ? <CheckCircle2 size={15} /> : <Square size={15} />}
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <div className="task-output">
        <FileText size={15} />
        <span>
          {ui.output}: <code>{task.output}</code>
        </span>
      </div>
      <TaskClaim
        taskId={task.id}
        initialAssignee={task.assignee}
        labels={{
          free: ui.free,
          taken: ui.taken,
          claim: ui.claim,
          release: ui.release,
          yourName: ui.yourName,
        }}
      />
      <TaskUpload
        taskId={task.id}
        submission={submission}
        onSubmitted={setSubmission}
        onDeleted={() => setSubmission(null)}
        labels={{
          yourName: ui.yourName,
          uploadTitle: ui.uploadTitle,
          uploadHint: ui.uploadHint,
          dropHere: ui.dropHere,
          chooseFile: ui.chooseFile,
          chooseFolder: ui.chooseFolder,
          selectedFiles: ui.selectedFiles,
          clearFiles: ui.clearFiles,
          submitReport: ui.submitReport,
          uploading: ui.uploading,
          thankYou: ui.thankYou,
          uploadError: ui.uploadError,
          uploadNotConfigured: ui.uploadNotConfigured,
          fileTooLarge: ui.fileTooLarge,
          badFileType: ui.badFileType,
          submitted: ui.submitted,
          viewReport: ui.viewReport,
        }}
      />
      <CopyPromptButton
        prompt={task.prompt}
        label={ui.copyPrompt}
        copiedLabel={ui.copied}
      />
    </article>
  );
}
