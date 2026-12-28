'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FolderUp,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

export interface TaskUploadLabels {
  yourName: string;
  uploadTitle: string;
  uploadHint: string;
  dropHere: string;
  chooseFile: string;
  chooseFolder: string;
  selectedFiles: string;
  clearFiles: string;
  submitReport: string;
  uploading: string;
  thankYou: string;
  uploadError: string;
  uploadNotConfigured: string;
  fileTooLarge: string;
  badFileType: string;
  submitted: string;
  viewReport: string;
}

export interface TaskSubmission {
  by: string;
  path: string;
  url: string;
  at: string;
  files?: number;
  completed?: boolean;
}

interface Props {
  taskId: string;
  labels: TaskUploadLabels;
  submission: TaskSubmission | null;
  onSubmitted: (submission: TaskSubmission) => void;
  onDeleted: () => void;
}

interface PickedFile {
  file: File;
  path: string;
}

const MAX_FILES = 50;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
// Binary executables/installers only. Scripts (py, sh, bat, ps1,
// js, ts, ...) are accepted as text evidence and never executed;
// the server rejects script/text files with binary content.
const BLOCKED = new Set([
  'exe', 'dll', 'so', 'dylib', 'com', 'scr', 'msi', 'msix', 'appx',
  'jar', 'war', 'class', 'apk', 'ipa', 'dmg', 'pkg', 'deb', 'rpm',
  'bin', 'elf', 'o', 'a', 'lib', 'sys', 'drv', 'ocx', 'cpl', 'pyc',
  'lnk', 'reg', 'url', 'gadget', 'inf', 'ins', 'isp', 'jnlp',
  'workflow',
]);

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : '';
}

function isHiddenPath(path: string): boolean {
  return path.split('/').some((segment) => segment.startsWith('.'));
}

/** Recursively read a dropped file/folder entry, keeping paths. */
async function readEntry(
  entry: FileSystemEntry,
  prefix: string,
  out: PickedFile[],
): Promise<void> {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) =>
      (entry as FileSystemFileEntry).file(resolve, reject),
    );
    out.push({ file, path: prefix + entry.name });
    return;
  }
  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    for (;;) {
      const batch = await new Promise<FileSystemEntry[]>((resolve, reject) =>
        reader.readEntries(resolve, reject),
      );
      if (batch.length === 0) break;
      for (const child of batch) {
        await readEntry(child, `${prefix}${entry.name}/`, out);
      }
    }
  }
}

/**
 * Drag & drop upload of the finished output (files, a whole folder
 * or a .zip). Files are committed to reports/<task-id>/ on GitHub by
 * /api/tasks/upload; on success the task is marked completed for the
 * whole team and a thank-you message is shown.
 */
export function TaskUpload({ taskId, labels, submission, onSubmitted, onDeleted }: Props) {
  const [name, setName] = useState('');

  useEffect(() => {
    setName(window.localStorage.getItem('pz-member-name') ?? '');
  }, []);
  const [picked, setPicked] = useState<PickedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<
    { kind: 'ok' | 'error'; text: string; url?: string } | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const totalBytes = picked.reduce((sum, p) => sum + p.file.size, 0);

  function addFiles(incoming: PickedFile[]) {
    const usable = incoming.filter((p) => !isHiddenPath(p.path));
    if (usable.some((p) => BLOCKED.has(extensionOf(p.path)))) {
      setMessage({ kind: 'error', text: labels.badFileType });
      return;
    }
    setMessage(null);
    setPicked((prev) => {
      const merged = [...prev];
      for (const item of usable) {
        if (!merged.some((m) => m.path === item.path)) merged.push(item);
      }
      return merged.slice(0, MAX_FILES);
    });
  }

  async function onDrop(event: React.DragEvent) {
    event.preventDefault();
    setDragging(false);
    const items = Array.from(event.dataTransfer.items);
    const entries = items
      .map((item) =>
        typeof item.webkitGetAsEntry === 'function'
          ? item.webkitGetAsEntry()
          : null,
      )
      .filter((e): e is FileSystemEntry => e !== null);
    if (entries.length > 0) {
      const out: PickedFile[] = [];
      for (const entry of entries) await readEntry(entry, '', out);
      addFiles(out);
    } else {
      addFiles(
        Array.from(event.dataTransfer.files).map((file) => ({
          file,
          path: file.name,
        })),
      );
    }
  }

  function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    addFiles(
      files.map((file) => ({
        file,
        path:
          (file as File & { webkitRelativePath?: string })
            .webkitRelativePath || file.name,
      })),
    );
    event.target.value = '';
  }

  async function submit() {
    const trimmed = name.trim();
    if (!trimmed || picked.length === 0 || busy) return;
    if (picked.length > MAX_FILES || totalBytes > MAX_TOTAL_BYTES) {
      setMessage({ kind: 'error', text: labels.fileTooLarge });
      return;
    }
    setBusy(true);
    setMessage(null);
    window.localStorage.setItem('pz-member-name', trimmed);
    try {
      const form = new FormData();
      form.set('taskId', taskId);
      form.set('name', trimmed);
      for (const item of picked) {
        form.append('files', item.file);
        form.append('paths', item.path);
      }
      const res = await fetch('/api/tasks/upload', {
        method: 'POST',
        body: form,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        by?: string;
        path?: string;
        url?: string;
        at?: string;
        files?: number;
      };
      if (res.ok && data.ok && data.url) {
        onSubmitted({
          by: data.by ?? trimmed,
          path: data.path ?? '',
          url: data.url,
          at: data.at ?? '',
          files: data.files,
          completed: true,
        });
        setMessage({
          kind: 'ok',
          text: labels.thankYou.replace('{name}', trimmed),
          url: data.url,
        });
        setPicked([]);
      } else if (data.error === 'not_configured') {
        setMessage({ kind: 'error', text: labels.uploadNotConfigured });
      } else if (
        data.error === 'too_large' ||
        data.error === 'too_many_files'
      ) {
        setMessage({ kind: 'error', text: labels.fileTooLarge });
      } else if (
        data.error === 'blocked_extension' ||
        data.error === 'unsafe_archive' ||
        data.error === 'binary_file' ||
        data.error === 'empty_file' ||
        data.error === 'bad_path'
      ) {
        setMessage({ kind: 'error', text: labels.badFileType });
      } else {
        setMessage({ kind: 'error', text: labels.uploadError });
      }
    } catch {
      setMessage({ kind: 'error', text: labels.uploadError });
    }
    setBusy(false);
  }


  async function deleteReport() {
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    if (submission && submission.by.toLowerCase() !== trimmed.toLowerCase()) {
      setMessage({ kind: 'error', text: `Enter the Discord username that uploaded this report (${submission.by}) to delete it.` });
      return;
    }
    if (!window.confirm('Delete your uploaded report files for this task from GitHub and reset the submission? This cannot be undone.')) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch('/api/tasks/upload', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, name: trimmed }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        onDeleted();
        setMessage({ kind: 'ok', text: 'Your uploaded files were deleted and the submission was reset. You can upload again.' });
      } else if (data.error === 'not_owner') {
        setMessage({ kind: 'error', text: 'That Discord username did not upload the latest report for this task, so it was not deleted.' });
      } else if (data.error === 'no_submission') {
        setMessage({ kind: 'error', text: 'No uploaded report files found for this task.' });
      } else {
        setMessage({ kind: 'error', text: 'Delete failed. Please try again.' });
      }
    } catch {
      setMessage({ kind: 'error', text: 'Delete failed. Please try again.' });
    }
    setBusy(false);
  }

  return (
    <div className="task-upload">
      <span className="task-upload-title">
        <Upload size={14} /> {labels.uploadTitle}
      </span>
      {submission && (
        <span className="task-upload-submitted">
          <CheckCircle2 size={14} />
          {labels.submitted}: {submission.by}
          <a href={submission.url} target="_blank" rel="noreferrer">
            {labels.viewReport} <ExternalLink size={12} />
          </a>
        </span>
      )}
      <div
        className={`task-dropzone${dragging ? ' is-dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <FolderUp size={22} />
        <span>{labels.dropHere}</span>
        <span className="task-dropzone-buttons">
          <button type="button" onClick={() => fileInputRef.current?.click()}>{labels.chooseFile}</button>
          <button type="button" className="task-folder-link" onClick={() => folderInputRef.current?.click()}>{labels.chooseFolder}</button>
        </span>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          hidden
          onChange={onPick}
        />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          hidden
          webkitdirectory=""
          onChange={onPick}
        />
      </div>
      {picked.length > 0 && (
        <div className="task-upload-selected">
          <span>
            {labels.selectedFiles
              .replace('{count}', String(picked.length))
              .replace(
                '{size}',
                `${(totalBytes / 1024).toFixed(0)} KB`,
              )}
          </span>
          <button
            type="button"
            className="task-upload-clear"
            onClick={() => setPicked([])}
            aria-label={labels.clearFiles}
            title={labels.clearFiles}
          >
            <X size={13} /> {labels.clearFiles}
          </button>
          <ul>
            {picked.slice(0, 6).map((p) => (
              <li key={p.path}>{p.path}</li>
            ))}
            {picked.length > 6 && <li>… +{picked.length - 6}</li>}
          </ul>
        </div>
      )}
      <div className="task-upload-actions">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={labels.yourName}
          aria-label={labels.yourName}
          maxLength={40}
        />
        {submission && (
        <button
          type="button"
          className="task-upload-delete"
          onClick={deleteReport}
          disabled={busy || !name.trim()}
          title="Delete my uploaded report files for this task"
        >
          <Trash2 size={14} /> Delete my files
        </button>
        )}
        <button
          type="button"
          className="task-upload-submit"
          onClick={submit}
          disabled={busy || !name.trim() || picked.length === 0}
        >
          <Upload size={14} /> {busy ? labels.uploading : labels.submitReport}
        </button>
      </div>
      <span className="task-upload-hint">{labels.uploadHint}</span>
      {message && (
        <span className={`task-upload-message is-${message.kind}`}>
          {message.text}
          {message.url && (
            <>
              {' '}
              <a href={message.url} target="_blank" rel="noreferrer">
                {labels.viewReport} <ExternalLink size={12} />
              </a>
            </>
          )}
        </span>
      )}
    </div>
  );
}
