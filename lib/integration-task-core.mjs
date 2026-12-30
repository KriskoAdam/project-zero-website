import { createHash, timingSafeEqual } from 'node:crypto';

export function secureTokenEqual(candidate, expected) {
  if (typeof candidate !== 'string' || typeof expected !== 'string') return false;
  const left = createHash('sha256').update(candidate).digest();
  const right = createHash('sha256').update(expected).digest();
  return timingSafeEqual(left, right) && candidate.length === expected.length;
}

export function createTaskCandidate(input, currentCount) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, status: 400, code: 'invalid_task' };
  }
  const body = input;
  const allowedFields = new Set(['id', 'title', 'description', 'checklist', 'prompt', 'output', 'priority']);
  if (Object.keys(body).some((key) => !allowedFields.has(key))) {
    return { ok: false, status: 400, code: 'unknown_field' };
  }
  if (body.priority !== undefined && !['high', 'medium', 'low'].includes(body.priority)) {
    return { ok: false, status: 400, code: 'invalid_priority' };
  }
  const id = typeof body.id === 'string' ? body.id.trim().toLowerCase() : '';
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!/^mcp-[a-z0-9]+(?:-[a-z0-9]+){0,8}$/.test(id) || id.length > 80) {
    return { ok: false, status: 400, code: 'invalid_id' };
  }
  if (!title || title.length > 160 || !description || description.length > 600) {
    return { ok: false, status: 400, code: 'invalid_title_or_description' };
  }
  if (body.prompt !== undefined && (typeof body.prompt !== 'string' || body.prompt.length > 30000)) {
    return { ok: false, status: 400, code: 'invalid_prompt' };
  }
  if (body.output !== undefined &&
      (typeof body.output !== 'string' || body.output.length > 120 ||
       !/^[A-Za-z0-9][A-Za-z0-9._-]*\.(md|txt|pdf|json|csv)$/.test(body.output.trim()))) {
    return { ok: false, status: 400, code: 'invalid_output' };
  }
  const checklist = body.checklist === undefined ? [] : body.checklist;
  if (!Array.isArray(checklist) || checklist.length > 20 ||
      checklist.some((item) => typeof item !== 'string' || item.trim().length > 300)) {
    return { ok: false, status: 400, code: 'invalid_checklist' };
  }
  return {
    ok: true,
    task: {
      id,
      number: `${currentCount + 1}.0`,
      icon: 'network',
      color: '#38c8f0',
      priority: body.priority === 'high' || body.priority === 'low' ? body.priority : 'medium',
      status: 'active',
      reviewed: false,
      phase: 8,
      tags: [],
      summary: description,
      assignee: null,
      title,
      output: typeof body.output === 'string' && body.output.trim()
        ? body.output.trim()
        : `${id.toUpperCase().replace(/-/g, '_')}.md`,
      prompt: typeof body.prompt === 'string' && body.prompt.trim()
        ? body.prompt
        : `TASK: ${title}\n\n${description}\n\nWork only on your own device and firmware dump. Cite exact evidence, separate confirmed facts from speculation, and submit one English Markdown report with the verdict at the top.`, 
      text: {
        en: { description, checklist: checklist.map((item) => item.trim()) },
        sk: { description, checklist: checklist.map((item) => item.trim()) },
      },
    },
  };
}

export function appendTask(tasks, candidate) {
  if (tasks.some((task) => task.id === candidate.id)) {
    return { ok: false, status: 409, code: 'duplicate_id' };
  }
  if (candidate.output &&
      tasks.some((task) => task.output?.toLowerCase() === candidate.output.toLowerCase())) {
    return { ok: false, status: 409, code: 'duplicate_output' };
  }
  return { ok: true, tasks: [...tasks, candidate] };
}

export function removeTask(tasks, id, claim, submission) {
  if (!tasks.some((task) => task.id === id)) {
    return { ok: false, status: 404, code: 'task_not_found' };
  }
  if ((typeof claim === 'string' && claim.length > 0) || Boolean(submission)) {
    return { ok: false, status: 409, code: 'task_has_claim_or_submission' };
  }
  return { ok: true, tasks: tasks.filter((task) => task.id !== id) };
}
