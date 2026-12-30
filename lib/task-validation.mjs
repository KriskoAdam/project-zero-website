/**
 * Pure task-board validation.
 *
 * This module is deliberately dependency-free so the exact rules that
 * protect the live board can be unit-tested with `node --test` and
 * reused by the admin API. It never mutates its input.
 *
 * Two modes:
 * - lenient (default): reading an existing KV copy. Unknown fields are
 *   dropped so an old record cannot take the whole board down.
 * - strict: saving from admin / integration. Unknown fields and
 *   over-long values are errors, never silently truncated or dropped.
 */

export const TASK_ICONS = [
  'network',
  'lock',
  'certificate',
  'layers',
  'ipc',
  'nfc',
  'i18n',
];
export const TASK_STATUSES = ['active', 'in-progress', 'review', 'done'];
export const TASK_PRIORITIES = ['high', 'medium', 'low'];
export const MAX_TASKS = 50;

const KNOWN_FIELDS = new Set([
  'id', 'number', 'title', 'summary', 'prompt', 'output', 'priority',
  'phase', 'tags', 'icon', 'color', 'status', 'assignee',
  'assigneeDiscord', 'reportUrl', 'updatedAt', 'createdAt', 'due',
  'reviewed', 'text',
]);

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const OUTPUT_RE = /^[A-Za-z0-9][A-Za-z0-9._-]*\.(md|txt|pdf|json|csv)$/;
const COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/** Read a string field, recording an error instead of truncating. */
function stringField(errors, path, value, { max, required = false, fallback = '' } = {}) {
  if (value === undefined || value === null) {
    if (required) errors.push(`${path}: is required`);
    return fallback;
  }
  if (typeof value !== 'string') {
    errors.push(`${path}: must be a string`);
    return fallback;
  }
  const trimmed = value.trim();
  if (required && !trimmed) errors.push(`${path}: must not be empty`);
  if (max && value.length > max) {
    errors.push(`${path}: is ${value.length} characters, maximum is ${max}`);
  }
  return trimmed;
}

function normalizeNumber(errors, path, value) {
  if (value === undefined || value === null || value === '') {
    errors.push(`${path}: is required`);
    return '';
  }
  const numeric = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 999) {
    errors.push(`${path}: must be a number between 0 and 999`);
    return '';
  }
  // "1", 1 and "1.0" are the same task number; store one form so
  // duplicate detection and display can never disagree.
  return Number.isInteger(numeric) ? `${numeric}.0` : String(numeric);
}

function validateText(errors, path, rawText, locales, strict) {
  const text = {};
  if (!isRecord(rawText)) {
    errors.push(`${path}: is required`);
    for (const locale of locales) text[locale] = { description: '', checklist: [] };
    return text;
  }
  if (strict) {
    for (const key of Object.keys(rawText)) {
      if (!locales.includes(key)) errors.push(`${path}.${key}: unknown locale`);
    }
  }
  for (const locale of locales) {
    const entry = isRecord(rawText[locale]) ? rawText[locale] : {};
    if (strict && isRecord(rawText[locale])) {
      for (const key of Object.keys(entry)) {
        if (key !== 'description' && key !== 'checklist') {
          errors.push(`${path}.${locale}.${key}: unknown field`);
        }
      }
    }
    const description = stringField(
      errors, `${path}.${locale}.description`, entry.description, { max: 600 },
    );
    let checklist = [];
    if (entry.checklist !== undefined) {
      if (!Array.isArray(entry.checklist)) {
        errors.push(`${path}.${locale}.checklist: must be an array`);
      } else {
        if (entry.checklist.length > 20) {
          errors.push(`${path}.${locale}.checklist: maximum is 20 items`);
        }
        checklist = entry.checklist.map((item, index) =>
          stringField(errors, `${path}.${locale}.checklist[${index}]`, item, {
            max: 300,
            required: true,
          }),
        ).filter(Boolean);
        // Duplicate checklist rows break React keys on the card.
        checklist = [...new Set(checklist)];
      }
    }
    text[locale] = { description, checklist };
  }
  const english = text.en ?? { description: '', checklist: [] };
  if (!english.description) errors.push(`${path}.en.description: must not be empty`);
  if (english.checklist.length === 0) {
    errors.push(`${path}.en.checklist: needs at least one item`);
  }
  // English is the source language; other locales fall back to it
  // instead of rendering an empty card.
  for (const locale of locales) {
    if (!text[locale].description) text[locale].description = english.description;
    if (text[locale].checklist.length === 0) {
      text[locale].checklist = [...english.checklist];
    }
  }
  return text;
}

/**
 * Validate a whole task list.
 * Returns { tasks, errors }. `tasks` is only usable when errors is empty.
 */
export function validateTasks(input, { locales = ['en'], strict = false } = {}) {
  const errors = [];
  if (!Array.isArray(input)) {
    return { tasks: [], errors: ['tasks: must be an array'] };
  }
  if (input.length === 0) errors.push('tasks: must contain at least one task');
  if (input.length > MAX_TASKS) {
    errors.push(`tasks: has ${input.length} tasks, maximum is ${MAX_TASKS}`);
  }

  const seenIds = new Map();
  const seenNumbers = new Map();
  const seenOutputs = new Map();
  const tasks = [];

  input.forEach((raw, index) => {
    const path = `tasks[${index}]`;
    if (!isRecord(raw)) {
      errors.push(`${path}: must be an object`);
      return;
    }
    if (strict) {
      for (const key of Object.keys(raw)) {
        if (!KNOWN_FIELDS.has(key)) errors.push(`${path}.${key}: unknown field`);
      }
    }

    const id = stringField(errors, `${path}.id`, raw.id, { max: 80, required: true });
    if (id && !ID_RE.test(id)) {
      errors.push(`${path}.id: use lowercase letters, digits and single hyphens only`);
    }
    if (id) {
      if (seenIds.has(id)) {
        errors.push(`${path}.id: duplicate of tasks[${seenIds.get(id)}].id (${id})`);
      } else seenIds.set(id, index);
    }

    const number = normalizeNumber(errors, `${path}.number`, raw.number);
    if (number) {
      if (seenNumbers.has(number)) {
        errors.push(`${path}.number: duplicate of tasks[${seenNumbers.get(number)}].number (${number})`);
      } else seenNumbers.set(number, index);
    }

    const title = stringField(errors, `${path}.title`, raw.title, {
      max: 160, required: true,
    });
    const summary = stringField(errors, `${path}.summary`, raw.summary, { max: 600 });
    const prompt = typeof raw.prompt === 'string' ? raw.prompt : '';
    if (typeof raw.prompt !== 'string' || !prompt.trim()) {
      errors.push(`${path}.prompt: must not be empty`);
    } else if (prompt.length > 30000) {
      errors.push(`${path}.prompt: is ${prompt.length} characters, maximum is 30000`);
    }

    const output = stringField(errors, `${path}.output`, raw.output, {
      max: 120, required: true,
    });
    if (output && !OUTPUT_RE.test(output)) {
      errors.push(
        `${path}.output: must be one file name ending .md, .txt, .pdf, .json or .csv (no folders or spaces)`,
      );
    }
    if (output) {
      const key = output.toLowerCase();
      if (seenOutputs.has(key)) {
        errors.push(`${path}.output: duplicate of tasks[${seenOutputs.get(key)}].output (${output})`);
      } else seenOutputs.set(key, index);
    }

    let phase = 6;
    if (raw.phase !== undefined && raw.phase !== null && raw.phase !== '') {
      const numeric = Number(raw.phase);
      if (!Number.isInteger(numeric) || numeric < 1 || numeric > 99) {
        errors.push(`${path}.phase: must be a whole number between 1 and 99`);
      } else phase = numeric;
    }

    let tags = [];
    if (raw.tags !== undefined && raw.tags !== null) {
      if (!Array.isArray(raw.tags)) {
        errors.push(`${path}.tags: must be an array of strings`);
      } else {
        if (raw.tags.length > 12) errors.push(`${path}.tags: maximum is 12 tags`);
        tags = raw.tags.map((tag, tagIndex) =>
          stringField(errors, `${path}.tags[${tagIndex}]`, tag, {
            max: 40, required: true,
          }),
        ).filter(Boolean);
        tags = [...new Set(tags)];
      }
    }

    const icon = raw.icon === undefined ? 'network' : raw.icon;
    if (!TASK_ICONS.includes(icon)) {
      errors.push(`${path}.icon: must be one of ${TASK_ICONS.join(', ')}`);
    }
    const priority = raw.priority === undefined ? 'medium' : raw.priority;
    if (!TASK_PRIORITIES.includes(priority)) {
      errors.push(`${path}.priority: must be high, medium or low`);
    }
    const status = raw.status === undefined ? 'active' : raw.status;
    if (!TASK_STATUSES.includes(status)) {
      errors.push(`${path}.status: must be one of ${TASK_STATUSES.join(', ')}`);
    }
    const color = raw.color === undefined ? '#38c8f0' : raw.color;
    if (typeof color !== 'string' || !COLOR_RE.test(color)) {
      errors.push(`${path}.color: must be a #rrggbb colour`);
    }
    if (raw.reviewed !== undefined && typeof raw.reviewed !== 'boolean') {
      errors.push(`${path}.reviewed: must be true or false`);
    }

    const due = stringField(errors, `${path}.due`, raw.due, { max: 10 });
    if (due && !DATE_RE.test(due)) errors.push(`${path}.due: must be YYYY-MM-DD`);

    const nullable = (field, max) => {
      const value = stringField(errors, `${path}.${field}`, raw[field], { max });
      return value || null;
    };

    tasks.push({
      id,
      number,
      title,
      ...(summary ? { summary } : {}),
      prompt,
      output,
      priority: TASK_PRIORITIES.includes(priority) ? priority : 'medium',
      phase,
      tags,
      icon: TASK_ICONS.includes(icon) ? icon : 'network',
      color: typeof color === 'string' && COLOR_RE.test(color) ? color : '#38c8f0',
      status: TASK_STATUSES.includes(status) ? status : 'active',
      assignee: nullable('assignee', 40),
      assigneeDiscord: nullable('assigneeDiscord', 40),
      reportUrl: nullable('reportUrl', 500),
      ...(raw.createdAt ? { createdAt: stringField(errors, `${path}.createdAt`, raw.createdAt, { max: 40 }) } : {}),
      ...(raw.updatedAt ? { updatedAt: stringField(errors, `${path}.updatedAt`, raw.updatedAt, { max: 40 }) } : {}),
      ...(due ? { due } : {}),
      reviewed: raw.reviewed === true,
      text: validateText(errors, `${path}.text`, raw.text, locales, strict),
    });
  });

  return { tasks, errors };
}
